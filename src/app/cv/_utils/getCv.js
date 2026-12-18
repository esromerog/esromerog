import { getAllProjectMetadata } from "../../projects/_utils/getAllMDX";
import { slugList } from "../../projects/_utils/slugList";
import { readMaster } from "./master";
import profile from "@/content/cv/profile.json";

const PROJECT_PAGE = "Project page";

// The links an entry can name by label: its project page's links, plus the page itself.
function linkOptionsFor(slug, page, website) {
  if (!page) return {};
  const absolute = (url) => (url.startsWith("/") ? website + url : url);
  const options = Object.fromEntries((page.links ?? []).map(({ label, url }) => [label, { label, url: absolute(url) }]));
  options[PROJECT_PAGE] = { label: PROJECT_PAGE, url: `${website}/projects/${slug}` };
  return options;
}

// A link is a label from the options (e.g. "Itch Page"), or a literal { label, url }.
export function resolveLinks(links, options, where) {
  return links?.map((link) => {
    if (typeof link !== "string") return link;
    if (!options?.[link]) {
      throw new Error(`${where}: no link "${link}" (available: ${Object.keys(options ?? {}).join(", ") || "none, it has no project page"})`);
    }
    return options[link];
  });
}

// master.yml joined with the project pages: an entry whose id names content/<id>.mdx takes its
// name, role, dates and links from there, unless it sets them itself. `kind` tells the layout
// apart: experience leads with the role, projects with the name.
export async function getCv() {
  const { experience, projects, honors, education, skills } = readMaster();
  const pages = Object.fromEntries((await getAllProjectMetadata(slugList)).map(({ slug, metadata }) => [slug, metadata]));
  const linkOptions = {};

  const join = (kind) => (e) => {
    const page = pages[e.id];
    linkOptions[e.id] = linkOptionsFor(e.id, page, profile.links.website);
    const entry = {
      ...e,
      kind,
      name: e.name ?? page?.name,
      role: e.role ?? page?.role,
      start: e.start ?? page?.start,
      end: e.end ?? page?.end,
      links: resolveLinks(e.links, linkOptions[e.id], `content/cv/master.yml "${e.id}"`),
    };
    if (!entry.role) {
      throw new Error(`content/cv/master.yml: "${e.id}" needs a role (there is no content/${e.id}.mdx to take it from)`);
    }
    if (!entry.start) {
      throw new Error(`content/cv/master.yml: "${e.id}" needs a start date (there is no content/${e.id}.mdx to take it from)`);
    }
    return entry;
  };

  // Link each honor to the project pages that list it (see app/_utils/honors.js).
  const linkedHonors = honors.map(({ projects = [], links = [], ...honor }) => ({
    ...honor,
    links: [
      ...links,
      ...projects.map((slug) => {
        if (!pages[slug]) throw new Error(`content/cv/master.yml: honor "${honor.id}" lists unknown project "${slug}"`);
        return { label: pages[slug].name, url: `/projects/${slug}` };
      }),
    ],
  }));

  return {
    profile,
    experience: experience.map(join("experience")),
    projects: projects.map(join("project")),
    honors: linkedHonors,
    education,
    skills,
    linkOptions,
  };
}
