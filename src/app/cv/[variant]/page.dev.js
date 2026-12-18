import CvEntry from "../_components/CvEntry";
import CvShell from "../_components/CvShell";
import PrintButton from "../_components/PrintButton";
import { getVariant, listVariantSlugs } from "../_utils/getVariant";

// Variants are tailored CVs: content/cv/variants/<slug>.md becomes /cv/<slug>.
// Local only: the .dev.js name leaves this page out of production builds (see next.config.ts).
export const dynamicParams = false;

export function generateStaticParams() {
  return listVariantSlugs().map((variant) => ({ variant }));
}

export async function generateMetadata({ params }) {
  const { variant } = await params;
  const { profile, title } = await getVariant(variant);
  // Tailored to one application, so kept out of search results (it stays reachable by URL).
  return { title: `${title} · CV · ${profile.name}`, robots: { index: false, follow: false } };
}

export default async function CvVariant({ params }) {
  const { variant } = await params;
  const { profile, introHtml, sections, skills } = await getVariant(variant);

  return (
    <CvShell profile={profile}>
      <div className="cv-actions no-print">
        <PrintButton />
      </div>
      {introHtml && <div className="cv-freeform" dangerouslySetInnerHTML={{ __html: introHtml }} />}
      {sections.map(({ title, entries }) => (
        <section className="cv-section" key={title}>
          <h2>{title}</h2>
          {entries.map((e, i) => <CvEntry key={e.id ?? `${e.role}-${i}`} {...e} />)}
        </section>
      ))}
      {skills.length > 0 && (
        <section className="cv-section">
          <h2>Skills</h2>
          {skills.map(({ group, items }) => (
            <article className="cv-entry" key={group}>
              <h3>{group}</h3>
              <p className="cv-summary">{items.join(" • ")}</p>
            </article>
          ))}
        </section>
      )}
    </CvShell>
  );
}
