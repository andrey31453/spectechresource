import "dotenv/config";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import sharp from "sharp";

/**
 * Правка изображений через выделенный эндпоинт RouterAI `POST /api/v1/images`.
 *
 * Отличие от `scripts/edit-image-routerai.ts`: там диалоговая модель
 * (`/chat/completions`) возвращает кадр целиком и без альфа-канала — для карточек
 * каталога это брак. Здесь модель `google/gemini-nano-banana-3` с `background:
 * "transparent"` и строгой маской перерисовывает только отмеченную область,
 * прозрачный фон исходника сохраняется.
 */

const DEFAULT_MODEL = "google/gemini-nano-banana-3";
const DEFAULT_BASE_URL = "https://routerai.ru/api/v1";
const DEFAULT_TIMEOUT_MS = 300_000;

const OUTPUT_FORMATS = ["png", "jpeg", "webp"] as const;
const BACKGROUNDS = ["transparent", "opaque", "auto"] as const;
const RESOLUTIONS = ["512", "1K", "2K", "4K"] as const;

type OutputFormat = (typeof OUTPUT_FORMATS)[number];
type Background = (typeof BACKGROUNDS)[number];
type Resolution = (typeof RESOLUTIONS)[number];

const MIME_BY_EXTENSION: Record<string, string> = {
  png: "image/png",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

interface EditJob {
  input?: string;
  out: string;
  prompt: string;
  mask?: string;
  model?: string;
  resolution?: Resolution;
  background?: Background;
  outputFormat?: OutputFormat;
}

interface ResolvedJob {
  input?: string;
  out: string;
  prompt: string;
  mask?: string;
  model: string;
  resolution?: Resolution;
  background: Background;
  outputFormat: OutputFormat;
}

interface ImagePayload {
  b64_json?: string;
  url?: string;
  media_type?: string;
}

interface ImagesResponse {
  data?: ImagePayload[];
  usage?: { cost?: number };
  error?: { message?: string };
}

interface Options {
  single: EditJob | null;
  jobPath: string | null;
  model: string;
  resolution: Resolution | null;
  background: Background;
  outputFormat: OutputFormat;
  execute: boolean;
  force: boolean;
}

function usage(): string {
  return [
    "Правка изображений через RouterAI (/api/v1/images), модель google/gemini-nano-banana-3.",
    "",
    "Использование:",
    "  npm run images:edit -- --out <path> --prompt <text> [опции]                 # генерация с нуля",
    "  npm run images:edit -- --input <path> --out <path> --prompt <text> [--mask <path>] [опции]  # правка",
    "  npm run images:edit -- --job <jobs.json> [опции]",
    "",
    "Опции:",
    "  --input <path>          исходник (без него — генерация с нуля по промпту)",
    "  --out <path>            куда сохранить результат",
    "  --prompt <text>         что изменить (при маске — только область маски)",
    "  --mask <path>           PNG-маска: прозрачные пиксели = область правки",
    "  --job <path>            JSON: массив или { jobs: [...] } из задач {input,out,prompt,mask?,model?,resolution?,background?,outputFormat?}",
    `  --model <id>            модель (по умолчанию ${DEFAULT_MODEL})`,
    "  --resolution <tier>     512 | 1K | 2K | 4K (по умолчанию — модель)",
    "  --background <mode>     transparent | opaque | auto (по умолчанию transparent)",
    "  --output-format <fmt>   png | jpeg | webp (по умолчанию png)",
    "  --force                 перезаписать существующий выходной файл",
    "  --yes                   отправить платный запрос",
    "  --dry-run               только показать запросы, ничего не отправлять",
    "  --help                  эта справка",
    "",
    "Без --yes скрипт работает в режиме проверки и не обращается к API.",
    "Ключ читается только из ROUTERAI_API_KEY (.env).",
    "Прозрачный фон несовместим только с jpeg (API вернёт 400).",
  ].join("\n");
}

function fail(message: string): never {
  throw new Error(message);
}

function assertOneOf<T extends string>(value: string, allowed: readonly T[], flag: string): T {
  if (!(allowed as readonly string[]).includes(value)) {
    fail(`${flag}: недопустимое значение «${value}». Разрешено: ${allowed.join(", ")}`);
  }
  return value as T;
}

function optionalString(job: Record<string, unknown>, key: string, where: string): string | undefined {
  const value = job[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string" || !value.trim()) fail(`${where}.${key}: пустая строка`);
  return value;
}

function requiredString(job: Record<string, unknown>, key: string, where: string): string {
  const value = optionalString(job, key, where);
  if (!value) fail(`${where}.${key}: не задано`);
  return value;
}

function parseJob(raw: unknown, index: number): EditJob {
  const where = `jobs[${index}]`;
  if (typeof raw !== "object" || raw === null) fail(`${where}: ожидался объект`);
  const job = raw as Record<string, unknown>;
  return {
    input: optionalString(job, "input", where),
    out: requiredString(job, "out", where),
    prompt: requiredString(job, "prompt", where),
    mask: optionalString(job, "mask", where),
    model: optionalString(job, "model", where),
    resolution: optionalString(job, "resolution", where) as Resolution | undefined,
    background: optionalString(job, "background", where) as Background | undefined,
    outputFormat: optionalString(job, "outputFormat", where) as OutputFormat | undefined,
  };
}

async function readJobFile(path: string): Promise<EditJob[]> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    return fail(`Не удалось прочитать ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
  const jobs = Array.isArray(parsed)
    ? parsed
    : typeof parsed === "object" && parsed !== null && Array.isArray((parsed as { jobs?: unknown }).jobs)
      ? (parsed as { jobs: unknown[] }).jobs
      : fail(`В ${path} ожидался массив задач или объект с полем "jobs"`);
  if (jobs.length === 0) fail(`В ${path} нет ни одной задачи`);
  return jobs.map(parseJob);
}

function parseArgs(argv: string[]): Options {
  const single: Partial<EditJob> = {};
  const options: Options = {
    single: null,
    jobPath: null,
    model: DEFAULT_MODEL,
    resolution: null,
    background: "transparent",
    outputFormat: "png",
    execute: false,
    force: false,
  };

  for (let index = 0; index < argv.length; index++) {
    const argument = argv[index]!;
    const [flag, inlineValue] = argument.split("=", 2);
    const readValue = (): string => {
      if (inlineValue !== undefined) return inlineValue;
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) fail(`Не задано значение для ${flag}`);
      index++;
      return value;
    };

    switch (flag) {
      case "--input":
        single.input = readValue();
        break;
      case "--out":
        single.out = readValue();
        break;
      case "--prompt":
        single.prompt = readValue();
        break;
      case "--mask":
        single.mask = readValue();
        break;
      case "--job":
        options.jobPath = readValue();
        break;
      case "--model":
        options.model = readValue();
        break;
      case "--resolution":
        options.resolution = assertOneOf(readValue(), RESOLUTIONS, flag);
        break;
      case "--background":
        options.background = assertOneOf(readValue(), BACKGROUNDS, flag);
        break;
      case "--output-format":
        options.outputFormat = assertOneOf(readValue(), OUTPUT_FORMATS, flag);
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
        fail(`Неизвестная опция: ${flag}. Справка: --help`);
    }
  }

  if (options.jobPath && (single.input || single.out || single.prompt)) {
    fail("Нельзя одновременно указывать --job и одиночные --input/--out/--prompt");
  }
  if (!options.jobPath) {
    if (!single.out || !single.prompt) {
      fail("Нужны --out и --prompt (при правке ещё --input), либо --job <jobs.json>. Справка: --help");
    }
    options.single = single as EditJob;
  }
  return options;
}

async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function mimeForExtension(path: string): string {
  const mime = MIME_BY_EXTENSION[extname(path).slice(1).toLowerCase()];
  if (!mime) fail(`Неподдерживаемое расширение исходника: ${path}`);
  return mime;
}

async function dataUri(path: string): Promise<string> {
  const bytes = await readFile(path);
  return `data:${mimeForExtension(path)};base64,${bytes.toString("base64")}`;
}

function decodeBase64(payload: ImagePayload): Buffer {
  const base64 = payload.b64_json
    ? payload.b64_json.replace(/\s+/g, "")
    : payload.url?.startsWith("data:")
      ? payload.url.slice(payload.url.indexOf(",") + 1)
      : "";
  if (!base64) fail("Изображение в ответе без b64_json и без data URL");
  const buffer = Buffer.from(base64, "base64");
  if (buffer.length === 0) fail("Ответ содержит пустое base64-изображение");
  return buffer;
}

async function ensurePng(buffer: Buffer): Promise<Buffer> {
  if (buffer.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) return buffer;
  return sharp(buffer).png().toBuffer();
}

async function resolveJob(job: EditJob, options: Options): Promise<ResolvedJob> {
  const out = resolve(job.out);
  const input = job.input ? resolve(job.input) : undefined;
  const mask = job.mask ? resolve(job.mask) : undefined;
  if (input && input === out) fail(`Выходной файл совпадает с исходником: ${input}`);
  if (input && !(await fileExists(input))) fail(`Исходник не найден: ${input}`);
  if (mask && !input) fail("Маска задаётся только вместе с исходником (--input)");
  if (mask && !(await fileExists(mask))) fail(`Маска не найдена: ${mask}`);

  const background = job.background ?? options.background;
  const outputFormat = job.outputFormat ?? options.outputFormat;
  assertOneOf(background, BACKGROUNDS, "background");
  assertOneOf(outputFormat, OUTPUT_FORMATS, "outputFormat");
  if (background === "transparent" && outputFormat === "jpeg") {
    fail("Прозрачный фон несовместим с jpeg: используйте png или webp");
  }
  const resolution = job.resolution ?? options.resolution ?? undefined;
  if (resolution) assertOneOf(resolution, RESOLUTIONS, "resolution");

  return {
    input,
    out,
    prompt: job.prompt,
    mask,
    model: job.model ?? options.model,
    resolution,
    background,
    outputFormat,
  };
}

async function runJob(job: ResolvedJob, apiKey: string, baseUrl: string, force: boolean): Promise<string> {
  if (!force && (await fileExists(job.out))) {
    fail(`Файл уже существует: ${job.out}. Укажите другой --out или добавьте --force`);
  }

  const body: Record<string, unknown> = {
    model: job.model,
    prompt: job.prompt,
    background: job.background,
    output_format: job.outputFormat,
  };
  if (job.input) body.input_references = [{ type: "image_url", image_url: { url: await dataUri(job.input) } }];
  if (job.mask) body.mask = { image_url: { url: await dataUri(job.mask) } };
  if (job.resolution) body.resolution = job.resolution;

  const timeoutMs = Number(process.env.ROUTERAI_TIMEOUT_MS ?? DEFAULT_TIMEOUT_MS);
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) fail("ROUTERAI_TIMEOUT_MS должен быть положительным числом");

  const response = await fetch(`${baseUrl}/images`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const raw = await response.text();
  if (!response.ok) fail(`RouterAI вернул ${response.status} ${response.statusText}: ${raw.slice(0, 2000)}`);

  let payload: ImagesResponse;
  try {
    payload = JSON.parse(raw) as ImagesResponse;
  } catch {
    return fail(`RouterAI вернул не JSON: ${raw.slice(0, 2000)}`);
  }
  if (payload.error?.message) fail(`RouterAI: ${payload.error.message}`);

  const image = payload.data?.[0];
  if (!image) fail("В ответе нет изображений (data пуст)");

  const bytes = job.outputFormat === "png" ? await ensurePng(decodeBase64(image)) : decodeBase64(image);
  await mkdir(dirname(job.out), { recursive: true });
  await writeFile(job.out, bytes);
  const cost = typeof payload.usage?.cost === "number" ? ` · ${payload.usage.cost.toFixed(2)} ₽` : "";
  return `${job.out} (${bytes.length} байт${cost})`;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const rawJobs = options.jobPath ? await readJobFile(resolve(options.jobPath)) : [options.single!];
  const jobs: ResolvedJob[] = [];
  for (const job of rawJobs) jobs.push(await resolveJob(job, options));

  for (const job of jobs) {
    console.log(`Исходник:   ${job.input ?? "— (генерация с нуля)"}`);
    if (job.mask) console.log(`Маска:      ${job.mask}`);
    console.log(`Модель:     ${job.model}`);
    console.log(`Фон:        ${job.background} · формат ${job.outputFormat}${job.resolution ? ` · ${job.resolution}` : ""}`);
    console.log(`Выход:      ${job.out}`);
    console.log(`Промпт:     ${job.prompt}`);
    console.log("");
  }

  if (!options.execute) {
    console.log(`Режим проверки: платные запросы не отправлены (${jobs.length} шт.).`);
    console.log("Запросы уйдут в API только с флагом --yes.");
    return;
  }

  const apiKey = process.env.ROUTERAI_API_KEY?.trim();
  if (!apiKey) fail("Не задан ROUTERAI_API_KEY. Добавьте ключ в .env и повторите запрос");
  const baseUrl = (process.env.ROUTERAI_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/+$/, "");

  for (const [index, job] of jobs.entries()) {
    const result = await runJob(job, apiKey, baseUrl, options.force);
    console.log(`[${index + 1}/${jobs.length}] Сохранено: ${result}`);
  }
}

main().catch((error: unknown) => {
  console.error(`Ошибка: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
