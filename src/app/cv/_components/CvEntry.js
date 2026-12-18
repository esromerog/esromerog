import clsx from "clsx";
import { formatRange } from "../_utils/dates";
import { visibleBullets } from "../_utils/categories";

// Experience (and honors, education) read "Role: Name" over "@ Org".
// Projects lead with their name, with "Role @ Org" underneath.
export default function CvEntry({ id, kind, role, name, org, bullets, links, orgUrl, start, end, category, starred }) {
  const project = kind === "project";
  const title = project ? name : name ? `${role}: ${name}` : role;
  const lead = project ? role : null;
  return (
    <article id={id} className={clsx("cv-entry", starred && "cv-starred")}>
      <div className="cv-entry-head">
        <h3>{title}</h3>
        <span className="cv-dates">{formatRange(start, end)}</span>
      </div>
      {(lead || org || links?.length > 0) && (
        <p className="cv-org">
          {lead}
          {org && <>{lead ? " @ " : "@ "}{orgUrl ? <a href={orgUrl}>{org}</a> : org}</>}
          {links?.map(({ label, url }) => (
            <span key={label}>
              {lead || org ? " [" : "["}
              {url ? <a href={url}>{label}</a> : label}
              {"]"}
            </span>
          ))}
        </p>
      )}
      {bullets?.length > 0 && (
        <ul>
          {visibleBullets(bullets, category).map(({ text }) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      )}
    </article>
  );
}
