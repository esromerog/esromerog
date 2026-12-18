import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { micromark } from "micromark";
import { getCv, resolveLinks } from "./getCv";
import { visibleSkills } from "./categories";

// A variant is one tailored CV: src/content/cv/variants/<slug>.md.
// The front matter picks and orders entries out of the portfolio data; the body is free-form markdown.
// See hinge-futures.md for the full format.
const VARIANTS_DIR = path.join(process.cwd(), "src/content/cv/variants");

export function listVariantSlugs() {
  // The folder is git-ignored, so a fresh clone has none.
  if (!fs.existsSync(VARIANTS_DIR)) return [];
  return fs
    .readdirSync(VARIANTS_DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => f.replace(/\.md$/, ""));
}

function readVariantFile(slug) {
  const raw = fs.readFileSync(path.join(VARIANTS_DIR, `${slug}.md`), "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`variants/${slug}.md: missing "---" front matter`);
  return { data: YAML.parse(match[1]) ?? {}, body: match[2].trim() };
}

// Every entry a variant can name by id: experience, projects, honors, education.
function buildRegistry({ experience, projects, honors, education }) {
  return new Map([...experience, ...projects, ...honors, ...education].map((e) => [e.id, e]));
}

const normalize = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();

// bullets: the first few words of each bullet to show, in order, picked from the entry's `bullets`
// and `more`; or "all" for both. Omit it for the entry's `bullets` (what the master CV shows).
function resolveBullets(slug, id, wanted, base) {
  const pool = [...(base.bullets ?? []), ...(base.more ?? [])];
  if (wanted === undefined) return base.bullets ?? [];
  if (wanted === "all") return pool;
  return wanted.map((start) => {
    const found = pool.filter((b) => normalize(b.text).startsWith(normalize(String(start))));
    if (found.length === 1) return found[0];
    const list = pool.map((b) => `  - ${b.text.slice(0, 60)}…`).join("\n");
    const problem = found.length ? `matches ${found.length} bullets; add a few more words` : "matches no bullet";
    throw new Error(`variants/${slug}.md: "${id}" bullet "${start}" ${problem}. Its bullets:\n${list}`);
  });
}

// An item is an entry id ("get-it-together"), or an id with a selection and overrides:
// { id, bullets: [...], links: [...], role: ... }. Everything else comes from master.yml.
function resolveItem(slug, item, registry, linkOptions) {
  const { id, bullets, links, ...overrides } = typeof item === "string" ? { id: item } : item;
  const base = registry.get(id);
  if (!base) throw new Error(`variants/${slug}.md: unknown entry "${id}" (ids are in content/cv/master.yml)`);

  const { categories, more, ...entry } = { ...base, ...overrides };
  if (base.bullets) entry.bullets = resolveBullets(slug, id, bullets, base);
  if (links) entry.links = resolveLinks(links, linkOptions[id], `variants/${slug}.md "${id}"`);
  return entry;
}

function resolveSkills(slug, skills = [], allSkills) {
  const groups = visibleSkills(allSkills, null);
  return skills.map((s) => {
    if (typeof s !== "string") return { group: s.group, items: s.items };
    const group = groups.find((g) => g.group === s);
    if (!group) throw new Error(`variants/${slug}.md: unknown skill group "${s}"`);
    return group;
  });
}

export async function getVariant(slug) {
  const cv = await getCv();
  const registry = buildRegistry(cv);
  const { data, body } = readVariantFile(slug);

  return {
    slug,
    title: data.title ?? slug,
    profile: { ...cv.profile, tagline: data.tagline ?? cv.profile.tagline },
    introHtml: body ? micromark(body) : "",
    sections: (data.sections ?? []).map(({ title, items = [] }) => ({
      title,
      entries: items.map((item) => resolveItem(slug, item, registry, cv.linkOptions)),
    })),
    skills: resolveSkills(slug, data.skills, cv.skills),
  };
}
