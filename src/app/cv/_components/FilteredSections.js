"use client";

import { useState } from "react";
import clsx from "clsx";
import CvEntry from "./CvEntry";
import PrintButton from "./PrintButton";
import { matches, visibleSkills } from "../_utils/categories";

const HIGHLIGHTS = "Highlights";

export default function FilteredSections({ categories, sections, skills, children }) {
  const [filter, setFilter] = useState(null);
  const highlights = filter === HIGHLIGHTS;
  const category = highlights ? null : filter;
  const visibleSkillGroups = visibleSkills(skills, category);

  // Clears the filter for "Print all"; returns what puts it back.
  const showAll = () => {
    const previous = filter;
    setFilter(null);
    return () => setFilter(previous);
  };

  return (
    <>
      <div className="cv-actions no-print">
        <PrintButton showAll={showAll} />
      </div>
      <div className="cv-filter no-print">
        {[null, HIGHLIGHTS, ...categories].map((c) => (
          <button
            key={c ?? "all"}
            className={clsx("cv-chip", filter === c && "active")}
            onClick={() => setFilter(c)}
          >
            {c ?? "All"}
          </button>
        ))}
      </div>
      {sections.map(({ title, entries, starrable }) => {
        // Highlights narrows the starrable sections (experience, projects) to `highlight: true`.
        const visible = entries.filter((e) =>
          highlights ? !starrable || e.highlight : !category || matches(e, category),
        );
        if (!visible.length) return null;
        return (
          <section className="cv-section" key={title}>
            <h2>{title}</h2>
            {visible.map((e) => (
              <CvEntry
                key={e.id ?? e.role + e.name}
                {...e}
                category={category}
                starred={starrable && e.highlight}
              />
            ))}
          </section>
        );
      })}
      {children}
      {visibleSkillGroups.length > 0 && (
        <section className="cv-section">
          <h2>Skills</h2>
          {visibleSkillGroups.map(({ group, items }) => (
            <article className="cv-entry" key={group}>
              <h3>{group}</h3>
              <p className="cv-summary">{items.join(" • ")}</p>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
