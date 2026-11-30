"use client";

import React, { forwardRef } from "react";
import { useResume } from "../app/context/ResumeContext";
import { formatText } from "../lib/formatText";
import styles from "./StrictTwoPageTemplate.module.css";

const fontFamilies: Record<string, string> = {
  times: "'Times New Roman', Times, Georgia, serif",
  arial: "Arial, Helvetica, sans-serif",
  calibri: "Calibri, Candara, Segoe, 'Segoe UI', Arial, sans-serif",
  georgia: "Georgia, 'Times New Roman', serif",
};

const StrictTwoPageTemplate = forwardRef<HTMLDivElement>((props, ref) => {
  const { data } = useResume();
  const {
    personalInfo,
    resumeStrategy,
    education,
    researchExperience,
    experience,
    selectedPublications,
    selectedProjects,
    honorsAwardsScholarships,
    standardizedTests,
    certificationsTraining,
    activities,
    additional,
    customSections = [],
    fontFamily = "times",
    fontSize = 100,
  } = data;

  const currentFont = fontFamilies[fontFamily] || fontFamilies.times;
  const fontScale = (fontSize || 100) / 100;

  const displayName = (personalInfo.fullName || `${personalInfo.firstName || ""} ${personalInfo.lastName || ""}`).trim();

  const hasCustomSection = (titleFragment: string) =>
    customSections.some((sec) => sec.sectionTitle.toLowerCase().includes(titleFragment.toLowerCase()));

  // Contact line elements
  const contactParts: React.ReactNode[] = [];
  if (personalInfo.email) {
    contactParts.push(
      <span key="email">
        Email: <a href={`mailto:${personalInfo.email}`} className={styles.linkItem}>{personalInfo.email}</a>
      </span>
    );
  }
  if (personalInfo.phone) {
    contactParts.push(<span key="phone">Phone: {personalInfo.phone}</span>);
  }
  if (personalInfo.googleScholar) {
    const scholarUrl = personalInfo.googleScholar.startsWith("http")
      ? personalInfo.googleScholar
      : `https://${personalInfo.googleScholar}`;
    contactParts.push(
      <span key="gscholar">
        Google Scholar:{" "}
        <a
          href={scholarUrl}
          target="_blank"
          rel="noreferrer"
          className={styles.linkItem}
        >
          {displayName || "Profile"}
        </a>
      </span>
    );
  }
  if (personalInfo.researchGate) {
    const rgateUrl = personalInfo.researchGate.startsWith("http")
      ? personalInfo.researchGate
      : `https://${personalInfo.researchGate}`;
    contactParts.push(
      <span key="rgate">
        Research Gate (Home Page):{" "}
        <a
          href={rgateUrl}
          target="_blank"
          rel="noreferrer"
          className={styles.linkItem}
        >
          {displayName || "Profile"}
        </a>
      </span>
    );
  }
  if (personalInfo.linkedin) {
    const linkedinUrl = personalInfo.linkedin.startsWith("http")
      ? personalInfo.linkedin
      : `https://${personalInfo.linkedin}`;
    contactParts.push(
      <span key="linkedin">
        LinkedIn:{" "}
        <a
          href={linkedinUrl}
          target="_blank"
          rel="noreferrer"
          className={styles.linkItem}
        >
          {displayName || "Profile"}
        </a>
      </span>
    );
  }
  if (personalInfo.orcid) {
    const cleanOrcid = personalInfo.orcid
      .replace(/^https?:\/\/(www\.)?orcid\.org\//, "")
      .replace(/^orcid:\s*/i, "")
      .trim();
    const orcidUrl = `https://orcid.org/${cleanOrcid}`;
    contactParts.push(
      <span key="orcid">
        ORCID:{" "}
        <a
          href={orcidUrl}
          target="_blank"
          rel="noreferrer"
          className={styles.linkItem}
        >
          {cleanOrcid}
        </a>
      </span>
    );
  }
  if (personalInfo.portfolio) {
    const portfolioUrl = personalInfo.portfolio.startsWith("http")
      ? personalInfo.portfolio
      : `https://${personalInfo.portfolio}`;
    contactParts.push(
      <span key="portfolio">
        Portfolio:{" "}
        <a
          href={portfolioUrl}
          target="_blank"
          rel="noreferrer"
          className={styles.linkItem}
        >
          {displayName || "Website"}
        </a>
      </span>
    );
  }

  return (
    <div className={styles.resumePage} ref={ref} style={{ fontFamily: currentFont, zoom: fontScale }}>
      {/* Header */}
      <div className={styles.header}>
                <h1 className={styles.name}>{displayName}</h1>
                {personalInfo.location && <div className={styles.contactLine}>{personalInfo.location}</div>}
                {contactParts.length > 0 && (
                  <div className={styles.linksLine}>
                    {contactParts.map((part, idx) => (
                      <React.Fragment key={idx}>
                        {idx > 0 && ", "}
                        {part}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>

              {/* EXECUTIVE PROFILE / ABOUT ME */}
              {personalInfo.aboutMe && !hasCustomSection("profile") && !hasCustomSection("summary") && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>Profile</h2>
                  <div className={styles.plainText} style={{ textAlign: "justify" }}>
                    {formatText(personalInfo.aboutMe)}
                  </div>
                </div>
              )}

              {/* RESEARCH INTERESTS & FOCUS AREAS */}
              {((resumeStrategy?.researchFocus && resumeStrategy.researchFocus.length > 0) || resumeStrategy?.careerGoals) &&
                !hasCustomSection("research interest") &&
                !hasCustomSection("research focus") && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Research Interests</h2>
                    {resumeStrategy.researchFocus && resumeStrategy.researchFocus.length > 0 && (
                      <div className={styles.plainText}>
                        <span className={styles.bold}>Primary Fields: </span>
                        {formatText(resumeStrategy.researchFocus.join(" • "))}
                      </div>
                    )}
                    {resumeStrategy.careerGoals && (
                      <div className={styles.plainText} style={{ marginTop: "2px" }}>
                        <span className={styles.bold}>Research Trajectory: </span>
                        {formatText(resumeStrategy.careerGoals)}
                      </div>
                    )}
                  </div>
                )}

              {/* EDUCATION */}
              {education && education.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>Education</h2>
                  {education.map((edu) => (
                    <div key={edu.id} className={styles.eduItem}>
                      <div className={styles.rowBetween}>
                        <span className={styles.boldTitle}>
                          {edu.degree} {edu.major ? `in ${edu.major}` : ""}
                        </span>
                        {edu.date && <span className={styles.dateText}>{edu.date}</span>}
                      </div>
                      <div className={styles.instText}>
                        {edu.institution}
                        {edu.location ? `, ${edu.location}` : ""}
                      </div>
                      {edu.gpa && (
                        <div className={styles.eduDetail}>
                          CGPA: <span className={styles.bold}>{edu.gpa}</span>
                          {edu.ranking && ` (${edu.ranking})`}
                        </div>
                      )}
                      {edu.thesis && (
                        <div className={styles.eduDetail}>
                          {edu.thesis.toLowerCase().startsWith("thesis:") ||
                            edu.thesis.toLowerCase().startsWith("project:") ? (
                            formatText(edu.thesis)
                          ) : (
                            <>
                              <span className={styles.bold}>Thesis:</span> {formatText(edu.thesis)}
                            </>
                          )}
                          {edu.advisor && ` (Advisor: ${edu.advisor})`}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* RESEARCH EXPERIENCE */}
              {researchExperience && researchExperience.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>Research Experience</h2>
                  {researchExperience.map((rex) => (
                    <div key={rex.id} className={styles.eduItem}>
                      <div className={styles.rowBetween}>
                        <span className={styles.boldTitle}>
                          • {rex.role ? `${rex.role}, ` : ""}
                          {rex.institution}
                        </span>
                        {rex.date && <span className={styles.dateText}>{rex.date}</span>}
                      </div>
                      {rex.bullets && rex.bullets.length > 0 && (
                        <div style={{ paddingLeft: "15px", marginTop: "2px" }}>
                          {rex.bullets.map((b, idx) => (
                            <div key={idx} className={styles.eduDetail}>
                              {formatText(b)}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* PUBLICATIONS (If not in customSections) */}
              {!hasCustomSection("publication") && selectedPublications && selectedPublications.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>Publications</h2>
                  {selectedPublications.map((pub, idx) => (
                    <div key={pub.id} className={styles.numberedRow}>
                      <span className={styles.numberPrefix}>{idx + 1}.</span>
                      <div className={styles.numberedBody}>
                        {pub.authors && `${pub.authors}. `}
                        {pub.date && `(${pub.date}). `}
                        <span style={{ fontStyle: "italic" }}>{pub.title}. </span>
                        {pub.journal && (
                          <span>
                            Published, <span className={styles.bold}>{pub.journal}</span>.{" "}
                          </span>
                        )}
                        {pub.quartile && `(${pub.quartile}) `}
                        {pub.doi && (
                          <span>
                            {pub.doi.toLowerCase().startsWith("doi:") ? "" : "DOI: "}
                            <a
                              href={
                                pub.link ||
                                (pub.doi.startsWith("http")
                                  ? pub.doi
                                  : `https://doi.org/${pub.doi.replace(/^doi:\s*/i, "").trim()}`)
                              }
                              target="_blank"
                              rel="noreferrer"
                              className={styles.linkItem}
                            >
                              {pub.doi.replace(/^doi:\s*/i, "").trim()}
                            </a>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SELECTED PROJECTS (If not in customSections) */}
              {!hasCustomSection("project") && selectedProjects && selectedProjects.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>Projects</h2>
                  {selectedProjects.map((proj) => (
                    <div key={proj.id} className={styles.eduItem}>
                      <div className={styles.rowBetween}>
                        <span className={styles.boldTitle}>
                          • {proj.name}
                          {proj.fundingOrGrant ? ` [${proj.fundingOrGrant}]` : ""}
                        </span>
                        {proj.date && <span className={styles.dateText}>{proj.date}</span>}
                      </div>
                      {proj.supervisor && (
                        <div style={{ fontStyle: "italic", fontSize: "13.5px", paddingLeft: "15px" }}>
                          Supervisor: {proj.supervisor}
                        </div>
                      )}
                      {proj.bullets && proj.bullets.length > 0 && (
                        <div style={{ paddingLeft: "15px", marginTop: "2px" }}>
                          {proj.bullets.map((b, idx) => (
                            <div key={idx} className={styles.eduDetail}>
                              {formatText(b)}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* DYNAMIC CUSTOM SECTIONS (Excluding References, which always render at the end) */}
              {customSections && customSections.filter((sec) => !sec.sectionTitle.toLowerCase().includes("reference")).length > 0 && (
                <>
                  {customSections
                    .filter((sec) => !sec.sectionTitle.toLowerCase().includes("reference"))
                    .map((sec) => {
                      const isNumbered =
                        sec.sectionTitle.toLowerCase().includes("publication") ||
                        sec.sectionTitle.toLowerCase().includes("conference presentation") ||
                        sec.sectionTitle.toLowerCase().includes("journal");

                      return (
                        <div key={sec.id} className={styles.section}>
                          <h2 className={styles.sectionTitle}>{sec.sectionTitle}</h2>

                          {isNumbered ? (
                          // Numbered list (1., 2., 3.) for publications & conferences
                          <div>
                            {sec.items.map((item, idx) => (
                              <div key={item.id} className={styles.numberedRow}>
                                <span className={styles.numberPrefix}>{idx + 1}.</span>
                                <div className={styles.numberedBody}>
                                  {formatText(item.title)}
                                  {item.description && <div>{formatText(item.description)}</div>}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          // Standard bulleted list with right-aligned bold dates
                          <div className={styles.bulletList}>
                            {sec.items.map((item) => (
                              <div key={item.id} className={styles.bulletRow}>
                                <span className={styles.bulletSymbol}>•</span>
                                <div className={styles.bulletBody}>
                                  {formatText(item.title)}
                                  {item.subtitle && (
                                    <div style={{ fontStyle: "italic", marginTop: "1px" }}>
                                      {formatText(item.subtitle)}
                                    </div>
                                  )}
                                  {item.description && (
                                    <div style={{ marginTop: "1px" }}>{formatText(item.description)}</div>
                                  )}
                                  {item.bullets && item.bullets.length > 0 && (
                                    <div style={{ paddingLeft: "15px" }}>
                                      {item.bullets.map((b, i) => (
                                        <div key={i}>{formatText(b)}</div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                {(item.date || item.location) && (
                                  <div className={styles.bulletDateCol}>
                                    {item.date && <div>{item.date}</div>}
                                    {item.location && <div style={{ fontSize: "13px" }}>{item.location}</div>}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}

              {/* Fallback Professional Experience if not in customSections */}
              {!hasCustomSection("experience") && experience && experience.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>Experience</h2>
                  {experience.map((exp) => (
                    <div key={exp.id} className={styles.eduItem}>
                      <div className={styles.rowBetween}>
                        <span className={styles.boldTitle}>
                          • {exp.title}, {exp.company}
                        </span>
                        {exp.date && <span className={styles.dateText}>{exp.date}</span>}
                      </div>
                      {exp.bullets && (
                        <div style={{ paddingLeft: "15px", marginTop: "2px" }}>
                          {exp.bullets.map((b, idx) => (
                            <div key={idx} className={styles.eduDetail}>
                              {formatText(b)}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* HONORS, AWARDS & SCHOLARSHIPS (If not in customSections) */}
              {!hasCustomSection("award") &&
                !hasCustomSection("honor") &&
                !hasCustomSection("scholarship") &&
                honorsAwardsScholarships &&
                honorsAwardsScholarships.length > 0 && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Honors & Awards</h2>
                    <div className={styles.bulletList}>
                      {honorsAwardsScholarships.map((award) => (
                        <div key={award.id} className={styles.bulletRow}>
                          <span className={styles.bulletSymbol}>•</span>
                          <div className={styles.bulletBody}>
                            <span className={styles.bold}>{formatText(award.title)}</span>
                            {award.organization && <>, {formatText(award.organization)}</>}
                            {award.description && <> ({formatText(award.description)})</>}
                          </div>
                          {award.date && (
                            <div className={styles.bulletDateCol}>
                              <div>{award.date}</div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* STANDARDIZED TESTS (If not in customSections) */}
              {!hasCustomSection("test") && standardizedTests && standardizedTests.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>Standardized Tests</h2>
                  <div className={styles.bulletList}>
                    {standardizedTests.map((t) => (
                      <div key={t.id} className={styles.bulletRow}>
                        <span className={styles.bulletSymbol}>•</span>
                        <div className={styles.bulletBody}>
                          <span className={styles.bold}>{t.testName}:</span> {t.score}
                          {t.breakdown && <> ({formatText(t.breakdown)})</>}
                        </div>
                        {t.date && (
                          <div className={styles.bulletDateCol}>
                            <div>{t.date}</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CERTIFICATIONS & TRAINING (If not in customSections) */}
              {!hasCustomSection("certification") &&
                !hasCustomSection("training") &&
                certificationsTraining &&
                certificationsTraining.length > 0 && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Certifications & Training</h2>
                    <div className={styles.bulletList}>
                      {certificationsTraining.map((cert) => (
                        <div key={cert.id} className={styles.bulletRow}>
                          <span className={styles.bulletSymbol}>•</span>
                          <div className={styles.bulletBody}>
                            <span className={styles.bold}>{formatText(cert.title)}</span>
                            {cert.organization && <> – {formatText(cert.organization)}</>}
                            {cert.description && <> ({formatText(cert.description)})</>}
                          </div>
                          {cert.date && (
                            <div className={styles.bulletDateCol}>
                              <div>{cert.date}</div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* LEADERSHIP & EXTRACURRICULAR ACTIVITIES (If not in customSections) */}
              {!hasCustomSection("activity") &&
                !hasCustomSection("leadership") &&
                !hasCustomSection("extracurricular") &&
                activities &&
                activities.length > 0 && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Leadership & Service</h2>
                    {activities.map((act) => (
                      <div key={act.id} className={styles.eduItem}>
                        <div className={styles.rowBetween}>
                          <span className={styles.boldTitle}>
                            • {act.role ? `${act.role}, ` : ""}
                            {act.organization}
                          </span>
                          {act.date && <span className={styles.dateText}>{act.date}</span>}
                        </div>
                        {act.location && (
                          <div style={{ fontStyle: "italic", fontSize: "13.5px", paddingLeft: "15px" }}>
                            {act.location}
                          </div>
                        )}
                        {act.bullets && act.bullets.length > 0 && (
                          <div style={{ paddingLeft: "15px", marginTop: "2px" }}>
                            {act.bullets.map((b, idx) => (
                              <div key={idx} className={styles.eduDetail}>
                                {formatText(b)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

              {/* COMPREHENSIVE SKILLS & COMPETENCIES (If not in customSections) */}
              {!hasCustomSection("skill") &&
                additional &&
                (additional.programmingSkills ||
                  additional.technicalSkills ||
                  additional.laboratorySkills ||
                  additional.languages ||
                  additional.professionalMemberships ||
                  additional.peerReviewActivities ||
                  additional.additionalAcademicStrength) && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>Technical Skills & Competencies</h2>
                    {additional.technicalSkills && (
                      <div className={styles.plainText}>
                        <span className={styles.bold}>Technical Skills: </span>
                        {formatText(additional.technicalSkills)}
                      </div>
                    )}
                    {additional.programmingSkills && (
                      <div className={styles.plainText}>
                        <span className={styles.bold}>Programming & Tools: </span>
                        {formatText(additional.programmingSkills)}
                      </div>
                    )}
                    {additional.laboratorySkills && (
                      <div className={styles.plainText}>
                        <span className={styles.bold}>Laboratory & Instrumentation: </span>
                        {formatText(additional.laboratorySkills)}
                      </div>
                    )}
                    {additional.languages && (
                      <div className={styles.plainText}>
                        <span className={styles.bold}>Languages: </span>
                        {formatText(additional.languages)}
                      </div>
                    )}
                    {additional.professionalMemberships && (
                      <div className={styles.plainText}>
                        <span className={styles.bold}>Professional Memberships: </span>
                        {formatText(additional.professionalMemberships)}
                      </div>
                    )}
                    {additional.peerReviewActivities && (
                      <div className={styles.plainText}>
                        <span className={styles.bold}>Peer Review Activities: </span>
                        {formatText(additional.peerReviewActivities)}
                      </div>
                    )}
                    {additional.additionalAcademicStrength && (
                      <div className={styles.plainText}>
                        <span className={styles.bold}>Academic Strengths: </span>
                        {formatText(additional.additionalAcademicStrength)}
                      </div>
                    )}
                  </div>
                )}

              {/* REFERENCES (Always rendered at the very end) */}
              {customSections &&
                customSections
                  .filter((sec) => sec.sectionTitle.toLowerCase().includes("reference") && sec.items.length > 0)
                  .map((sec) => (
                    <div key={sec.id} className={styles.section}>
                      <h2 className={styles.sectionTitle}>{sec.sectionTitle}</h2>
                      <div className={styles.referencesGrid}>
                        {sec.items.map((item) => (
                          <div key={item.id} className={styles.refCard}>
                            <div className={styles.refName}>{formatText(item.title)}</div>
                            {item.subtitle && <div className={styles.refSubtitle}>{formatText(item.subtitle)}</div>}
                            {item.description && <div className={styles.refContact}>{formatText(item.description)}</div>}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
    </div>
  );
});

StrictTwoPageTemplate.displayName = "StrictTwoPageTemplate";

export default StrictTwoPageTemplate;

