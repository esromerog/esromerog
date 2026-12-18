import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.join(process.cwd(), "src/content");

// Order of the project cards. Any other file in content/ (a new project, a draft) follows
// automatically, so adding the file is all it takes.
const ordered = [
  "quantified-self",
  "stop-to-play",
  "beat-motion",
  "mutual-wave-machine",
  "mynd-music",
  "thousand-word-speller",
  "waterfall",
  "get-it-together",
  "sweet-and-sour",
  "midnight-gala",
  "xenbox",
];

const onDisk = fs
  .readdirSync(CONTENT_DIR)
  .filter((f) => f.endsWith(".mdx"))
  .map((f) => f.replace(/\.mdx$/, ""));

for (const slug of ordered) {
  if (!onDisk.includes(slug)) throw new Error(`slugList.js: "${slug}" has no file in content/`);
}

export const slugList = [...ordered, ...onDisk.filter((s) => !ordered.includes(s)).sort()].map((slug) => ({ slug }));
