import NavBar from "../../../_components/Navbar";
import "../cv.scss";

const display = (url) => url.replace(/^(https?:\/\/|mailto:)/, "").replace(/\/$/, "");

// Page chrome shared by /cv and /cv/<variant>: navbar, contact line, name and tagline.
export default function CvShell({ profile, children }) {
  const { name, pronouns, tagline, email, links } = profile;
  return (
    <div className="portfolio-main">
      <NavBar />
      <div className="projects-page background-beige cv">
        <div className="scrollable-projects">
          <div className="projects-text">
            <p className="cv-contact">
              <a href={links.website}>{display(links.website)}</a> |{" "}
              <a href={`mailto:${email}`}>{email}</a> |{" "}
              <a href={links.github}>{display(links.github)}</a> |{" "}
              <a href={links.itch}>{display(links.itch)}</a>
            </p>
            <div className="cv-body">
              <h1>
                {name} <span className="cv-pronouns">( {pronouns} )</span>
              </h1>
              <p className="m-0 mb-1">
                <em>{tagline}</em>
              </p>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
