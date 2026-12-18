import CvEntry from "./_components/CvEntry";
import CvShell from "./_components/CvShell";
import FilteredSections from "./_components/FilteredSections";
import { getCv } from "./_utils/getCv";

export const metadata = { title: "CV · Esteban Romero" };

// The master CV shows each entry's `bullets`. `more` is only for tailored CVs, so it stays out of this page.
const withoutMore = (entries) => entries.map(({ more, ...e }) => e);

function Section({ title, empty, children }) {
  if (empty) return null;
  return (
    <section className="cv-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default async function CV() {
  const { profile, experience, projects, honors, education, skills } = await getCv();

  return (
    <CvShell profile={profile}>
      <FilteredSections
        categories={profile.categories}
        sections={[
          { title: "Experience", entries: withoutMore(experience), starrable: true },
          { title: "Projects", entries: withoutMore(projects), starrable: true },
          { title: "Publications, Conferences, and Awards", entries: honors },
        ]}
        skills={skills}
      >
        <Section title="Education" empty={!education.length}>
          {education.map((e) => <CvEntry key={e.role} {...e} />)}
        </Section>
      </FilteredSections>
    </CvShell>
  );
}
