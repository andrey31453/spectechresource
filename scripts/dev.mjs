#!/usr/bin/env node
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = 3000;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PID_FILE = path.join(ROOT, ".data", "dev-server.pid");
const NUXT_BIN = path.join(ROOT, "node_modules", "nuxt", "bin", "nuxt.mjs");
const [nodeMajor, nodeMinor] = process.versions.node.split(".").map(Number);

function fail(message) {
  console.error(`\n[dev] ${message}\n`);
  process.exit(1);
}

if (nodeMajor < 24 || (nodeMajor === 24 && nodeMinor < 15)) {
  fail(
    `Требуется Node.js >= 24.15, сейчас v${process.versions.node}. ` +
      "Выполните `nvm use` в корне проекта и запустите `pnpm dev` снова.",
  );
}

try {
  readFileSync(NUXT_BIN, "utf8");
} catch {
  fail("Не найден Nuxt. Установите зависимости: `npm install` (или `pnpm install`).");
}

function portIsFree(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.once("error", () => resolve(false));
    server.listen({ port, host: "0.0.0.0", exclusive: true }, () => {
      server.close(() => resolve(true));
    });
  });
}

function readPid() {
  try {
    const raw = JSON.parse(readFileSync(PID_FILE, "utf8"));
    return Number.isInteger(raw?.pid) && raw.pid > 0 ? raw.pid : null;
  } catch {
    return null;
  }
}

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

const previousPid = readPid();
if (previousPid && isAlive(previousPid)) {
  console.log(
    `\n[dev] Сайт уже запущен (PID ${previousPid}): http://localhost:${PORT}/\n` +
      "[dev] Второй экземпляр не запускаю. Остановить может только пользователь.\n",
  );
  process.exit(0);
}

if (!(await portIsFree(PORT))) {
  fail(
    `Порт ${PORT} уже занят.\n` +
      "Агент не должен останавливать или перезапускать этот процесс.\n" +
      `Проверить владельца: lsof -nP -iTCP:${PORT} -sTCP:LISTEN\n` +
      "Остановите старый сервер вручную и запустите `pnpm dev` снова.",
  );
}

console.log(
  `\n[dev] Сайт: http://localhost:${PORT}/\n` +
    "[dev] Сервер принадлежит пользователю. Агентам: не останавливать, не перезапускать,\n" +
    "[dev] не убивать процессы на порту 3000 — проверка только через `curl`. Ctrl+C — остановка.\n",
);

const child = spawn(
  process.execPath,
  [NUXT_BIN, "dev", ...process.argv.slice(2), "--port", String(PORT), "--strictPort"],
  { cwd: ROOT, stdio: "inherit", env: process.env },
);

function cleanup() {
  if (readPid() === child.pid) {
    rmSync(PID_FILE, { force: true });
  }
}

child.on("exit", (code, signal) => {
  cleanup();
  process.exitCode = signal ? 1 : (code ?? 0);
});

child.on("error", (error) => {
  cleanup();
  fail(`Не удалось запустить Nuxt: ${error.message}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}

mkdirSync(path.dirname(PID_FILE), { recursive: true });
writeFileSync(
  PID_FILE,
  JSON.stringify(
    { pid: child.pid, port: PORT, owner: "user", startedAt: new Date().toISOString() },
    null,
    2,
  ) + "\n",
);
