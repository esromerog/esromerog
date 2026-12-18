"use client";

import { useState } from "react";
import clsx from "clsx";
import ProjectCard from "./ProjectCard";
import profile from "@/content/cv/profile.json";

// Same chips as /cv; null is "All".
const FILTERS = [null, ...profile.categories];

export default function ProjectsBrowser({ projects }) {
  const [filter, setFilter] = useState(null);

  const visible = projects.filter(
    ({ metadata }) => !metadata.draft && (!filter || metadata.categories.includes(filter)),
  );

  return (
    <>
      <div className="project-filter">
        <h2 id="project-filter-label">Filter</h2>
        <div className="chip-group" role="group" aria-labelledby="project-filter-label">
          {FILTERS.map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={filter === c}
              className={clsx("chip", filter === c && "active")}
              onClick={() => setFilter(c)}
            >
              {c ?? "All"}
            </button>
          ))}
        </div>
      </div>
      <div className="project-card-container">
        {visible.map(({ slug, metadata }) => (
          <ProjectCard key={slug} metadata={metadata} slug={slug} />
        ))}
        {!visible.length && <p>No projects match that filter yet.</p>}
      </div>
    </>
  );
}
