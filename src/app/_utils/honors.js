import { readMaster } from "../cv/_utils/master";

// Publications, talks, and awards live under `honors` in content/cv/master.yml. The CV renders
// them, and project pages pull from them via <Publication />. An entry's `projects` field lists
// the project slugs it belongs to; the link is shown on both sides.

export function getHonor(id) {
  const honor = readMaster().honors.find((h) => h.id === id);
  if (!honor) throw new Error(`No honor with id "${id}" in content/cv/master.yml`);
  return honor;
}

export function honorsForProject(slug) {
  return readMaster().honors.filter((h) => h.projects?.includes(slug));
}
