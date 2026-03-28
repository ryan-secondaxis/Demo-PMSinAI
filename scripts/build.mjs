#!/usr/bin/env node
/**
 * Vercel (and some hosts) often set only DATABASE_URL. Prisma's schema requires
 * DATABASE_URL_NON_POOLING for directUrl; mirror DATABASE_URL when missing so
 * migrate deploy / generate succeed. For Neon etc., set both explicitly in production.
 */
import { spawnSync } from "node:child_process";

const env = { ...process.env };
if (!env.DATABASE_URL_NON_POOLING?.trim() && env.DATABASE_URL) {
  env.DATABASE_URL_NON_POOLING = env.DATABASE_URL;
}

function run(cmd, args) {
  const result = spawnSync(cmd, args, {
    stdio: "inherit",
    env,
    shell: true,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run("prisma", ["migrate", "deploy"]);
run("prisma", ["generate"]);
run("next", ["build"]);
