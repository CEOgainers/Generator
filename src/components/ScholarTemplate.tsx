"use client";

import React, { forwardRef } from "react";
import { useResume } from "../app/context/ResumeContext";
import { formatText } from "../lib/formatText";
import styles from "./ScholarTemplate.module.css";

const fontFamilies: Record<string, string> = {
  times: "'Times New Roman', Times, Georgia, serif",
  arial: "Arial, Helvetica, sans-serif",
  calibri: "Calibri, Candara, Segoe, 'Segoe UI', Arial, sans-serif",
  georgia: "Georgia, 'Times New Roman', serif",
};

const ScholarTemplate = forwardRef<HTMLDivElement>((props, ref) => {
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

  const displayName = personalInfo.fullName || `${personalInfo.firstName || ""} ${personalInfo.lastName || ""}`.trim();

  // Helper to check if a section was already handled via customSections
  const hasCustomSection = (titleFragment: string) =>
    customSections.some((sec) => sec.sectionTitle.toLowerCase().includes(titleFragment.toLowerCase()));

  // Prepare contact line
  const contactParts: string[] = [];
  if (personalInfo.location) contactParts.push(personalInfo.location);
  if (personalInfo.phone) contactParts.push(`Phone: ${personalInfo.phone}`);
  if (personalInfo.email) contactParts.push(`Email: ${personalInfo.email}`);

  // Prepare social/academic links
  const links: { label: string; url: string }[] = [];
  if (personalInfo.linkedin) {
    links.push({
      label: "LinkedIn",
      url: personalInfo.linkedin.startsWith("http") ? personalInfo.linkedin : `https://${personalInfo.linkedin}`,
    });
  }
  if (personalInfo.googleScholar) {
    links.push({
      label: "Google Scholar",
      url: personalInfo.googleScholar.startsWith("http") ? personalInfo.googleScholar : `https://${personalInfo.googleScholar}`,
    });
  }
  if (personalInfo.researchGate) {
    links.push({
      label: "ResearchGate",
      url: personalInfo.researchGate.startsWith("http") ? personalInfo.researchGate : `https://${personalInfo.researchGate}`,
    });
  }
  if (personalInfo.orcid) {
    links.push({
      label: "ORCID",
      url: personalInfo.orcid.startsWith("http") ? personalInfo.orcid : `https://orcid.org/${personalInfo.orcid}`,
    });
  }
  if (personalInfo.portfolio) {
    links.push({
      label: "Portfolio",
      url: personalInfo.portfolio.startsWith("http") ? personalInfo.portfolio : `https://${personalInfo.portfolio}`,
    });
  }

  return (
    <div className={styles.resumePage} ref={ref} style={{ fontFamily: currentFont, zoom: fontScale }}>
      {/* Header */}
      <div className={styles.header}>
                <h1 className={styles.name}>{displayName}</h1>

                {contactParts.length > 0 && (
                  <p className={styles.contactLine}>
                    {contactParts.join(" | ")}
                  </p>
                )}

                {links.length > 0 && (
                  <p className={styles.linksLine}>
                    {links.map((link, idx) => (
                      <React.Fragment key={link.label}>
                        {idx > 0 && " | "}
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.scholarLink}
                        >
                          {link.label}
                        </a>
                      </React.Fragment>
                    ))}
                  </p>
                )}
              </div>

              {/* EXECUTIVE PROFILE / ABOUT ME */}
              {personalInfo.aboutMe && !hasCustomSection("profile") && !hasCustomSection("summary") && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>EXECUTIVE PROFILE</h2>
                  <p className={styles.plainSectionText} style={{ textAlign: "justify" }}>
                    {formatText(personalInfo.aboutMe)}
                  </p>
                </div>
              )}

              {/* RESEARCH INTERESTS & FOCUS AREAS */}
              {((resumeStrategy?.researchFocus && resumeStrategy.researchFocus.length > 0) || resumeStrategy?.careerGoals) &&
                !hasCustomSection("research interest") &&
                !hasCustomSection("research focus") && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>RESEARCH INTERESTS</h2>
                    {resumeStrategy.researchFocus && resumeStrategy.researchFocus.length > 0 && (
                      <p className={styles.plainSectionText}>
                        <strong>Primary Fields: </strong>
                        {formatText(resumeStrategy.researchFocus.join(" • "))}
                      </p>
                    )}
                    {resumeStrategy.careerGoals && (
                      <p className={styles.plainSectionText} style={{ marginTop: "2px" }}>
                        <strong>Research Trajectory: </strong>
                        {formatText(resumeStrategy.careerGoals)}
                      </p>
                    )}
                  </div>
                )}

              {/* EDUCATION */}
              {education && education.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>EDUCATION</h2>
                  {education.map((edu) => {
                    const degreeText = edu.degree
                      ? `${edu.degree}${edu.major ? ` in ${edu.major}` : ""}`
                      : edu.major || "";

                    return (
                      <div key={edu.id} className={styles.eduItem}>
                        <div className={styles.rowBetween}>
                          <span className={styles.degreeTitle}>{degreeText}</span>
                          {edu.date && <span className={styles.dateText}>{edu.date}</span>}
                        </div>
                        {(edu.institution || edu.location) && (
                          <div className={styles.rowBetween}>
                            <span className={styles.instText}>{edu.institution}</span>
                            {edu.location && <span className={styles.locText}>{edu.location}</span>}
                          </div>
                        )}
                        {edu.gpa && (
                          <p className={styles.eduDetail}>
                            <span className={styles.bold}>CGPA:</span> {edu.gpa}
                            {edu.ranking && ` (${edu.ranking})`}
                          </p>
                        )}
                        {edu.thesis && (
                          <p className={styles.eduDetail}>
                            {edu.thesis.toLowerCase().startsWith("thesis:") ||
                            edu.thesis.toLowerCase().startsWith("project:") ? (
                              <span>
                                <span className={styles.bold}>{edu.thesis.slice(0, edu.thesis.indexOf(":") + 1)}</span>
                                {edu.thesis.slice(edu.thesis.indexOf(":") + 1)}
                              </span>
                            ) : (
                              <span>
                                <span className={styles.bold}>Thesis:</span> {edu.thesis}
                              </span>
                            )}
                            {edu.advisor && ` (Advisor: ${edu.advisor})`}
                          </p>
                        )}
                        {edu.coursework && (
                          <p className={styles.eduDetail}>
                            <span className={styles.bold}>Relevant Coursework:</span> {edu.coursework}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* RESEARCH INTERESTS (If not already in customSections) */}
              {!hasCustomSection("research interest") &&
                resumeStrategy?.researchFocus &&
                resumeStrategy.researchFocus.length > 0 && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>RESEARCH INTERESTS</h2>
                    <p className={styles.plainSectionText}>
                      {resumeStrategy.researchFocus.join(", ")}
                    </p>
                  </div>
                )}

              {/* RESEARCH EXPERIENCE */}
              {researchExperience && researchExperience.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>RESEARCH EXPERIENCE</h2>
                  {researchExperience.map((rex) => (
                    <div key={rex.id} className={styles.eduItem}>
                      {(rex.institution || rex.role || rex.date || rex.location) && (
                        <>
                          <div className={styles.rowBetween}>
                            <span className={styles.degreeTitle}>
                              {rex.role || rex.institution}
                            </span>
                            {rex.date && <span className={styles.dateText}>{rex.date}</span>}
                          </div>
                          {(rex.institution || rex.location) && rex.role && (
                            <div className={styles.rowBetween}>
                              <span className={styles.instText}>
                                {rex.institution}
                                {rex.supervisor && ` (Supervisor: ${rex.supervisor})`}
                              </span>
                              {rex.location && <span className={styles.locText}>{rex.location}</span>}
                            </div>
                          )}
                        </>
                      )}
                      {rex.bullets && rex.bullets.length > 0 && (
                        <div className={styles.bulletList}>
                          {rex.bullets.map((bullet, idx) =>
                            bullet.trim() ? (
                              <div key={idx} className={styles.bulletRow}>
                                <span className={styles.bulletSymbol}>•</span>
                                <div className={styles.bulletBody}>{formatText(bullet)}</div>
                              </div>
                            ) : null
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Fallback Selected Publications if not in customSections */}
              {!hasCustomSection("research") &&
                !hasCustomSection("publication") &&
                selectedPublications &&
                selectedPublications.length > 0 && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>RESEARCH</h2>
                    <div className={styles.bulletList}>
                      {selectedPublications.map((pub) => (
                        <div key={pub.id} className={styles.bulletRow}>
                          <span className={styles.bulletSymbol}>•</span>
                          <div className={styles.bulletBody}>
                            {pub.authors && `${pub.authors}. `}
                            {pub.date && `(${pub.date}). `}
                            {pub.link ? (
                              <a href={pub.link} target="_blank" rel="noreferrer" className={styles.scholarLink}>
                                "{pub.title}"
                              </a>
                            ) : (
                              `"${pub.title}"`
                            )}
                            {pub.journal && `. ${pub.journal}`}
                            {pub.publisher && `, ${pub.publisher}`}
                            {pub.doi && (
                              <>
                                {" "}
                                {pub.doi.toLowerCase().startsWith("doi:") ? "" : "DOI: "}
                                <a
                                  href={
                                    pub.doi.startsWith("http")
                                      ? pub.doi
                                      : `https://doi.org/${pub.doi.replace(/^doi:\s*/i, "").trim()}`
                                  }
                                  target="_blank"
                                  rel="noreferrer"
                                  className={styles.scholarLink}
                                >
                                  {pub.doi.replace(/^doi:\s*/i, "").trim()}
                                </a>
                              </>
                            )}
                            {pub.quartile && ` [${pub.quartile}]`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* PROGRAMMING SKILLS (If not already in customSections) */}
              {!hasCustomSection("programming skill") && additional?.programmingSkills && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>PROGRAMMING SKILLS</h2>
                  <p className={styles.plainSectionText}>
                    {formatText(additional.programmingSkills)}
                  </p>
                </div>
              )}

              {/* DYNAMIC CUSTOM SECTIONS (Excluding References, which always render at the end) */}
              {customSections && customSections.filter((sec) => !sec.sectionTitle.toLowerCase().includes("reference")).length > 0 && (
                <>
                  {customSections
                    .filter((sec) => !sec.sectionTitle.toLowerCase().includes("reference"))
                    .map((sec) => {
                      const isPlainSection =
                        sec.sectionTitle.toLowerCase().includes("programming skill") ||
                        sec.sectionTitle.toLowerCase().includes("research interest");

                      return (
                        <div key={sec.id} className={styles.section}>
                          <h2 className={styles.sectionTitle}>{sec.sectionTitle}</h2>

                          {isPlainSection ? (
                          // Plain text formatting (No bullets)
                          <div>
                            {sec.items.map((item) => (
                              <p key={item.id} className={styles.plainSectionText}>
                                {formatText(item.title)}
                                {item.description && ` ${item.description}`}
                              </p>
                            ))}
                          </div>
                        ) : (
                          // Standard Academic Bullet List with Right-Aligned Dates & Locations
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
                                    <div style={{ marginTop: "1px" }}>
                                      {formatText(item.description)}
                                    </div>
                                  )}
                                  {item.bullets && item.bullets.length > 0 && (
                                    <ul className={styles.subBullets}>
                                      {item.bullets.map((b, idx) =>
                                        b.trim() ? <li key={idx}>{formatText(b)}</li> : null
                                      )}
                                    </ul>
                                  )}
                                </div>
                                {(item.date || item.location) && (
                                  <div className={styles.bulletDateCol}>
                                    {item.date && <div>{item.date}</div>}
                                    {item.location && (
                                      <div className={styles.bulletLocation}>{item.location}</div>
                                    )}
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

              {/* Fallback Professional Experience if present and not in customSections */}
              {!hasCustomSection("experience") && experience && experience.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>EXPERIENCE</h2>
                  {experience.map((exp) => (
                    <div key={exp.id} className={styles.eduItem}>
                      <div className={styles.rowBetween}>
                        <span className={styles.degreeTitle}>{exp.title}</span>
                        {exp.date && <span className={styles.dateText}>{exp.date}</span>}
                      </div>
                      <div className={styles.rowBetween}>
                        <span className={styles.instText}>{exp.company}</span>
                        {exp.location && <span className={styles.locText}>{exp.location}</span>}
                      </div>
                      {exp.bullets && (
                        <div className={styles.bulletList}>
                          {exp.bullets.map((b, idx) => (
                            <div key={idx} className={styles.bulletRow}>
                              <span className={styles.bulletSymbol}>•</span>
                              <div className={styles.bulletBody}>{formatText(b)}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Fallback Honors/Awards if not in customSections */}
              {!hasCustomSection("award") &&
                !hasCustomSection("honor") &&
                honorsAwardsScholarships &&
                honorsAwardsScholarships.length > 0 && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>AWARDS AND HONORS</h2>
                    <div className={styles.bulletList}>
                      {honorsAwardsScholarships.map((award) => (
                        <div key={award.id} className={styles.bulletRow}>
                          <span className={styles.bulletSymbol}>•</span>
                          <div className={styles.bulletBody}>
                            {formatText(award.title)}
                            {award.organization && ` – ${award.organization}`}
                            {award.description && ` (${award.description})`}
                          </div>
                          {award.date && <div className={styles.bulletDateCol}>{award.date}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Fallback Projects if not in customSections */}
              {!hasCustomSection("project") && selectedProjects && selectedProjects.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>RESEARCH & ACADEMIC PROJECTS</h2>
                  <div className={styles.bulletList}>
                    {selectedProjects.map((proj) => (
                      <div key={proj.id} className={styles.bulletRow}>
                        <span className={styles.bulletSymbol}>•</span>
                        <div className={styles.bulletBody}>
                          <span className={styles.degreeTitle}>
                            {formatText(proj.name)}
                            {proj.fundingOrGrant ? ` [${proj.fundingOrGrant}]` : ""}
                          </span>
                          {proj.supervisor && (
                            <div style={{ fontStyle: "italic", fontSize: "13px" }}>
                              Supervisor: {proj.supervisor}
                            </div>
                          )}
                          {proj.bullets && proj.bullets.length > 0 && (
                            <ul className={styles.subBullets}>
                              {proj.bullets.map((b, idx) => (
                                <li key={idx}>{formatText(b)}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                        {proj.date && <div className={styles.bulletDateCol}>{proj.date}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fallback Certifications & Training */}
              {!hasCustomSection("certification") &&
                !hasCustomSection("training") &&
                certificationsTraining &&
                certificationsTraining.length > 0 && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>CERTIFICATIONS & TRAINING</h2>
                    <div className={styles.bulletList}>
                      {certificationsTraining.map((cert) => (
                        <div key={cert.id} className={styles.bulletRow}>
                          <span className={styles.bulletSymbol}>•</span>
                          <div className={styles.bulletBody}>
                            {formatText(cert.title)}
                            {cert.organization && ` – ${cert.organization}`}
                            {cert.description && ` (${cert.description})`}
                          </div>
                          {cert.date && <div className={styles.bulletDateCol}>{cert.date}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Fallback Standardized Tests */}
              {!hasCustomSection("test") && standardizedTests && standardizedTests.length > 0 && (
                <div className={styles.section}>
                  <h2 className={styles.sectionTitle}>STANDARDIZED TESTS</h2>
                  <div className={styles.bulletList}>
                    {standardizedTests.map((t) => (
                      <div key={t.id} className={styles.bulletRow}>
                        <span className={styles.bulletSymbol}>•</span>
                        <div className={styles.bulletBody}>
                          <span className={styles.degreeTitle}>{t.testName}:</span> {t.score}
                          {t.breakdown && <> ({formatText(t.breakdown)})</>}
                        </div>
                        {t.date && <div className={styles.bulletDateCol}>{t.date}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fallback Activities */}
              {!hasCustomSection("activity") &&
                !hasCustomSection("leadership") &&
                activities &&
                activities.length > 0 && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>LEADERSHIP & SERVICE</h2>
                    <div className={styles.bulletList}>
                      {activities.map((act) => (
                        <div key={act.id} className={styles.bulletRow}>
                          <span className={styles.bulletSymbol}>•</span>
                          <div className={styles.bulletBody}>
                            <span className={styles.degreeTitle}>
                              {act.role ? `${act.role}, ` : ""}
                              {act.organization}
                            </span>
                            {act.bullets && act.bullets.length > 0 && (
                              <ul className={styles.subBullets}>
                                {act.bullets.map((b, idx) => (
                                  <li key={idx}>{formatText(b)}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                          {act.date && <div className={styles.bulletDateCol}>{act.date}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Fallback Skills & Languages */}
              {!hasCustomSection("skill") &&
                additional &&
                (additional.technicalSkills ||
                  additional.laboratorySkills ||
                  additional.languages ||
                  additional.professionalMemberships ||
                  additional.peerReviewActivities ||
                  additional.additionalAcademicStrength) && (
                  <div className={styles.section}>
                    <h2 className={styles.sectionTitle}>SKILLS & ACADEMIC STRENGTHS</h2>
                    {additional.technicalSkills && (
                      <p className={styles.plainSectionText}>
                        <strong>Technical Skills: </strong>
                        {formatText(additional.technicalSkills)}
                      </p>
                    )}
                    {additional.laboratorySkills && (
                      <p className={styles.plainSectionText}>
                        <strong>Laboratory & Instrumentation: </strong>
                        {formatText(additional.laboratorySkills)}
                      </p>
                    )}
                    {additional.languages && (
                      <p className={styles.plainSectionText}>
                        <strong>Languages: </strong>
                        {formatText(additional.languages)}
                      </p>
                    )}
                    {additional.professionalMemberships && (
                      <p className={styles.plainSectionText}>
                        <strong>Professional Memberships: </strong>
                        {formatText(additional.professionalMemberships)}
                      </p>
                    )}
                    {additional.peerReviewActivities && (
                      <p className={styles.plainSectionText}>
                        <strong>Peer Review Activities: </strong>
                        {formatText(additional.peerReviewActivities)}
                      </p>
                    )}
                    {additional.additionalAcademicStrength && (
                      <p className={styles.plainSectionText}>
                        <strong>Academic Strengths: </strong>
                        {formatText(additional.additionalAcademicStrength)}
                      </p>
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
                      <div>
                        {sec.items.map((item) => (
                          <div key={item.id} className={styles.refItem}>
                            <div className={styles.refName}>{formatText(item.title)}</div>
                            {item.subtitle && <div className={styles.refSubtitle}>{formatText(item.subtitle)}</div>}
                            {item.description && (
                              <div className={styles.refContact}>{formatText(item.description)}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
    </div>
  );
});

ScholarTemplate.displayName = "ScholarTemplate";

export default ScholarTemplate;

