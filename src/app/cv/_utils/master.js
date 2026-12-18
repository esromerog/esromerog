import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

// The whole CV lives in content/cv/master.yml (its header explains the format).
// This module only reads and checks it; getCv.js joins it with the project pages.
const FILE = "content/cv/master.yml";
const MASTER_PATH = path.join(process.cwd(), "src", FILE);

const ENTRY_KEYS = ["id", "name", "role", "org", "orgUrl", "start", "end", "categories", "links", "bullets", "more"];

function fail(message) {
  throw new Error(`${FILE}: ${message}`);
}

function parse() {
  const doc = YAML.parseDocument(fs.readFileSync(MASTER_PATH, "utf8"));
  if (doc.errors.length) {
    const error = doc.errors[0];
    error.makePretty?.();
    const line = error.linePos?.start?.line;
    fail(`${line ? `line ${line}: ` : ""}${error.message.split("\n")[0]}`);
  }
  return doc.toJSON();
}

// "- Led programming of X: a web platform" reads as a key/value pair, not text. Say so plainly.
function bullet(entryId, b) {
  if (typeof b === "string") return { text: b };
  if (b && typeof b.text === "string") return { text: b.text, categories: b.categories };
  const [key, value] = Object.entries(b ?? {})[0] ?? [];
  fail(`"${entryId}" has a bullet that YAML read as "${key}: ${value}". Text containing ": " needs quotes around it.`);
}

function checkEntry(section, e) {
  if (!e?.id) fail(`an entry in ${section} has no id: ${JSON.stringify(e).slice(0, 80)}`);
  const unknown = Object.keys(e).filter((k) => !ENTRY_KEYS.includes(k));
  if (unknown.length) fail(`"${e.id}" has unknown field(s) ${unknown.join(", ")} (fields: ${ENTRY_KEYS.join(", ")})`);
  return { ...e, bullets: (e.bullets ?? []).map((b) => bullet(e.id, b)), more: (e.more ?? []).map((b) => bullet(e.id, b)) };
}

// Read fresh on every call, so edits show up on refresh under `next dev`.
export function readMaster() {
  const data = parse();
  const ids = new Set();
  for (const e of [...(data.experience ?? []), ...(data.projects ?? []), ...(data.honors ?? []), ...(data.education ?? [])]) {
    if (e?.id && ids.has(e.id)) fail(`two entries share the id "${e.id}"`);
    if (e?.id) ids.add(e.id);
  }
  return {
    ...data,
    experience: (data.experience ?? []).map((e) => checkEntry("experience", e)),
    projects: (data.projects ?? []).map((e) => checkEntry("projects", e)),
    honors: data.honors ?? [],
    education: data.education ?? [],
    skills: data.skills ?? [],
  };
}

// Filter categories of each experience/project entry, by id (used by the projects page).
export function categoriesById() {
  const { experience, projects } = readMaster();
  return new Map(
    [...experience, ...projects].map((e) => [
      e.id,
      [...new Set([...(e.categories ?? []), ...e.bullets.flatMap((b) => b.categories ?? [])])],
    ]),
  );
}
