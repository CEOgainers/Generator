"use client";

import React, { forwardRef } from "react";
import { useResume } from "../app/context/ResumeContext";
import { formatText } from "../lib/formatText";
import styles from "./LatexWinningTemplate.module.css";

const fontFamilies: Record<string, string> = {
  times: "'Times New Roman', 'Latin Modern Roman', Georgia, serif",
  arial: "Arial, Helvetica, sans-serif",
  calibri: "Calibri, Candara, Segoe, 'Segoe UI', Arial, sans-serif",
  georgia: "Georgia, 'Times New Roman', serif",
};

const LatexWinningTemplate = forwardRef<HTMLDivElement>((props, ref) => {
  const { data } = useResume();
  const {
    personalInfo,
    resumeStrategy,
    education = [],
    researchExperience = [],
    experience = [],
    selectedPublications = [],
    selectedProjects = [],
    honorsAwardsScholarships = [],
    standardizedTests = [],
    certificationsTraining = [],
    activities = [],
    additional,
    customSections = [],
    fontFamily = "times",
    fontSize = 100,
  } = data;

  const currentFont = fontFamilies[fontFamily] || fontFamilies.times;
  const fontScale = (fontSize || 100) / 100;

  const displayName = (
    personalInfo.fullName || `${personalInfo.firstName || ""} ${personalInfo.lastName || ""}`
  ).trim();

  const nonRefCustomSections = customSections.filter(
    (s) => !s.sectionTitle.toLowerCase().includes("reference")
  );
  const refCustomSections = customSections.filter(
    (s) => s.sectionTitle.toLowerCase().includes("reference") && s.items?.length > 0
  );

  // Contact line 1: Location | Phone | Email
  const line1Parts: React.ReactNode[] = [];
  if (personalInfo.location) line1Parts.push(<span key="loc">{personalInfo.location}</span>);
  if (personalInfo.phone) line1Parts.push(<span key="ph">{personalInfo.phone}</span>);
  if (personalInfo.email) {
    line1Parts.push(
      <a key="em" href={`mailto:${personalInfo.email}`} className={styles.linkItem}>
        {personalInfo.email}
      </a>
    );
  }

  // Contact line 2: LinkedIn | Google Scholar | ResearchGate | ORCID | Portfolio
  const line2Parts: React.ReactNode[] = [];
  const normalizeUrl = (u: string) => (u.startsWith("http") ? u : `https://${u}`);
  if (personalInfo.linkedin) {
    const url = normalizeUrl(personalInfo.linkedin);
    const short = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    line2Parts.push(
      <a key="li" href={url} target="_blank" rel="noreferrer" className={styles.linkItem}>
        {short}
      </a>
    );
  }
  if (personalInfo.googleScholar) {
    const url = normalizeUrl(personalInfo.googleScholar);
    line2Parts.push(
      <a key="gs" href={url} target="_blank" rel="noreferrer" className={styles.linkItem}>
        Google Scholar
      </a>
    );
  }
  if (personalInfo.researchGate) {
    const url = normalizeUrl(personalInfo.researchGate);
    line2Parts.push(
      <a key="rg" href={url} target="_blank" rel="noreferrer" className={styles.linkItem}>
        ResearchGate
      </a>
    );
  }
  if (personalInfo.orcid) {
    const cleanOrcid = personalInfo.orcid.replace(/^https?:\/\/(www\.)?orcid\.org\//, "").trim();
    line2Parts.push(
      <a
        key="or"
        href={`https://orcid.org/${cleanOrcid}`}
        target="_blank"
        rel="noreferrer"
        className={styles.linkItem}
      >
        ORCID: {cleanOrcid}
      </a>
    );
  }
  if (personalInfo.portfolio) {
    const url = normalizeUrl(personalInfo.portfolio);
    const short = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    line2Parts.push(
      <a key="pf" href={url} target="_blank" rel="noreferrer" className={styles.linkItem}>
        {short}
      </a>
    );
  }

  return (
    <div className={styles.resumePage} ref={ref} style={{ fontFamily: currentFont, zoom: fontScale }}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.name}>{displayName}</h1>
        {line1Parts.length > 0 && (
          <div className={styles.contactLine}>
            {line1Parts.map((part, i) => (
              <React.Fragment key={i}>
                {i > 0 && " | "}
                {part}
              </React.Fragment>
            ))}
          </div>
        )}
        {line2Parts.length > 0 && (
          <div className={styles.linksLine}>
            {line2Parts.map((part, i) => (
              <React.Fragment key={i}>
                {i > 0 && " | "}
                {part}
              </React.Fragment>
            ))}
          </div>
        )}
        <div className={styles.headerRule} />
      </div>

      {/* Research Profile / About Me */}
      {personalInfo.aboutMe && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Research Profile</h2>
          <p className={styles.profileText}>{formatText(personalInfo.aboutMe)}</p>
        </div>
      )}

      {/* Research Interests (if no aboutMe) */}
      {!personalInfo.aboutMe && resumeStrategy?.researchFocus && resumeStrategy.researchFocus.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Research Interests</h2>
          <p className={styles.profileText}>{resumeStrategy.researchFocus.join(", ")}</p>
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Education</h2>
          {education.map((edu) => (
            <div key={edu.id} className={styles.entryBlock}>
              <div className={styles.rowBetween}>
                <span className={styles.entryTitle}>{edu.institution}</span>
                {edu.date && <span className={styles.mutedRight}>{edu.date}</span>}
              </div>
              <div className={styles.rowBetween}>
                <span className={styles.entrySubtitle}>
                  {edu.degree}
                  {edu.major && !edu.degree.toLowerCase().includes(edu.major.toLowerCase())
                    ? ` in ${edu.major}`
                    : ""}
                </span>
                {edu.location && <span className={styles.mutedRight}>{edu.location}</span>}
              </div>
              {(edu.gpa || edu.ranking || edu.coursework || edu.thesis) && (
                <div className={styles.bulletList}>
                  {(edu.gpa || edu.ranking || edu.coursework) && (
                    <div className={styles.bulletRow}>
                      <span className={styles.bulletSymbol}>•</span>
                      <div className={styles.bulletBody}>
                        {edu.gpa && (
                          <>
                            <span className={styles.bold}>CGPA:</span> {edu.gpa}
                          </>
                        )}
                        {edu.ranking && (
                          <>
                            {edu.gpa ? "  (" : "("}
                            <span className={styles.bold}>Ranking:</span> {edu.ranking})
                          </>
                        )}
                        {edu.coursework && (
                          <>
                            {(edu.gpa || edu.ranking) && "  |  "}
                            <span className={styles.bold}>Relevant Coursework:</span> {formatText(edu.coursework)}
                          </>
                        )}
                      </div>
                    </div>
                  )}
                  {edu.thesis && (
                    <div className={styles.bulletRow}>
                      <span className={styles.bulletSymbol}>•</span>
                      <div className={styles.bulletBody}>
                        <span className={styles.bold}>Thesis:</span>{" "}
                        <span style={{ fontStyle: "italic" }}>{formatText(edu.thesis)}</span>
                        {edu.advisor && ` (Advisor: ${edu.advisor})`}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Research Experience */}
      {researchExperience.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Research Experience</h2>
          {researchExperience.map((rex) => (
            <div key={rex.id} className={styles.entryBlock}>
              <div className={styles.rowBetween}>
                <span className={styles.entryTitle}>{rex.institution}</span>
                {rex.date && <span className={styles.mutedRight}>{rex.date}</span>}
              </div>
              <div className={styles.rowBetween}>
                <span className={styles.entrySubtitle}>
                  {rex.role}
                  {rex.supervisor ? ` (Supervisor: ${rex.supervisor})` : ""}
                </span>
                {rex.location && <span className={styles.mutedRight}>{rex.location}</span>}
              </div>
              {rex.bullets && rex.bullets.length > 0 && (
                <div className={styles.bulletList}>
                  {rex.bullets.map((b, i) =>
                    b.trim() ? (
                      <div key={i} className={styles.bulletRow}>
                        <span className={styles.bulletSymbol}>•</span>
                        <div className={styles.bulletBody}>{formatText(b)}</div>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Selected Publications */}
      {selectedPublications.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Selected Publications</h2>
          {selectedPublications.map((pub, idx) => {
            const meta: string[] = [];
            if (pub.publisher) meta.push(pub.publisher);
            if (pub.quartile) meta.push(pub.quartile);
            if (pub.status && pub.status.toLowerCase() !== "published") meta.push(pub.status);
            return (
              <div key={pub.id} className={styles.numberedRow}>
                <span className={styles.numberPrefix}>{idx + 1}.</span>
                <div className={styles.numberedBody}>
                  {pub.authors && <>{formatText(pub.authors)}. </>}
                  “{formatText(pub.title)}.”{" "}
                  <span style={{ fontStyle: "italic" }}>{pub.journal}</span>
                  {meta.length > 0 && ` (${meta.join(", ")})`}
                  {pub.date && `, ${pub.date}`}.
                  {pub.doi && (
                    <>
                      {" "}
                      <a
                        href={
                          pub.doi.startsWith("http")
                            ? pub.doi
                            : `https://doi.org/${pub.doi.replace(/^doi:\s*/i, "").trim()}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className={styles.doiLink}
                      >
                        doi:{pub.doi.replace(/^doi:\s*/i, "").trim()}
                      </a>
                    </>
                  )}
                  {!pub.doi && pub.link && (
                    <>
                      {" "}
                      <a
                        href={normalizeUrl(pub.link)}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.doiLink}
                      >
                        [Paper Link]
                      </a>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Professional & Teaching Experience */}
      {experience.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Professional & Teaching Experience</h2>
          {experience.map((exp) => (
            <div key={exp.id} className={styles.entryBlock}>
              <div className={styles.rowBetween}>
                <span className={styles.entryTitle}>{exp.company}</span>
                {exp.date && <span className={styles.mutedRight}>{exp.date}</span>}
              </div>
              <div className={styles.rowBetween}>
                <span className={styles.entrySubtitle}>{exp.title}</span>
                {exp.location && <span className={styles.mutedRight}>{exp.location}</span>}
              </div>
              {exp.bullets && exp.bullets.length > 0 && (
                <div className={styles.bulletList}>
                  {exp.bullets.map((b, i) =>
                    b.trim() ? (
                      <div key={i} className={styles.bulletRow}>
                        <span className={styles.bulletSymbol}>•</span>
                        <div className={styles.bulletBody}>{formatText(b)}</div>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Selected Projects */}
      {selectedProjects.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Selected Projects</h2>
          {selectedProjects.map((proj) => (
            <div key={proj.id} className={styles.entryBlock}>
              <div className={styles.rowBetween}>
                <span className={styles.entryTitle}>{proj.name}</span>
                {proj.date && <span className={styles.mutedRight}>{proj.date}</span>}
              </div>
              {(proj.fundingOrGrant || proj.supervisor) && (
                <div className={styles.rowBetween}>
                  <span className={styles.entrySubtitle}>{proj.fundingOrGrant || ""}</span>
                  {proj.supervisor && (
                    <span className={styles.mutedRight}>Supervisor: {proj.supervisor}</span>
                  )}
                </div>
              )}
              {proj.bullets && proj.bullets.length > 0 && (
                <div className={styles.bulletList}>
                  {proj.bullets.map((b, i) =>
                    b.trim() ? (
                      <div key={i} className={styles.bulletRow}>
                        <span className={styles.bulletSymbol}>•</span>
                        <div className={styles.bulletBody}>{formatText(b)}</div>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Honors, Training & Standardized Tests */}
      {(honorsAwardsScholarships.length > 0 ||
        certificationsTraining.length > 0 ||
        standardizedTests.length > 0) && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Honors, Training & Standardized Tests</h2>
          <div className={styles.bulletList}>
            {honorsAwardsScholarships.map((aw) => (
              <div key={aw.id} className={styles.bulletRow}>
                <span className={styles.bulletSymbol}>•</span>
                <div className={styles.bulletBody}>
                  <span className={styles.bold}>{formatText(aw.title)}</span>
                  {aw.organization && <>, {formatText(aw.organization)}</>}
                  {aw.date && ` (${aw.date})`}
                  {aw.description && <> — {formatText(aw.description)}</>}
                </div>
              </div>
            ))}
            {certificationsTraining.map((cert) => (
              <div key={cert.id} className={styles.bulletRow}>
                <span className={styles.bulletSymbol}>•</span>
                <div className={styles.bulletBody}>
                  <span className={styles.bold}>{formatText(cert.title)}</span>
                  {cert.organization && <>, {formatText(cert.organization)}</>}
                  {cert.date && ` (${cert.date})`}
                  {cert.description && <> — {formatText(cert.description)}</>}
                </div>
              </div>
            ))}
            {standardizedTests.map((t) => (
              <div key={t.id} className={styles.bulletRow}>
                <span className={styles.bulletSymbol}>•</span>
                <div className={styles.bulletBody}>
                  <span className={styles.bold}>{t.testName}</span>
                  {t.date && ` (${t.date})`}: <span className={styles.bold}>{t.score}</span>
                  {t.breakdown && <> — {formatText(t.breakdown)}</>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Leadership & Activities */}
      {activities.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Leadership & Extracurricular Activities</h2>
          {activities.map((act) => (
            <div key={act.id} className={styles.entryBlock}>
              <div className={styles.rowBetween}>
                <span className={styles.entryTitle}>{act.organization}</span>
                {act.date && <span className={styles.mutedRight}>{act.date}</span>}
              </div>
              <div className={styles.rowBetween}>
                <span className={styles.entrySubtitle}>{act.role}</span>
                {act.location && <span className={styles.mutedRight}>{act.location}</span>}
              </div>
              {act.bullets && act.bullets.length > 0 && (
                <div className={styles.bulletList}>
                  {act.bullets.map((b, i) =>
                    b.trim() ? (
                      <div key={i} className={styles.bulletRow}>
                        <span className={styles.bulletSymbol}>•</span>
                        <div className={styles.bulletBody}>{formatText(b)}</div>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Non-Reference Custom Sections */}
      {nonRefCustomSections.map((sec) =>
        sec.items?.length > 0 ? (
          <div key={sec.id} className={styles.section}>
            <h2 className={styles.sectionTitle}>{sec.sectionTitle}</h2>
            <div className={styles.bulletList}>
              {sec.items.map((item) => (
                <div key={item.id} className={styles.bulletRow}>
                  <span className={styles.bulletSymbol}>•</span>
                  <div className={styles.bulletBody}>
                    {item.title && formatText(item.title)}
                    {item.subtitle && (
                      <>
                        {" "}
                        — <span style={{ fontStyle: "italic" }}>{formatText(item.subtitle)}</span>
                      </>
                    )}
                    {item.description && <> — {formatText(item.description)}</>}
                    {item.date && ` (${item.date})`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null
      )}

      {/* Technical Skills & Academic Strengths */}
      {additional &&
        (additional.technicalSkills ||
          additional.programmingSkills ||
          additional.laboratorySkills ||
          additional.languages ||
          additional.professionalMemberships ||
          additional.peerReviewActivities ||
          additional.additionalAcademicStrength) && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Technical Skills & Academic Strengths</h2>
            <div className={styles.skillsTable}>
              {additional.technicalSkills && (
                <div className={styles.skillRow}>
                  <div className={styles.skillLabel}>Technical Skills:</div>
                  <div className={styles.skillValue}>{formatText(additional.technicalSkills)}</div>
                </div>
              )}
              {additional.programmingSkills && (
                <div className={styles.skillRow}>
                  <div className={styles.skillLabel}>Programming & Tools:</div>
                  <div className={styles.skillValue}>{formatText(additional.programmingSkills)}</div>
                </div>
              )}
              {additional.laboratorySkills && (
                <div className={styles.skillRow}>
                  <div className={styles.skillLabel}>Laboratory & Power:</div>
                  <div className={styles.skillValue}>{formatText(additional.laboratorySkills)}</div>
                </div>
              )}
              {additional.languages && (
                <div className={styles.skillRow}>
                  <div className={styles.skillLabel}>Languages:</div>
                  <div className={styles.skillValue}>{formatText(additional.languages)}</div>
                </div>
              )}
              {additional.professionalMemberships && (
                <div className={styles.skillRow}>
                  <div className={styles.skillLabel}>Memberships:</div>
                  <div className={styles.skillValue}>{formatText(additional.professionalMemberships)}</div>
                </div>
              )}
              {additional.peerReviewActivities && (
                <div className={styles.skillRow}>
                  <div className={styles.skillLabel}>Peer Review:</div>
                  <div className={styles.skillValue}>{formatText(additional.peerReviewActivities)}</div>
                </div>
              )}
              {additional.additionalAcademicStrength && (
                <div className={styles.skillRow}>
                  <div className={styles.skillLabel}>Academic Strengths:</div>
                  <div className={styles.skillValue}>{formatText(additional.additionalAcademicStrength)}</div>
                </div>
              )}
            </div>
          </div>
        )}

      {/* References (always at the very end) */}
      {refCustomSections.map((sec) => (
        <div key={sec.id} className={styles.section}>
          <h2 className={styles.sectionTitle}>{sec.sectionTitle}</h2>
          <div className={styles.referencesGrid}>
            {sec.items.map((item) => (
              <div key={item.id} className={styles.refCard}>
                <div className={styles.refName}>{formatText(item.title)}</div>
                {item.subtitle && <div>{formatText(item.subtitle)}</div>}
                {item.description && <div>{formatText(item.description)}</div>}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
});

LatexWinningTemplate.displayName = "LatexWinningTemplate";

export default LatexWinningTemplate;
