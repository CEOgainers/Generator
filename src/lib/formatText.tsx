import React from "react";

/**
 * Parses a text string and converts:
 *  - [text](url) => <a href="url" target="_blank" rel="noreferrer">text</a> (Markdown link)
 *  - https://... or http://... => <a href="url" target="_blank" rel="noreferrer">url</a> (Raw link)
 *  - DOI: 10.xxxx/... or doi: 10.xxxx/... or 10.xxxx/... => Clickable https://doi.org/... link
 *  - ***text*** or ___text___ => <strong><em>text</em></strong> (Bold Italic)
 *  - **text** or __text__ => <strong>text</strong> (Bold)
 *  - *text* or _text_ => <em>text</em> (Italic)
 */
export function formatText(text: string | undefined | null): React.ReactNode {
  if (!text) return "";

  // Split by markdown formatting syntax: [link](url), raw URLs, DOI patterns, ***bolditalic***, **bold**, *italic*
  const parts: React.ReactNode[] = [];
  const regex = /(\[[^\]]+\]\(https?:\/\/[^\s\)]+\)|https?:\/\/[^\s\(\)\[\]<>"'\`]+|(?:\b(?:DOI|doi):\s*|\bdoi\.org\/)?10\.\d{4,9}\/[^\s\(\)\[\]<>"'\`]+|(?:\*\*\*[\s\S]+?\*\*\*|\_\_\_[\s\S]+?\_\_\_|\*\*[\s\S]+?\*\*|\_\_[\s\S]+?\_\_|\*[\s\S]+?\*|\_[\s\S]+?\_))/gi;

  const rawParts = text.split(regex);

  rawParts.forEach((part, index) => {
    if (!part) return;

    if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
      const match = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s\)]+)\)$/);
      if (match) {
        const linkText = match[1];
        const linkUrl = match[2];
        parts.push(
          <a
            key={index}
            href={linkUrl}
            target="_blank"
            rel="noreferrer"
            style={{ color: "#0000ee", textDecoration: "underline", wordBreak: "break-all" }}
          >
            {linkText}
          </a>
        );
        return;
      }
    }

    if (part.startsWith("http://") || part.startsWith("https://")) {
      let url = part;
      let trailing = "";
      // Strip trailing punctuation like . , ; : )
      const punctMatch = url.match(/[.,;:)]+$/);
      if (punctMatch) {
        trailing = punctMatch[0];
        url = url.slice(0, -trailing.length);
      }

      // Check if preceded by a known label like "Google Scholar:", "LinkedIn:", "ResearchGate:"
      const prev = parts.length > 0 && typeof parts[parts.length - 1] === "string"
        ? (parts[parts.length - 1] as string).trim().toLowerCase()
        : "";

      let displayLinkText = url;
      if (url.includes("scholar.google.")) {
        displayLinkText = prev.includes("scholar") ? "Profile" : "Google Scholar Profile";
      } else if (url.includes("researchgate.net")) {
        displayLinkText = prev.includes("gate") ? "Profile" : "ResearchGate Profile";
      } else if (url.includes("linkedin.com")) {
        displayLinkText = prev.includes("linkedin") ? "Profile" : "LinkedIn Profile";
      } else if (url.includes("github.com")) {
        displayLinkText = prev.includes("github") ? "Repository" : "GitHub";
      } else if (url.includes("orcid.org")) {
        const cleanId = url.replace(/^https?:\/\/(www\.)?orcid\.org\//, "");
        displayLinkText = cleanId || "ORCID Profile";
      }

      parts.push(
        <React.Fragment key={index}>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            style={{ color: "#0000ee", textDecoration: "underline", wordBreak: "break-all" }}
          >
            {displayLinkText}
          </a>
          {trailing}
        </React.Fragment>
      );
      return;
    }

    // Check for DOI pattern: e.g. "DOI: 10.1039/d6lf00197a", "doi: 10.1039/d6lf00197a", "doi.org/10.1039/...", or raw "10.1039/..."
    const doiMatch = part.match(/^(\b(?:DOI|doi):\s*|\bdoi\.org\/)?(10\.\d{4,9}\/[^\s]+)$/i);
    if (doiMatch) {
      let rawDoi = doiMatch[2];
      let trailing = "";
      const punctMatch = rawDoi.match(/[.,;:)]+$/);
      if (punctMatch) {
        trailing = punctMatch[0];
        rawDoi = rawDoi.slice(0, -trailing.length);
      }
      const rawPrefix = doiMatch[1] || "";
      const isDoiOrg = rawPrefix.toLowerCase().startsWith("doi.org");
      const prefix = isDoiOrg ? "" : (rawPrefix.toLowerCase().startsWith("doi:") ? "DOI: " : rawPrefix);
      const displayLinkText = isDoiOrg ? `doi.org/${rawDoi}` : rawDoi;
      const targetUrl = `https://doi.org/${rawDoi}`;

      parts.push(
        <React.Fragment key={index}>
          {prefix}
          <a
            href={targetUrl}
            target="_blank"
            rel="noreferrer"
            style={{ color: "#0000ee", textDecoration: "underline", wordBreak: "break-all" }}
          >
            {displayLinkText}
          </a>
          {trailing}
        </React.Fragment>
      );
      return;
    }

    if ((part.startsWith("***") && part.endsWith("***")) || (part.startsWith("___") && part.endsWith("___"))) {
      const content = part.slice(3, -3);
      parts.push(
        <strong key={index}>
          <em>{content}</em>
        </strong>
      );
    } else if ((part.startsWith("**") && part.endsWith("**")) || (part.startsWith("__") && part.endsWith("__"))) {
      const content = part.slice(2, -2);
      parts.push(<strong key={index}>{content}</strong>);
    } else if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_"))) {
      const content = part.slice(1, -1);
      parts.push(<em key={index}>{content}</em>);
    } else {
      parts.push(part);
    }
  });

  return <>{parts}</>;
}
