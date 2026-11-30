"use client";

import React, { forwardRef, useRef } from "react";
import { useResume } from "../app/context/ResumeContext";
import { formatText } from "../lib/formatText";
import styles from "./EuropassClassicTemplate.module.css";
import { Phone, Mail, Link, MapPin } from "lucide-react";

const EuropassClassicTemplate = forwardRef<HTMLDivElement>((props, ref) => {
  const { data, updateData } = useResume();
  const {
    personalInfo,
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
    customSections,
    fontFamily = "arial",
    fontSize = 100,
  } = data;

  const fontFamilies: Record<string, string> = {
    times: "'Times New Roman', Times, Georgia, serif",
    arial: "Arial, Helvetica, sans-serif",
    calibri: "Calibri, Candara, Segoe, 'Segoe UI', Arial, sans-serif",
    georgia: "Georgia, 'Times New Roman', serif",
  };
  const currentFont = fontFamilies[fontFamily] || fontFamilies.arial;
  const fontScale = (fontSize || 100) / 100;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </div>
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateData("personalInfo", { ...personalInfo, profilePicture: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const displayName = personalInfo.fullName || `${personalInfo.firstName} ${personalInfo.lastName}`;
  const nonRefCustomSections = (customSections || []).filter(
    (sec) => !sec.sectionTitle.toLowerCase().includes("reference")
  );
  const refCustomSections = (customSections || []).filter(
    (sec) => sec.sectionTitle.toLowerCase().includes("reference") && sec.items?.length > 0
  );

  return (
    <div className={styles.resumePage} ref={ref} style={{ fontFamily: currentFont, zoom: fontScale }}>
      <div className={styles.pageDecorationTop} data-html2canvas-ignore="true"></div>
      <div className={styles.pageDecorationBottom} data-html2canvas-ignore="true"></div>

      {/* Header */}
      <div className={styles.headerSection}>
        <div
          className={`${styles.profilePicContainer} ${!personalInfo.profilePicture ? styles.noPhotoPrint : ""}`}
          data-html2canvas-ignore={!personalInfo.profilePicture ? "true" : undefined}
          onClick={() => fileInputRef.current?.click()}
        >
          {personalInfo.profilePicture ? (
            <img src={personalInfo.profilePicture} alt="Profile" className={styles.profilePic} />
          ) : (
            <div className={styles.placeholderPic}>Click to add photo</div>
          )}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleImageUpload}
          />
        </div>

        <div className={styles.headerRight}>
          <h1 className={styles.name}>{displayName}</h1>

          {personalInfo.personalId && (
            <div className={styles.contactRow}>
              <span className={styles.bold}>ID:</span>&nbsp;{personalInfo.personalId}
            </div>
          )}
          {personalInfo.nationality && (
            <div className={styles.contactRow}>
              <span className={styles.bold}>Nationality:</span>&nbsp;{personalInfo.nationality}
            </div>
          )}
          {personalInfo.dateOfBirth && (
            <div className={styles.contactRow}>
              <span className={styles.bold}>Date of birth:</span>&nbsp;{personalInfo.dateOfBirth}
            </div>
          )}
          {personalInfo.placeOfBirth && (
            <div className={styles.contactRow}>
              <span className={styles.bold}>Place of birth:</span>&nbsp;{personalInfo.placeOfBirth}
            </div>
          )}
          {personalInfo.phone && (
            <div className={styles.contactRow}>
              <Phone size={14} className={styles.icon} />
              <span className={styles.bold}>Phone number:</span>&nbsp;{personalInfo.phone}
            </div>
          )}
          {personalInfo.email && (
            <div className={styles.contactRow}>
              <Mail size={14} className={styles.icon} />
              <span className={styles.bold}>Email address:</span>&nbsp;
              <a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>
            </div>
          )}
          {personalInfo.portfolio && (
            <div className={styles.contactRow}>
              <Link size={14} className={styles.icon} />
              <span className={styles.bold}>Website:</span>&nbsp;
              <a
                href={personalInfo.portfolio.startsWith("http") ? personalInfo.portfolio : `https://${personalInfo.portfolio}`}
                target="_blank"
                rel="noreferrer"
              >
                {displayName || "Website"}
              </a>
            </div>
          )}
          {personalInfo.linkedin && (
            <div className={styles.contactRow}>
              <Link size={14} className={styles.icon} />
              <span className={styles.bold}>LinkedIn:</span>&nbsp;
              <a
                href={personalInfo.linkedin.startsWith("http") ? personalInfo.linkedin : `https://${personalInfo.linkedin}`}
                target="_blank"
                rel="noreferrer"
              >
                {displayName || "Profile"}
              </a>
            </div>
          )}
          {personalInfo.orcid && (
            <div className={styles.contactRow}>
              <Link size={14} className={styles.icon} />
              <span className={styles.bold}>ORCID:</span>&nbsp;
              <a
                href={personalInfo.orcid.startsWith("http") ? personalInfo.orcid : `https://orcid.org/${personalInfo.orcid}`}
                target="_blank"
                rel="noreferrer"
              >
                {personalInfo.orcid.replace(/^https?:\/\/(www\.)?orcid\.org\//, "")}
              </a>
            </div>
          )}
          {personalInfo.googleScholar && (
            <div className={styles.contactRow}>
              <Link size={14} className={styles.icon} />
              <span className={styles.bold}>Google Scholar:</span>&nbsp;
              <a
                href={personalInfo.googleScholar.startsWith("http") ? personalInfo.googleScholar : `https://${personalInfo.googleScholar}`}
                target="_blank"
                rel="noreferrer"
              >
                {displayName || "Profile"}
              </a>
            </div>
          )}
          {personalInfo.researchGate && (
            <div className={styles.contactRow}>
              <Link size={14} className={styles.icon} />
              <span className={styles.bold}>ResearchGate:</span>&nbsp;
              <a
                href={personalInfo.researchGate.startsWith("http") ? personalInfo.researchGate : `https://${personalInfo.researchGate}`}
                target="_blank"
                rel="noreferrer"
              >
                {displayName || "Profile"}
              </a>
            </div>
          )}
          {personalInfo.location && (
            <div className={`${styles.contactRow} ${styles.locationRow}`}>
              <MapPin size={14} className={styles.icon} />
              <span className={styles.bold}>Home:</span>&nbsp;{personalInfo.location}
            </div>
          )}
        </div>

        {/* Europass Logo */}
        <div className={styles.europassLogo}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 810 540"
            width="54"
            height="36"
            style={{ borderRadius: "2px", flexShrink: 0 }}
          >
            <defs>
              <path
                id="eu-classic-star"
                d="M0-1l.225.69h.726l-.588.428.225.69-.588-.428-.588.428.225-.69-.588-.428h.726z"
              />
            </defs>
            <rect width="810" height="540" fill="#003399" />
            <g fill="#FFCC00" transform="translate(405,270) scale(27)">
              <use href="#eu-classic-star" y="-6" />
              <use href="#eu-classic-star" y="6" />
              <use href="#eu-classic-star" x="-6" />
              <use href="#eu-classic-star" x="6" />
              <use href="#eu-classic-star" x="-5.196" y="-3" />
              <use href="#eu-classic-star" x="5.196" y="3" />
              <use href="#eu-classic-star" x="-5.196" y="3" />
              <use href="#eu-classic-star" x="5.196" y="-3" />
              <use href="#eu-classic-star" x="-3" y="-5.196" />
              <use href="#eu-classic-star" x="3" y="5.196" />
              <use href="#eu-classic-star" x="-3" y="5.196" />
              <use href="#eu-classic-star" x="3" y="-5.196" />
            </g>
          </svg>
          <span
            style={{
              color: "#4a2166",
              fontWeight: 700,
              fontSize: "21px",
              marginLeft: "6px",
              letterSpacing: "-0.5px",
              fontFamily: "Arial, sans-serif",
            }}
          >
            europass
          </span>
        </div>
      </div>

      {/* About Me */}
      {personalInfo.aboutMe && (
        <Section title="About Me">
          <p className={styles.aboutMe}>{formatText(personalInfo.aboutMe)}</p>
        </Section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <Section title="Education and Training">
          {education.map((edu) => (
            <div key={edu.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.itemTitle}>
                  {edu.degree} {edu.major ? `in ${edu.major}` : ""}
                </span>
                <span className={styles.itemDate}>[{edu.date}]</span>
              </div>
              <div className={styles.itemSubheader}>
                <span>
                  {edu.institution} {edu.location ? `– ${edu.location}` : ""}
                </span>
              </div>
              {(edu.gpa || edu.ranking) && (
                <div className={styles.infoRow}>
                  {edu.gpa && `Grade: ${edu.gpa}`} {edu.ranking && `(${edu.ranking})`}
                </div>
              )}
              {edu.thesis && (
                <div className={styles.infoRow}>
                  <span className={styles.bold}>Thesis:</span> {formatText(edu.thesis)}
                  {edu.advisor && ` (Advisor: ${edu.advisor})`}
                </div>
              )}
              {edu.coursework && (
                <div className={styles.infoRow}>
                  <span className={styles.bold}>Relevant Coursework:</span> {edu.coursework}
                </div>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Work Experience */}
      {experience && experience.length > 0 && (
        <Section title="Work Experience">
          {experience.map((exp) => (
            <div key={exp.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.itemTitle}>{exp.title}</span>
                <span className={styles.itemDate}>[{exp.date}]</span>
              </div>
              <div className={styles.itemSubheader}>
                <span>
                  {exp.company} {exp.location ? `– ${exp.location}` : ""}
                </span>
              </div>
              {exp.bullets && exp.bullets.length > 0 && (
                <ul className={styles.bullets}>
                  {exp.bullets.map((b, i) =>
                    b.trim() ? (
                      <li key={i} className={styles.bullet}>
                        {formatText(b)}
                      </li>
                    ) : null
                  )}
                </ul>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Research Experience */}
      {researchExperience && researchExperience.length > 0 && (
        <Section title="Research Experience">
          {researchExperience.map((rex) => (
            <div key={rex.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.itemTitle}>{rex.role}</span>
                <span className={styles.itemDate}>[{rex.date}]</span>
              </div>
              <div className={styles.itemSubheader}>
                <span>
                  {rex.institution} {rex.location ? `– ${rex.location}` : ""}
                </span>
              </div>
              {rex.supervisor && (
                <div className={styles.infoRow}>
                  <span className={styles.bold}>Supervisor:</span> {rex.supervisor}
                </div>
              )}
              {rex.bullets && rex.bullets.length > 0 && (
                <ul className={styles.bullets}>
                  {rex.bullets.map((b, i) =>
                    b.trim() ? (
                      <li key={i} className={styles.bullet}>
                        {formatText(b)}
                      </li>
                    ) : null
                  )}
                </ul>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Publications */}
      {selectedPublications && selectedPublications.length > 0 && (
        <Section title="Publications">
          {selectedPublications.map((pub, idx) => (
            <div key={pub.id} className={styles.pubItem}>
              [{idx + 1}] {pub.authors && `${pub.authors}. `}{" "}
              <span className={styles.bold}>{formatText(pub.title)}</span>.{" "}
              <span style={{ fontStyle: "italic" }}>{pub.journal}</span>
              {pub.publisher && `, ${pub.publisher}`}
              {pub.date && ` [${pub.date}]`}{" "}
              {pub.quartile && `[${pub.quartile}]`} {pub.status && `(${pub.status})`}
              {pub.doi && (
                <span>
                  {" "}
                  DOI:{" "}
                  <a
                    href={
                      pub.doi.startsWith("http")
                        ? pub.doi
                        : `https://doi.org/${pub.doi.replace(/^doi:\s*/i, "").trim()}`
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    {pub.doi.replace(/^doi:\s*/i, "").trim()}
                  </a>
                </span>
              )}
              {!pub.doi && pub.link && (
                <span>
                  {" "}
                  [
                  <a href={pub.link} target="_blank" rel="noreferrer">
                    Paper Link
                  </a>
                  ]
                </span>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Projects */}
      {selectedProjects && selectedProjects.length > 0 && (
        <Section title="Projects">
          {selectedProjects.map((proj) => (
            <div key={proj.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.itemTitle}>
                  {proj.name} {proj.fundingOrGrant && `[Funding: ${proj.fundingOrGrant}]`}
                </span>
                <span className={styles.itemDate}>[{proj.date}]</span>
              </div>
              {proj.supervisor && (
                <div className={styles.infoRow}>
                  <span className={styles.bold}>Supervisor:</span> {proj.supervisor}
                </div>
              )}
              {proj.bullets && proj.bullets.length > 0 && (
                <ul className={styles.bullets}>
                  {proj.bullets.map((b, i) =>
                    b.trim() ? (
                      <li key={i} className={styles.bullet}>
                        {formatText(b)}
                      </li>
                    ) : null
                  )}
                </ul>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Honors and Awards */}
      {honorsAwardsScholarships && honorsAwardsScholarships.length > 0 && (
        <Section title="Honours and Awards">
          {honorsAwardsScholarships.map((award) => (
            <div key={award.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.itemTitle}>{formatText(award.title)}</span>
                {award.date && <span className={styles.itemDate}>[{award.date}]</span>}
              </div>
              {award.organization && <div className={styles.itemSubheader}>{formatText(award.organization)}</div>}
              {award.description && <div className={styles.infoRow}>{formatText(award.description)}</div>}
            </div>
          ))}
        </Section>
      )}

      {/* Standardized Tests */}
      {standardizedTests && standardizedTests.length > 0 && (
        <Section title="Standardized Tests">
          {standardizedTests.map((t) => (
            <div key={t.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.itemTitle}>
                  {t.testName}: {t.score}
                </span>
                {t.date && <span className={styles.itemDate}>[{t.date}]</span>}
              </div>
              {t.breakdown && <div className={styles.infoRow}>{formatText(t.breakdown)}</div>}
            </div>
          ))}
        </Section>
      )}

      {/* Certifications & Training */}
      {certificationsTraining && certificationsTraining.length > 0 && (
        <Section title="Certifications and Training">
          {certificationsTraining.map((cert) => (
            <div key={cert.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.itemTitle}>{formatText(cert.title)}</span>
                {cert.date && <span className={styles.itemDate}>[{cert.date}]</span>}
              </div>
              {cert.organization && <div className={styles.itemSubheader}>{formatText(cert.organization)}</div>}
              {cert.description && <div className={styles.infoRow}>{formatText(cert.description)}</div>}
            </div>
          ))}
        </Section>
      )}

      {/* Management & Leadership */}
      {activities && activities.length > 0 && (
        <Section title="Management and Leadership Experience">
          {activities.map((act) => (
            <div key={act.id} className={styles.item}>
              <div className={styles.itemHeader}>
                <span className={styles.itemTitle}>{act.role}</span>
                <span className={styles.itemDate}>[{act.date}]</span>
              </div>
              <div className={styles.itemSubheader}>
                <span>
                  {act.organization} {act.location ? `– ${act.location}` : ""}
                </span>
              </div>
              {act.bullets && act.bullets.length > 0 && (
                <ul className={styles.bullets}>
                  {act.bullets.map((b, i) =>
                    b.trim() ? (
                      <li key={i} className={styles.bullet}>
                        {formatText(b)}
                      </li>
                    ) : null
                  )}
                </ul>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Skills */}
      {additional &&
        (additional.technicalSkills ||
          additional.programmingSkills ||
          additional.laboratorySkills ||
          additional.languages ||
          additional.professionalMemberships ||
          additional.peerReviewActivities ||
          additional.additionalAcademicStrength) && (
          <Section title="Skills & Competencies">
            {additional.technicalSkills && (
              <div className={styles.infoRow}>
                <span className={styles.itemTitle}>Technical Skills:</span> {formatText(additional.technicalSkills)}
              </div>
            )}
            {additional.programmingSkills && (
              <div className={styles.infoRow}>
                <span className={styles.itemTitle}>Programming:</span> {formatText(additional.programmingSkills)}
              </div>
            )}
            {additional.laboratorySkills && (
              <div className={styles.infoRow}>
                <span className={styles.itemTitle}>Laboratory:</span> {formatText(additional.laboratorySkills)}
              </div>
            )}
            {additional.languages && (
              <div className={styles.infoRow}>
                <span className={styles.itemTitle}>Languages:</span> {formatText(additional.languages)}
              </div>
            )}
            {additional.professionalMemberships && (
              <div className={styles.infoRow}>
                <span className={styles.itemTitle}>Memberships:</span> {formatText(additional.professionalMemberships)}
              </div>
            )}
            {additional.peerReviewActivities && (
              <div className={styles.infoRow}>
                <span className={styles.itemTitle}>Peer Review:</span> {formatText(additional.peerReviewActivities)}
              </div>
            )}
            {additional.additionalAcademicStrength && (
              <div className={styles.infoRow}>
                <span className={styles.itemTitle}>Academic Strength:</span>{" "}
                {formatText(additional.additionalAcademicStrength)}
              </div>
            )}
          </Section>
        )}

      {/* Non-Reference Custom Sections */}
      {nonRefCustomSections.map((sec) => (
        <Section key={sec.id} title={sec.sectionTitle}>
          {sec.items?.map((item) => (
            <div key={item.id} className={styles.item}>
              {item.title && <div className={styles.itemTitle}>{formatText(item.title)}</div>}
              {(item.subtitle || item.date) && (
                <div className={styles.itemSubheader}>
                  {item.subtitle && <span>{formatText(item.subtitle)}</span>}
                  {item.date && <span className={styles.itemDate}>[{item.date}]</span>}
                </div>
              )}
              {item.description && <div className={styles.infoRow}>{formatText(item.description)}</div>}
              {item.bullets && item.bullets.length > 0 && (
                <ul className={styles.bullets}>
                  {item.bullets.map((b, i) =>
                    b.trim() ? (
                      <li key={i} className={styles.bullet}>
                        {formatText(b)}
                      </li>
                    ) : null
                  )}
                </ul>
              )}
            </div>
          ))}
        </Section>
      ))}

      {/* References at the very end */}
      {refCustomSections.map((sec) => (
        <Section key={sec.id} title={sec.sectionTitle}>
          {sec.items.map((item) => (
            <div key={item.id} className={styles.item}>
              {item.title && <div className={styles.itemTitle}>{formatText(item.title)}</div>}
              {item.subtitle && <div className={styles.itemSubheader}>{formatText(item.subtitle)}</div>}
              {item.description && <div className={styles.infoRow}>{formatText(item.description)}</div>}
            </div>
          ))}
        </Section>
      ))}
    </div>
  );
});

EuropassClassicTemplate.displayName = "EuropassClassicTemplate";

export default EuropassClassicTemplate;
