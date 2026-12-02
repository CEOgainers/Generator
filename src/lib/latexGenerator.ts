import { saveAs } from "file-saver";
import { ResumeData } from "../app/context/ResumeContext";

/**
 * Escapes special LaTeX characters while converting markdown (**bold**, *italic*, [text](url))
 * and typographic dashes into valid pdflatex markup.
 */
function formatLatexText(input: string | undefined | null): string {
  if (!input) return "";
  let text = String(input);

  // Extract markdown links [label](url) and raw URLs temporarily using placeholders
  const placeholders: string[] = [];
  const pushPlaceholder = (latex: string) => {
    const idx = placeholders.length;
    placeholders.push(latex);
    return `@@LATEXPH${idx}@@`;
  };

  // Markdown links [text](https://...)
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => {
    return pushPlaceholder(`\\href{${url}}{${escapeRawLatex(label)}}`);
  });

  // Raw URLs
  text = text.replace(/https?:\/\/[^\s()[\]<>"'`]+/g, (url) => {
    let cleanUrl = url;
    let trailing = "";
    const punct = cleanUrl.match(/[.,;:)]+$/);
    if (punct) {
      trailing = punct[0];
      cleanUrl = cleanUrl.slice(0, -trailing.length);
    }
    const shortDisplay = cleanUrl.replace(/^https?:\/\/(www\.)?/, "");
    return pushPlaceholder(`\\href{${cleanUrl}}{${escapeRawLatex(shortDisplay)}}${escapeRawLatex(trailing)}`);
  });

  // Markdown bold/italic
  text = text.replace(/\*\*\*([\s\S]+?)\*\*\*/g, (_, inner) =>
    pushPlaceholder(`\\textbf{\\textit{${escapeRawLatex(inner)}}}`)
  );
  text = text.replace(/\*\*([\s\S]+?)\*\*/g, (_, inner) =>
    pushPlaceholder(`\\textbf{${escapeRawLatex(inner)}}`)
  );
  text = text.replace(/\*([\s\S]+?)\*/g, (_, inner) =>
    pushPlaceholder(`\\textit{${escapeRawLatex(inner)}}`)
  );

  // Escape remaining plain text
  text = escapeRawLatex(text);

  // Restore placeholders
  placeholders.forEach((latex, idx) => {
    text = text.replace(`@@LATEXPH${idx}@@`, latex);
  });

  return text;
}

function escapeRawLatex(str: string): string {
  return str
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/&/g, "\\&")
    .replace(/%/g, "\\%")
    .replace(/\$/g, "\\$")
    .replace(/#/g, "\\#")
    .replace(/_/g, "\\_")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/~/g, "$\\sim$")
    .replace(/\^/g, "\\textasciicircum{}")
    .replace(/—/g, "---")
    .replace(/–/g, "--")
    .replace(/“/g, "``")
    .replace(/”/g, "''")
    .replace(/‘/g, "`")
    .replace(/’/g, "'");
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  return trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
}

export function generateLatexSource(data: ResumeData): string {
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
  } = data;

  const displayName = (
    personalInfo.fullName ||
    `${personalInfo.firstName || ""} ${personalInfo.lastName || ""}`
  ).trim() || "Curriculum Vitae";

  const resumeSubtitle = resumeStrategy?.resumeType || "Academic Scholarship Resume";

  // Contact line 1: Location | Phone | Email
  const line1Parts: string[] = [];
  if (personalInfo.location) line1Parts.push(escapeRawLatex(personalInfo.location));
  if (personalInfo.phone) line1Parts.push(escapeRawLatex(personalInfo.phone));
  if (personalInfo.email) {
    line1Parts.push(`\\href{mailto:${personalInfo.email}}{${escapeRawLatex(personalInfo.email)}}`);
  }

  // Contact line 2: LinkedIn | Google Scholar | ResearchGate | ORCID | Portfolio
  const line2Parts: string[] = [];
  if (personalInfo.linkedin) {
    const url = normalizeUrl(personalInfo.linkedin);
    const label = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    line2Parts.push(`\\href{${url}}{${escapeRawLatex(label)}}`);
  }
  if (personalInfo.googleScholar) {
    const url = normalizeUrl(personalInfo.googleScholar);
    line2Parts.push(`\\href{${url}}{Google Scholar}`);
  }
  if (personalInfo.researchGate) {
    const url = normalizeUrl(personalInfo.researchGate);
    line2Parts.push(`\\href{${url}}{ResearchGate}`);
  }
  if (personalInfo.orcid) {
    const cleanOrcid = personalInfo.orcid.replace(/^https?:\/\/(www\.)?orcid\.org\//, "").trim();
    line2Parts.push(`\\href{https://orcid.org/${cleanOrcid}}{ORCID: ${escapeRawLatex(cleanOrcid)}}`);
  }
  if (personalInfo.portfolio) {
    const url = normalizeUrl(personalInfo.portfolio);
    const label = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    line2Parts.push(`\\href{${url}}{${escapeRawLatex(label)}}`);
  }

  const lines: string[] = [];

  lines.push(`\\documentclass[10pt,a4paper]{article}

\\usepackage[a4paper,top=15mm,bottom=16mm,left=16mm,right=16mm]{geometry}
\\usepackage{lmodern}
\\usepackage{microtype}
\\usepackage{xcolor}
\\usepackage{tabularx}
\\usepackage{fancyhdr}
\\usepackage{hyperref}

\\definecolor{primary}{RGB}{22,58,95}
\\definecolor{muted}{RGB}{85,95,105}
\\definecolor{rulecol}{RGB}{200,210,222}

\\hypersetup{
  colorlinks=true,
  urlcolor=primary,
  linkcolor=primary,
  pdfauthor={${escapeRawLatex(displayName)}},
  pdftitle={${escapeRawLatex(displayName)} - ${escapeRawLatex(resumeSubtitle)}}
}

\\pagestyle{fancy}
\\fancyhf{}
\\renewcommand{\\headrulewidth}{0pt}
\\fancyfoot[L]{\\footnotesize\\color{muted} ${escapeRawLatex(displayName)} --- ${escapeRawLatex(resumeSubtitle)}}
\\fancyfoot[R]{\\footnotesize\\color{muted} Page \\thepage}
\\fancypagestyle{firstpage}{%
  \\fancyhf{}
  \\renewcommand{\\headrulewidth}{0pt}
}
\\thispagestyle{firstpage}

\\setlength{\\parindent}{0pt}
\\setlength{\\parskip}{3pt plus 1pt minus 1pt}

% Custom section header
\\newcommand{\\cvsection}[1]{%
  \\vspace{8pt}
  {\\large\\bfseries\\sffamily\\color{primary}\\MakeUppercase{#1}}\\par
  \\vspace{2pt}
  {\\color{primary}\\hrule height 1pt}
  \\vspace{5pt}
}

% Compact bullet environment
\\newenvironment{cvlist}{%
  \\begin{itemize}
    \\setlength{\\itemsep}{1.5pt}
    \\setlength{\\parskip}{0pt}
    \\setlength{\\parsep}{0pt}
    \\setlength{\\topsep}{2pt}
    \\setlength{\\leftmargin}{14pt}
}{%
  \\end{itemize}
}

% Entry header: Left bold title, Right date; Second line italic subtitle, Right location
\\newcommand{\\cventry}[4]{%
  \\noindent\\begin{tabularx}{\\linewidth}{@{}X r@{}}
    \\textbf{#1} & \\small\\color{muted}#2 \\\\
    \\textit{#3} & \\small\\color{muted}#4
  \\end{tabularx}\\par\\vspace{1pt}
}

\\begin{document}

% ==================== HEADER ====================
\\begin{center}
  {\\LARGE\\bfseries\\sffamily\\color{primary} ${escapeRawLatex(displayName.toUpperCase())}}\\\\[4pt]
  \\small
  ${line1Parts.join(" \\;\\textbar{}\\; ")}${line2Parts.length > 0 ? " \\\\[2pt]\n  " + line2Parts.join(" \\;\\textbar{}\\; ") : ""}
\\end{center}
\\vspace{2pt}
{\\color{rulecol}\\hrule height 0.75pt}
\\vspace{4pt}`);

  // RESEARCH PROFILE / ABOUT ME
  if (personalInfo.aboutMe) {
    lines.push(`
% ==================== RESEARCH PROFILE ====================
\\cvsection{Research Profile}
${formatLatexText(personalInfo.aboutMe)}`);
  }

  // RESEARCH INTERESTS (if no aboutMe or explicitly present)
  if (resumeStrategy?.researchFocus && resumeStrategy.researchFocus.length > 0 && !personalInfo.aboutMe) {
    lines.push(`
% ==================== RESEARCH INTERESTS ====================
\\cvsection{Research Interests}
${escapeRawLatex(resumeStrategy.researchFocus.join(", "))}`);
  }

  // EDUCATION
  if (education.length > 0) {
    lines.push(`
% ==================== EDUCATION ====================
\\cvsection{Education}`);
    education.forEach((edu) => {
      const degreeLine = `${edu.degree}${edu.major && !edu.degree.toLowerCase().includes(edu.major.toLowerCase()) ? ` in ${edu.major}` : ""}`;
      lines.push(
        `\\cventry{${formatLatexText(edu.institution)}}{${escapeRawLatex(edu.date || "")}}{${formatLatexText(degreeLine)}}{${escapeRawLatex(edu.location || "")}}`
      );
      const eduBullets: string[] = [];
      if (edu.gpa || edu.ranking || edu.coursework) {
        const parts: string[] = [];
        if (edu.gpa) parts.push(`\\textbf{CGPA:} ${escapeRawLatex(edu.gpa)}`);
        if (edu.ranking) parts.push(`(\\textbf{Ranking:} ${escapeRawLatex(edu.ranking)})`);
        if (edu.coursework) parts.push(`\\textbf{Relevant Coursework:} ${formatLatexText(edu.coursework)}`);
        eduBullets.push(`  \\item ${parts.join(" \\quad \\textbar{}\\; ")}`);
      }
      if (edu.thesis) {
        eduBullets.push(
          `  \\item \\textbf{Thesis:} \\textit{${formatLatexText(edu.thesis)}}${edu.advisor ? ` (Advisor: ${formatLatexText(edu.advisor)})` : ""}`
        );
      }
      if (eduBullets.length > 0) {
        lines.push(`\\begin{cvlist}\n${eduBullets.join("\n")}\n\\end{cvlist}`);
      }
    });
  }

  // RESEARCH EXPERIENCE
  if (researchExperience.length > 0) {
    lines.push(`
% ==================== RESEARCH EXPERIENCE ====================
\\cvsection{Research Experience}`);
    researchExperience.forEach((rex, idx) => {
      if (idx > 0) lines.push(`\\vspace{3pt}`);
      const roleLine = `${rex.role}${rex.supervisor ? ` (Supervisor: ${rex.supervisor})` : ""}`;
      lines.push(
        `\\cventry{${formatLatexText(rex.institution)}}{${escapeRawLatex(rex.date || "")}}{${formatLatexText(roleLine)}}{${escapeRawLatex(rex.location || "")}}`
      );
      const validBullets = (rex.bullets || []).filter((b) => b.trim());
      if (validBullets.length > 0) {
        lines.push(`\\begin{cvlist}`);
        validBullets.forEach((b) => lines.push(`  \\item ${formatLatexText(b)}`));
        lines.push(`\\end{cvlist}`);
      }
    });
  }

  // SELECTED PUBLICATIONS
  if (selectedPublications.length > 0) {
    lines.push(`
% ==================== SELECTED PUBLICATIONS ====================
\\cvsection{Selected Publications}
\\begin{enumerate}
  \\setlength{\\itemsep}{3pt}
  \\setlength{\\parskip}{0pt}
  \\setlength{\\topsep}{2pt}`);
    selectedPublications.forEach((pub) => {
      const meta: string[] = [];
      if (pub.publisher) meta.push(escapeRawLatex(pub.publisher));
      if (pub.quartile) meta.push(escapeRawLatex(pub.quartile));
      if (pub.status && pub.status.toLowerCase() !== "published") meta.push(escapeRawLatex(pub.status));

      const metaStr = meta.length > 0 ? ` (${meta.join(", ")})` : "";
      let doiPart = "";
      if (pub.doi) {
        const cleanDoi = pub.doi.replace(/^doi:\s*/i, "").trim();
        const doiUrl = cleanDoi.startsWith("http") ? cleanDoi : `https://doi.org/${cleanDoi}`;
        doiPart = ` \\href{${doiUrl}}{doi:${escapeRawLatex(cleanDoi)}}`;
      } else if (pub.link) {
        const cleanUrl = normalizeUrl(pub.link);
        doiPart = ` \\href{${cleanUrl}}{[Paper Link]}`;
      }

      lines.push(
        `\n  \\item ${pub.authors ? `${formatLatexText(pub.authors)}. ` : ""}\`\`${formatLatexText(pub.title)}.'' \\textit{${formatLatexText(pub.journal)}}${metaStr}${pub.date ? `, ${escapeRawLatex(pub.date)}` : ""}.${doiPart}`
      );
    });
    lines.push(`\\end{enumerate}`);
  }

  // PROFESSIONAL / INDUSTRY EXPERIENCE
  if (experience.length > 0) {
    lines.push(`
% ==================== PROFESSIONAL EXPERIENCE ====================
\\cvsection{Professional \\& Teaching Experience}`);
    experience.forEach((exp, idx) => {
      if (idx > 0) lines.push(`\\vspace{3pt}`);
      lines.push(
        `\\cventry{${formatLatexText(exp.company)}}{${escapeRawLatex(exp.date || "")}}{${formatLatexText(exp.title)}}{${escapeRawLatex(exp.location || "")}}`
      );
      const validBullets = (exp.bullets || []).filter((b) => b.trim());
      if (validBullets.length > 0) {
        lines.push(`\\begin{cvlist}`);
        validBullets.forEach((b) => lines.push(`  \\item ${formatLatexText(b)}`));
        lines.push(`\\end{cvlist}`);
      }
    });
  }

  // SELECTED PROJECTS
  if (selectedProjects.length > 0) {
    lines.push(`
% ==================== SELECTED PROJECTS ====================
\\cvsection{Selected Projects}`);
    selectedProjects.forEach((proj, idx) => {
      if (idx > 0) lines.push(`\\vspace{3pt}`);
      lines.push(
        `\\cventry{${formatLatexText(proj.name)}}{${escapeRawLatex(proj.date || "")}}{${formatLatexText(proj.fundingOrGrant || "")}}{${formatLatexText(proj.supervisor ? `Supervisor: ${proj.supervisor}` : "")}}`
      );
      const validBullets = (proj.bullets || []).filter((b) => b.trim());
      if (validBullets.length > 0) {
        lines.push(`\\begin{cvlist}`);
        validBullets.forEach((b) => lines.push(`  \\item ${formatLatexText(b)}`));
        lines.push(`\\end{cvlist}`);
      }
    });
  }

  // HONORS, TRAINING & STANDARDIZED TESTS
  if (
    honorsAwardsScholarships.length > 0 ||
    certificationsTraining.length > 0 ||
    standardizedTests.length > 0
  ) {
    lines.push(`
% ==================== HONORS, TRAINING & TESTS ====================
\\cvsection{Honors, Training \\& Standardized Tests}
\\begin{cvlist}`);
    honorsAwardsScholarships.forEach((aw) => {
      lines.push(
        `  \\item \\textbf{${formatLatexText(aw.title)}}${aw.organization ? `, ${formatLatexText(aw.organization)}` : ""}${aw.date ? ` (${escapeRawLatex(aw.date)})` : ""}${aw.description ? ` --- ${formatLatexText(aw.description)}` : ""}`
      );
    });
    certificationsTraining.forEach((cert) => {
      lines.push(
        `  \\item \\textbf{${formatLatexText(cert.title)}}${cert.organization ? `, ${formatLatexText(cert.organization)}` : ""}${cert.date ? ` (${escapeRawLatex(cert.date)})` : ""}${cert.description ? ` --- ${formatLatexText(cert.description)}` : ""}`
      );
    });
    standardizedTests.forEach((t) => {
      lines.push(
        `  \\item \\textbf{${escapeRawLatex(t.testName)}}${t.date ? ` (${escapeRawLatex(t.date)})` : ""}: \\textbf{${escapeRawLatex(t.score)}}${t.breakdown ? ` --- ${formatLatexText(t.breakdown)}` : ""}`
      );
    });
    lines.push(`\\end{cvlist}`);
  }

  // LEADERSHIP & ACTIVITIES
  if (activities.length > 0) {
    lines.push(`
% ==================== LEADERSHIP & ACTIVITIES ====================
\\cvsection{Leadership \\& Extracurricular Activities}`);
    activities.forEach((act, idx) => {
      if (idx > 0) lines.push(`\\vspace{3pt}`);
      lines.push(
        `\\cventry{${formatLatexText(act.organization)}}{${escapeRawLatex(act.date || "")}}{${formatLatexText(act.role)}}{${escapeRawLatex(act.location || "")}}`
      );
      const validBullets = (act.bullets || []).filter((b) => b.trim());
      if (validBullets.length > 0) {
        lines.push(`\\begin{cvlist}`);
        validBullets.forEach((b) => lines.push(`  \\item ${formatLatexText(b)}`));
        lines.push(`\\end{cvlist}`);
      }
    });
  }

  // NON-REFERENCE CUSTOM SECTIONS
  const nonRefCustom = customSections.filter((s) => !s.sectionTitle.toLowerCase().includes("reference"));
  nonRefCustom.forEach((sec) => {
    if (!sec.items || sec.items.length === 0) return;
    lines.push(`
% ==================== ${sec.sectionTitle.toUpperCase()} ====================
\\cvsection{${escapeRawLatex(sec.sectionTitle)}}
\\begin{cvlist}`);
    sec.items.forEach((item) => {
      const parts = [
        item.title ? formatLatexText(item.title) : "",
        item.subtitle ? `\\textit{${formatLatexText(item.subtitle)}}` : "",
        item.description ? formatLatexText(item.description) : "",
        item.date ? `(${escapeRawLatex(item.date)})` : "",
      ].filter(Boolean);
      lines.push(`  \\item ${parts.join(" --- ")}`);
    });
    lines.push(`\\end{cvlist}`);
  });

  // TECHNICAL SKILLS & ACADEMIC STRENGTHS
  const skillRows: Array<[string, string]> = [];
  if (additional?.technicalSkills) skillRows.push(["Technical Skills:", formatLatexText(additional.technicalSkills)]);
  if (additional?.programmingSkills) skillRows.push(["Programming \\& Tools:", formatLatexText(additional.programmingSkills)]);
  if (additional?.laboratorySkills) skillRows.push(["Laboratory \\& Power:", formatLatexText(additional.laboratorySkills)]);
  if (additional?.languages) skillRows.push(["Languages:", formatLatexText(additional.languages)]);
  if (additional?.professionalMemberships) skillRows.push(["Memberships:", formatLatexText(additional.professionalMemberships)]);
  if (additional?.peerReviewActivities) skillRows.push(["Peer Review:", formatLatexText(additional.peerReviewActivities)]);
  if (additional?.additionalAcademicStrength) skillRows.push(["Academic Strengths:", formatLatexText(additional.additionalAcademicStrength)]);

  if (skillRows.length > 0) {
    lines.push(`
% ==================== SKILLS & ACADEMIC STRENGTHS ====================
\\cvsection{Technical Skills \\& Academic Strengths}
\\begin{tabularx}{\\linewidth}{@{}l X@{}}
${skillRows.map(([k, v]) => `  \\textbf{${k}} & ${v} \\\\`).join("\n")}
\\end{tabularx}`);
  }

  // REFERENCES (always at the end)
  const refCustom = customSections.filter((s) => s.sectionTitle.toLowerCase().includes("reference") && s.items?.length > 0);
  refCustom.forEach((sec) => {
    lines.push(`
% ==================== REFERENCES ====================
\\cvsection{${escapeRawLatex(sec.sectionTitle)}}
\\begin{cvlist}`);
    sec.items.forEach((item) => {
      lines.push(
        `  \\item \\textbf{${formatLatexText(item.title)}}${item.subtitle ? `, ${formatLatexText(item.subtitle)}` : ""}${item.description ? ` --- ${formatLatexText(item.description)}` : ""}`
      );
    });
    lines.push(`\\end{cvlist}`);
  });

  lines.push(`\n\\end{document}\n`);
  return lines.join("\n");
}

export function createLatexBlob(data: ResumeData): { blob: Blob; filename: string } {
  const clientName =
    (
      data.personalInfo.fullName ||
      `${data.personalInfo.firstName || ""} ${data.personalInfo.lastName || ""}`
    )
      .trim()
      .replace(/\s+/g, "_") || "Client";
  const texSource = generateLatexSource(data);
  const blob = new Blob([texSource], { type: "application/x-tex;charset=utf-8" });
  return { blob, filename: `${clientName}_Academic_CV.tex` };
}

export function downloadLatexFile(data: ResumeData): void {
  const { blob, filename } = createLatexBlob(data);
  saveAs(blob, filename);
}
