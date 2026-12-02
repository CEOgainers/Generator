"use client";

import React, { forwardRef } from "react";
import { useResume } from "../app/context/ResumeContext";
import { formatText } from "../lib/formatText";
import styles from "./UcfScreeningTemplate.module.css";

const fontFamilies: Record<string, string> = {
  times: "'Times New Roman', Times, Georgia, serif",
  arial: "Arial, Helvetica, sans-serif",
  calibri: "Calibri, Candara, Segoe, 'Segoe UI', Arial, sans-serif",
  georgia: "Georgia, 'Times New Roman', serif",
};

const UcfScreeningTemplate = forwardRef<HTMLDivElement>((props, ref) => {
  const { data } = useResume();
  const {
    personalInfo,
    education = [],
    researchExperience = [],
    experience = [],
    selectedPublications = [],
    selectedProjects = [],
    honorsAwardsScholarships = [],
    activities = [],
    customSections = [],
    fontFamily = "times",
    fontSize = 100,
  } = data;

  const currentFont = fontFamilies[fontFamily] || fontFamilies.times;
  const fontScale = (fontSize || 100) / 100;
  const displayName = (
    personalInfo.fullName || `${personalInfo.firstName || ""} ${personalInfo.lastName || ""}`
  ).trim();

  // Categorize positions for UCF Screening compliance:
  // 1. Employment (Compensated positions)
  const compensatedPositions = [
    ...experience.map((e) => ({
      id: e.id,
      title: e.title,
      org: e.company,
      location: e.location,
      date: e.date,
      details: e.bullets,
    })),
    ...researchExperience
      .filter((r) => !r.role.toLowerCase().includes("unpaid") && !r.role.toLowerCase().includes("volunteer"))
      .map((r) => ({
        id: r.id,
        title: r.role,
        org: r.institution,
        location: r.location,
        date: r.date,
        details: r.bullets,
      })),
  ];

  // 2. Uncompensated Positions (Unpaid internships, volunteer roles)
  const uncompensatedFromResearch = researchExperience
    .filter((r) => r.role.toLowerCase().includes("unpaid") || r.role.toLowerCase().includes("volunteer"))
    .map((r) => ({
      id: r.id,
      title: `${r.role} (UNPAID)`,
      org: r.institution,
      location: r.location,
      date: r.date,
      details: r.bullets,
    }));

  const uncompensatedFromActivities = activities
    .filter(
      (a) =>
        a.role.toLowerCase().includes("volunteer") ||
        a.role.toLowerCase().includes("unpaid") ||
        a.role.toLowerCase().includes("intern")
    )
    .map((a) => ({
      id: a.id,
      title: `${a.role}${a.role.toLowerCase().includes("unpaid") ? "" : " (UNPAID)"}`,
      org: a.organization,
      location: a.location,
      date: a.date,
      details: a.bullets,
    }));

  const uncompensatedPositions = [...uncompensatedFromResearch, ...uncompensatedFromActivities];

  // 3. Funding (Grants, Fellowships, Funded Projects)
  const fundingItems = [
    ...honorsAwardsScholarships
      .filter(
        (aw) =>
          aw.title.toLowerCase().includes("fellowship") ||
          aw.title.toLowerCase().includes("grant") ||
          aw.title.toLowerCase().includes("scholarship") ||
          aw.title.toLowerCase().includes("fund")
      )
      .map((aw) => ({
        id: aw.id,
        title: aw.title,
        date: aw.date,
        funder: aw.organization || "N/A",
        role: "Fellow / Researcher",
        description: aw.description || "Graduate research funding.",
      })),
    ...selectedProjects
      .filter((p) => Boolean(p.fundingOrGrant))
      .map((p) => ({
        id: p.id,
        title: p.name,
        date: p.date,
        funder: p.fundingOrGrant || "",
        role: "Researcher",
        description: (p.bullets || []).join(" "),
      })),
  ];

  // 4. Non-University Professional Activities
  const nonUnivActivities = [
    ...activities
      .filter(
        (a) =>
          !a.role.toLowerCase().includes("volunteer") &&
          !a.role.toLowerCase().includes("unpaid") &&
          !a.role.toLowerCase().includes("intern")
      )
      .map((a) => ({
        id: a.id,
        title: `${a.role}, ${a.organization}${a.location ? ` (${a.location})` : ""}`,
        date: a.date,
        description: (a.bullets || []).join(" "),
      })),
    ...customSections
      .filter(
        (s) =>
          s.sectionTitle.toLowerCase().includes("non-university") ||
          s.sectionTitle.toLowerCase().includes("professional activit")
      )
      .flatMap((s) =>
        (s.items || []).map((it) => ({
          id: it.id,
          title: it.title,
          date: it.date,
          description: it.description || it.subtitle || "",
        }))
      ),
  ];

  // Thesis entries to include in Publications if any (per UCF rules: "including thesis or other pre-graduate publications")
  const thesisPubs = education
    .filter((e) => Boolean(e.thesis))
    .map((e) => ({
      id: `thesis_${e.id}`,
      title: `Thesis: ${e.thesis}`,
      venue: `${e.degree}, ${e.institution}`,
      date: e.date,
      url: "",
      role: "Credited as author.",
    }));

  const profileUrls: Array<{ label: string; url: string }> = [];
  if (personalInfo.googleScholar) {
    profileUrls.push({
      label: "Google Scholar",
      url: personalInfo.googleScholar.startsWith("http")
        ? personalInfo.googleScholar
        : `https://${personalInfo.googleScholar}`,
    });
  }
  if (personalInfo.researchGate) {
    profileUrls.push({
      label: "ResearchGate",
      url: personalInfo.researchGate.startsWith("http")
        ? personalInfo.researchGate
        : `https://${personalInfo.researchGate}`,
    });
  }

  return (
    <div className={styles.resumePage} ref={ref} style={{ fontFamily: currentFont, zoom: fontScale }}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.name}>{displayName || "[INSERT NAME]"}</h1>
        <div className={styles.address}>{personalInfo.location || "[Insert your current address]"}</div>
        {(personalInfo.email || personalInfo.phone || profileUrls.length > 0) && (
          <div className={styles.linksLine}>
            {personalInfo.email && (
              <>
                Email:{" "}
                <a href={`mailto:${personalInfo.email}`} className={styles.linkItem}>
                  {personalInfo.email}
                </a>
              </>
            )}
            {personalInfo.phone && (
              <>
                {personalInfo.email && " | "}Phone: {personalInfo.phone}
              </>
            )}
            {profileUrls.map((p) => (
              <React.Fragment key={p.label}>
                {" | "}
                {p.label}:{" "}
                <a href={p.url} target="_blank" rel="noreferrer" className={styles.linkItem}>
                  {p.url}
                </a>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* 1. EDUCATION */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>EDUCATION</h2>
        {education.length === 0 ? (
          <div className={styles.naText}>N/A</div>
        ) : (
          education.map((edu) => (
            <div key={edu.id} className={styles.entryBlock}>
              <div className={styles.rowBetween}>
                <span className={styles.boldTitle}>
                  {edu.institution} — {edu.degree}
                  {edu.major && !edu.degree.toLowerCase().includes(edu.major.toLowerCase()) ? ` (${edu.major})` : ""}
                </span>
                <span className={styles.dateText}>{edu.date}</span>
              </div>
              <div className={styles.indented}>
                {edu.location && <div>Location: {edu.location}</div>}
                {edu.gpa && <div>CGPA/GPA: {edu.gpa}</div>}
                {personalInfo.email && <div>Email: {personalInfo.email}</div>}
                {personalInfo.phone && <div>Phone: {personalInfo.phone}</div>}
              </div>
            </div>
          ))
        )}
      </div>

      {/* 2. EMPLOYMENT */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>EMPLOYMENT</h2>
        {compensatedPositions.length === 0 ? (
          <div className={styles.naText}>N/A</div>
        ) : (
          compensatedPositions.map((emp) => (
            <div key={emp.id} className={styles.entryBlock}>
              <div className={styles.rowBetween}>
                <span className={styles.boldTitle}>{emp.title}</span>
                <span className={styles.dateText}>{emp.date}</span>
              </div>
              <div>{emp.org}</div>
              <div className={styles.indented}>
                {emp.location && <div>Location: {emp.location}</div>}
                {emp.details && emp.details.length > 0 && (
                  <div>{formatText(emp.details.filter((d) => d.trim()).join(" "))}</div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* 3. UNCOMPENSATED POSITIONS */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>UNCOMPENSATED POSITIONS</h2>
        {uncompensatedPositions.length === 0 ? (
          <div className={styles.naText}>N/A</div>
        ) : (
          uncompensatedPositions.map((pos) => (
            <div key={pos.id} className={styles.entryBlock}>
              <div className={styles.rowBetween}>
                <span className={styles.boldTitle}>{pos.title}</span>
                <span className={styles.dateText}>{pos.date}</span>
              </div>
              <div>{pos.org}</div>
              <div className={styles.indented}>
                {pos.location && <div>Location: {pos.location}</div>}
                {pos.details && pos.details.length > 0 && (
                  <div>{formatText(pos.details.filter((d) => d.trim()).join(" "))}</div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* 4. PUBLICATIONS */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>PUBLICATIONS</h2>
        {selectedPublications.length === 0 && thesisPubs.length === 0 ? (
          <div className={styles.naText}>N/A</div>
        ) : (
          <>
            {selectedPublications.map((pub) => {
              const pubUrl = pub.doi
                ? pub.doi.startsWith("http")
                  ? pub.doi
                  : `https://doi.org/${pub.doi.replace(/^doi:\s*/i, "").trim()}`
                : pub.link || (profileUrls[0]?.url ?? "");
              return (
                <div key={pub.id} className={styles.entryBlock}>
                  <div className={styles.rowBetween}>
                    <span className={styles.boldTitle}>
                      {formatText(pub.title)}, <span style={{ fontWeight: "normal" }}>{pub.journal}</span>
                    </span>
                    <span className={styles.dateText}>{pub.date}</span>
                  </div>
                  <div className={styles.indented}>
                    {pubUrl && (
                      <div>
                        <a href={pubUrl} target="_blank" rel="noreferrer" className={styles.linkItem}>
                          {pubUrl}
                        </a>
                      </div>
                    )}
                    <div>
                      Credited as author.{pub.authors ? ` (${formatText(pub.authors)})` : ""}
                      {pub.status ? ` [${pub.status}]` : ""}
                    </div>
                  </div>
                </div>
              );
            })}
            {thesisPubs.map((th) => (
              <div key={th.id} className={styles.entryBlock}>
                <div className={styles.rowBetween}>
                  <span className={styles.boldTitle}>
                    {formatText(th.title)}, <span style={{ fontWeight: "normal" }}>{th.venue}</span>
                  </span>
                  <span className={styles.dateText}>{th.date}</span>
                </div>
                <div className={styles.indented}>
                  <div>{th.role}</div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* 5. FUNDING */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>FUNDING</h2>
        {fundingItems.length === 0 ? (
          <div className={styles.naText}>N/A</div>
        ) : (
          fundingItems.map((f) => (
            <div key={f.id} className={styles.entryBlock}>
              <div className={styles.rowBetween}>
                <span className={styles.boldTitle}>{formatText(f.title)}</span>
                <span className={styles.dateText}>{f.date}</span>
              </div>
              <div className={styles.indented}>
                <div>Funded by {formatText(f.funder)}</div>
                <div>Role on the project: {f.role}</div>
                <div>Brief description of the research: {formatText(f.description)}</div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 6. NON-UNIVERSITY PROFESSIONAL ACTIVITIES */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>NON-UNIVERSITY PROFESSIONAL ACTIVITIES</h2>
        {nonUnivActivities.length === 0 ? (
          <div className={styles.naText}>N/A</div>
        ) : (
          nonUnivActivities.map((act) => (
            <div key={act.id} className={styles.entryBlock}>
              <div className={styles.rowBetween}>
                <span className={styles.boldTitle}>{formatText(act.title)}</span>
                <span className={styles.dateText}>{act.date}</span>
              </div>
              <div className={styles.indented}>
                <div>
                  {act.description
                    ? formatText(act.description)
                    : "Nature, extent, and financial relationship: Non-compensated professional/academic activity."}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
});

UcfScreeningTemplate.displayName = "UcfScreeningTemplate";

export default UcfScreeningTemplate;
