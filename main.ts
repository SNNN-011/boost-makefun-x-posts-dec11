import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const besideMain = join(dirname(fileURLToPath(import.meta.url)), "POSTS.json");
const sourcePath = existsSync(besideMain) ? besideMain : join(process.cwd(), "POSTS.json");
const parsed: unknown = JSON.parse(readFileSync(sourcePath, "utf8"));

if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
  throw new Error("POSTS.json must hold an object with a posts array");
}

const posts: unknown = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json posts must be an array of 1 to 4 entries");
}

const statusPattern = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== "string" || !statusPattern.test(post)) {
    throw new Error(`invalid X status URL in POSTS.json: ${String(post)}`);
  }
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/POSTS.json", JSON.stringify({ posts }, null, 2) + "\n", "utf8");
