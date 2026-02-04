#!/usr/bin/env node
import { readFileSync } from "fs";
import { execSync } from "child_process";
import path from "path";

const envPath = path.join(__dirname, "..", ".env.local");
let env = {};
try {
  const content = readFileSync(envPath, "utf8");
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'")))
      val = val.slice(1, -1);
    env[key] = val;
  }
} catch (e) {
  console.error("Could not read .env.local:", e.message);
  process.exit(1);
}

const fullEnv = { ...process.env, ...env };
execSync("npx prisma migrate dev " + process.argv.slice(2).join(" "), {
  stdio: "inherit",
  cwd: path.join(__dirname, ".."),
  env: fullEnv,
});
