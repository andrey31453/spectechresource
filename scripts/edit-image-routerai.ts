import "dotenv/config";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, extname, resolve } from "node:path";
import sharp from "sharp";

const MODEL = "google/gemini-2.5-flash-image";
const DEFAULT_INPUT = "docs/STR_site_2_Folder/Links/frontal.png";
const DEFAULT_PROMPT =
  "Добавь реалистичную мягкую контактную тень под фронтальным погрузчиком, " +
  "чтобы он стоял на поверхности. Сохрани форму, цвет, детали машины, ракурс " +
  "и кадрирование. Не добавляй другие объекты.";

// Соотношения сторон, которые поддерживает google/gemini-2.5-flash-image.
const ASPECT_RATIOS: ReadonlyArray<readonly [label: string, value: number]> = [
  ["1:1", 1],
  ["2:3", 2 / 3],
  ["3:2", 3 / 2],
  ["3:4", 3 / 4],
  ["4:3", 4 / 3],
  ["4:5", 4 / 5],
  ["5:4", 5 / 4],
  ["9:16", 9 / 16],
  ["16:9", 16 / 9],
  ["21:9", 21 / 9],
];

const MIME_BY_FORMAT: Record<string, string> = {
  png: "image/png",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

interface Options {
  input: string;
  out: string;
  prompt: string;
  aspectRatio: string | null;
  execute: boolean;
  force: boolean;
}

interface ImagePayload {
  type: "image_url";
  image_url: { url: string };
}

interface ChatResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
      images?: ImagePayload[];
    };
  }>;
  usage?: { cost?: number };
  error?: { message?: string };
}

function usage(): string {
  return [
    "Редактирование изображения через RouterAI (google/gemini-2.5-flash-image).",
    "",
    "Использование:",
    "  npm run image:edit -- [опции]",
    "",
    "Опции:",
    `  --input <path>        исходник (по умолчанию ${DEFAULT_INPUT})`,
    "  --out <path>          куда сохранить PNG (по умолчанию .data/tmp/image-edit/…)",
    "  --prompt <text>       промпт правки (по умолчанию тень под погрузчиком)",
    "  --aspect-ratio <r>    соотношение сторон для image_config (по умолчанию по исходнику)",
    "  --force               перезаписать существующий выходной файл",
    "  --yes                 отправить платный запрос",
    "  --dry-run             только показать запрос, ничего не отправлять",
    "  --help                эта справка",
    "",
    "Без --yes скрипт работает в режиме проверки и не обращается к API.",
    "Ключ читается только из ROUTERAI_API_KEY (.env).",
  ].join("\n");
}

function parseArgs(argv: string[]): Options {
  const options: Options = {
    input: DEFAULT_INPUT,
    out: "",
    prompt: DEFAULT_PROMPT,
    aspectRatio: null,
    execute: false,
    force: false,
  };

  for (let index = 0; index < argv.length; index++) {
    const argument = argv[index]!;
    const [flag, inlineValue] = argument.split("=", 2);
    const readValue = (): string => {
      if (inlineValue !== undefined) return inlineValue;
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) throw new Error(`Не задано значение для ${flag}`);
      index++;
      return value;
    };

    switch (flag) {
      case "--input":
        options.input = readValue();
        break;
      case "--out":
        options.out = readValue();
        break;
      case "--prompt":
        options.prompt = readValue();
        break;
      case "--aspect-ratio":
        options.aspectRatio = readValue();
        break;
      case "--force":
        options.force = true;
        break;
      case "--yes":
        options.execute = true;
        break;
      case "--dry-run":
        options.execute = false;
        break;
      case "--help":
      case "-h":
        console.log(usage());
        process.exit(0);
        break;
      default:
        throw new Error(`Неизвестная опция: ${flag}. Справка: --help`);
    }
  }

  if (!options.prompt.trim()) throw new Error("Промпт не может быть пустым");
  return options;
}

function nearestAspectRatio(width: number, height: number): string {
  const target = width / height;
  let best = ASPECT_RATIOS[0]!;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const candidate of ASPECT_RATIOS) {
    const distance = Math.abs(Math.log(target / candidate[1]));
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best[0];
}

function defaultOutputPath(inputPath: string): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const name = `${basename(inputPath, extname(inputPath))}-shadow-${stamp}.png`;
  return resolve(".data/tmp/image-edit", name);
}

function decodeImageUrl(url: string): Buffer {
  const match = /^data:([^;,]+);base64,([\s\S]+)$/.exec(url.trim());
  const base64 = (match ? match[2]! : url).replace(/\s+/g, "");
  if (!base64) throw new Error("В ответе пустое base64-изображение");
  const buffer = Buffer.from(base64, "base64");
  if (buffer.length === 0) throw new Error("Не удалось декодировать base64-изображение");
  return buffer;
}

async function ensurePng(buffer: Buffer): Promise<Buffer> {
  if (buffer.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) return buffer;
  return sharp(buffer).png().toBuffer();
}

async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function outputPathFor(basePath: string, index: number): string {
  if (index === 0) return basePath;
  const extension = extname(basePath);
  return `${basePath.slice(0, -extension.length)}-${index + 1}${extension}`;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const inputPath = resolve(options.input);
  const outputPath = options.out ? resolve(options.out) : defaultOutputPath(inputPath);

  if (inputPath === outputPath) {
    throw new Error("Выходной файл совпадает с исходником: оригинал перезаписывать нельзя");
  }

  const source = await readFile(inputPath);
  const metadata = await sharp(source).metadata();
  if (!metadata.width || !metadata.height || !metadata.format) {
    throw new Error(`Не удалось определить размеры изображения: ${inputPath}`);
  }
  const mime = MIME_BY_FORMAT[metadata.format];
  if (!mime) {
    throw new Error(`Неподдерживаемый формат исходника: ${metadata.format}`);
  }

  const aspectRatio = options.aspectRatio ?? nearestAspectRatio(metadata.width, metadata.height);
  if (!ASPECT_RATIOS.some(([label]) => label === aspectRatio)) {
    throw new Error(
      `Модель ${MODEL} не поддерживает соотношение ${aspectRatio}. ` +
        `Доступно: ${ASPECT_RATIOS.map(([label]) => label).join(", ")}`,
    );
  }

  const dataUrl = `data:${mime};base64,${source.toString("base64")}`;
  const requestBody = {
    model: MODEL,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: options.prompt },
          { type: "image_url", image_url: { url: dataUrl } },
        ],
      },
    ],
    modalities: ["image", "text"],
    image_config: { aspect_ratio: aspectRatio },
  };

  console.log(`Исходник:      ${inputPath}`);
  console.log(`Формат:        ${mime}, ${metadata.width}×${metadata.height}`);
  console.log(`Модель:        ${MODEL}`);
  console.log(`Модальности:   image, text`);
  console.log(`Aspect ratio:  ${aspectRatio}`);
  console.log(`Выход:         ${outputPath}`);

  if (!options.execute) {
    console.log("");
    console.log("Режим проверки: платный запрос не отправлен.");
    console.log("Запрос к API выполнится только с флагом --yes.");
    return;
  }

  const apiKey = process.env.ROUTERAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Не задан ROUTERAI_API_KEY. Добавьте ключ в .env и повторите запрос");
  }

  const baseUrl = (process.env.ROUTERAI_BASE_URL ?? "https://routerai.ru/api/v1").replace(/\/+$/, "");
  const timeoutMs = Number(process.env.ROUTERAI_TIMEOUT_MS ?? 240_000);
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error("ROUTERAI_TIMEOUT_MS должен быть положительным числом");
  }

  await mkdir(dirname(outputPath), { recursive: true });

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const raw = await response.text();
  if (!response.ok) {
    throw new Error(
      `RouterAI вернул ${response.status} ${response.statusText}: ${raw.slice(0, 2000)}`,
    );
  }

  let payload: ChatResponse;
  try {
    payload = JSON.parse(raw) as ChatResponse;
  } catch {
    throw new Error(`RouterAI вернул не JSON: ${raw.slice(0, 2000)}`);
  }

  if (payload.error?.message) {
    throw new Error(`RouterAI: ${payload.error.message}`);
  }

  const message = payload.choices?.[0]?.message;
  const images = message?.images ?? [];
  if (images.length === 0) {
    const text = message?.content?.trim();
    throw new Error(
      `В ответе нет изображений (choices[0].message.images пуст)${text ? `: ${text}` : ""}`,
    );
  }

  const saved: string[] = [];
  for (const [index, image] of images.entries()) {
    const url = image.image_url?.url;
    if (!url) throw new Error(`Изображение #${index + 1} без image_url.url`);
    const target = outputPathFor(outputPath, index);
    if (target === inputPath) {
      throw new Error("Выходной файл совпадает с исходником: оригинал перезаписывать нельзя");
    }
    if (!options.force && (await fileExists(target))) {
      throw new Error(`Файл уже существует: ${target}. Укажите другой --out или добавьте --force`);
    }
    const png = await ensurePng(decodeImageUrl(url));
    await writeFile(target, png);
    saved.push(target);
  }

  console.log("");
  for (const path of saved) console.log(`Сохранено: ${path}`);
  if (typeof payload.usage?.cost === "number") {
    console.log(`Стоимость запроса: ${payload.usage.cost} ₽`);
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Ошибка: ${message}`);
  process.exitCode = 1;
});
