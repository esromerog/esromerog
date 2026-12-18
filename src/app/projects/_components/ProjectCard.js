import Link from "next/link";

// Set by the projects page from the CV: `highlight: true` in content/cv/master.yml.
export function isHighlight(metadata) {
  return metadata.highlight === true;
}

export default function ProjectCard({ slug, metadata }) {
  const { name, tags, description, thumbnail, href, start } = metadata;
  const year = start?.slice(0, 4);
  const external = href?.startsWith("http");
  const linkProps = external
    ? { href, target: "_blank", rel: "noopener noreferrer" }
    : { href: href ?? `/projects/${slug}` };

  return (
    <article className="project-card">
      <div className="card-header">
        <h2 className="card-box card-title">
          <Link {...linkProps} className="card-title-link">
            {name}
          </Link>
        </h2>
        {year && (
          <p className="card-box card-year">
            {isHighlight(metadata) && <span className="card-star">✦</span>}
            {year}
          </p>
        )}
        <Link
          {...linkProps}
          className="card-box card-link"
          aria-label={`Open ${name}`}
        >
          <span className="material-symbols-outlined" aria-hidden>
            arrow_outward
          </span>
        </Link>
      </div>
      <div className="card-body">
        {thumbnail && <img className="card-image" src={thumbnail} alt="" />}
        <p className="card-subtitle">
          <em>{description}</em>
        </p>
      </div>
      <div className="card-tags">
        {tags
          .filter(({ show }) => show)
          .map((tag) => (
            <p className="card-box" key={tag.name}>
              {tag.name}
            </p>
          ))}
      </div>
    </article>
  );
}
