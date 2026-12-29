import { readFileSync } from "node:fs";

/** Loads a key into memory from the environment or a file. Never logs it.
 *  The file may hold the bare key or any NAME=key line. */
export function loadKey(envName, fileEnvName) {
  if (process.env[envName]) return process.env[envName];
  const file = process.env[fileEnvName];
  if (!file) return null;
  const lines = readFileSync(file, "utf8").split(/\r?\n/).map((l) => l.trim());
  const line = lines.filter((l) => l && !l.startsWith("#")).find((l) => /[\w.-]{20,}/.test(l.split("=").slice(-1)[0]));
  if (!line) return null;
  const value = line.replace(/^(export\s+)?[A-Za-z_][\w ]*[=:]\s*/, "");
  return value.replace(/^["']|["'];?$/g, "").trim() || null;
}
