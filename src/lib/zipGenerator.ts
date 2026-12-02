import JSZip from "jszip";
import { saveAs } from "file-saver";
import { ResumeData } from "../app/context/ResumeContext";
import { createWordDocBlob } from "./docxGenerator";
import { createPdfBlobFromElement } from "./pdfGenerator";
import { createLatexBlob } from "./latexGenerator";

export type CvTemplateId =
  | "latex-winning"
  | "strict-2page"
  | "strict-1page"
  | "scholar"
  | "hybrid"
  | "modern"
  | "ivy"
  | "europass"
  | "europass-classic"
  | "ucf-screening";

export const downloadAllAsZip = async (
  data: ResumeData,
  templateElements: Partial<Record<CvTemplateId, HTMLElement | null>>,
  activeTemplate: CvTemplateId = "strict-2page",
  onProgress?: (status: string) => void
): Promise<void> => {
  const clientName =
    (
      data.personalInfo.fullName ||
      `${data.personalInfo.firstName || ""} ${data.personalInfo.lastName || ""}`
    )
      .trim()
      .replace(/\s+/g, "_") || "Client";

  const zip = new JSZip();

  const pdfTemplates: Array<{
    id: CvTemplateId;
    filename: string;
    description: string;
    isSinglePage?: boolean;
  }> = [
    {
      id: "latex-winning",
      filename: `${clientName}_Winning_LaTeX_Scholarship_CV.pdf`,
      description: "Winning LaTeX Scholarship CV (PDF)",
    },
    {
      id: "strict-2page",
      filename: `${clientName}_Strict_2Page_Academic_CV.pdf`,
      description: "Strict 2-Page Academic CV (PDF)",
    },
    {
      id: "strict-1page",
      filename: `${clientName}_Strict_1Page_Academic_CV.pdf`,
      description: "Strict 1-Page Academic CV (PDF)",
      isSinglePage: true,
    },
    {
      id: "scholar",
      filename: `${clientName}_Scholar_Academic_CV.pdf`,
      description: "Academic Scholar CV (PDF)",
    },
    {
      id: "hybrid",
      filename: `${clientName}_Hybrid_Professional_CV.pdf`,
      description: "Professional + Academic Hybrid CV (PDF)",
    },
    {
      id: "modern",
      filename: `${clientName}_Modern_Academic_CV.pdf`,
      description: "Modern Academic CV (PDF)",
    },
    {
      id: "ivy",
      filename: `${clientName}_Ivy_League_CV.pdf`,
      description: "Ivy League Classical CV (PDF)",
    },
    {
      id: "europass",
      filename: `${clientName}_Europass_Clean_CV.pdf`,
      description: "Europass Clean CV (PDF)",
    },
    {
      id: "europass-classic",
      filename: `${clientName}_Europass_Classic_BlueFrame_CV.pdf`,
      description: "Europass Classic Blue Frame CV (PDF)",
    },
    {
      id: "ucf-screening",
      filename: `${clientName}_UCF_Screening_FL1010_35_CV.pdf`,
      description: "UCF Screening CV (Florida Statute 1010.35 PDF)",
    },
  ];

  for (let i = 0; i < pdfTemplates.length; i++) {
    const t = pdfTemplates[i];
    const el = templateElements[t.id];
    if (!el) continue;

    if (onProgress) {
      onProgress(`Generating PDF ${i + 1}/${pdfTemplates.length}: ${t.description}...`);
    }
    try {
      const pdfBlob = await createPdfBlobFromElement(el, {
        isSinglePage: t.isSinglePage,
        europassBlueFrame: t.id === "europass-classic",
      });
      zip.file(t.filename, pdfBlob);
    } catch (err) {
      console.error(`Failed to generate PDF for ${t.id}:`, err);
    }
  }

  // Generate ONE editable Word (.docx) file
  if (onProgress) {
    onProgress("Generating editable Word (.docx) file...");
  }
  try {
    const { blob } = await createWordDocBlob(data, activeTemplate);
    zip.file(`${clientName}_Editable_CV.docx`, blob);
  } catch (err) {
    console.error("Failed to generate editable .docx:", err);
  }

  // Generate Overleaf-ready LaTeX (.tex) file
  if (onProgress) {
    onProgress("Generating Overleaf-ready LaTeX (.tex) source file...");
  }
  try {
    const { blob: texBlob, filename: texFilename } = createLatexBlob(data);
    zip.file(texFilename, texBlob);
  } catch (err) {
    console.error("Failed to generate .tex file:", err);
  }

  // Add structured JSON backup file
  if (onProgress) onProgress("Adding structured JSON data backup...");
  const jsonContent = JSON.stringify(data, null, 2);
  zip.file(`${clientName}_CV_Data_Backup.json`, jsonContent);

  // Add README instruction file
  const readmeContent = `========================================================================
${data.personalInfo.fullName || `${data.personalInfo.firstName} ${data.personalInfo.lastName}`} - Complete CV Package
Date: ${new Date().toLocaleDateString()}
========================================================================

Included Files in this ZIP Archive:
1. ${clientName}_Strict_2Page_Academic_CV.pdf
   - Strict 2-Page Academic CV (PDF with clickable links).
   - Ideal for PhD, Postdoc, Master's, Scholarship, and faculty applications.

2. ${clientName}_Strict_1Page_Academic_CV.pdf
   - Strict 1-Page Auto-Fit CV (PDF with clickable links).
   - Ideal for US industry applications, career fairs, and 1-page mandates.

3. ${clientName}_Scholar_Academic_CV.pdf
   - Comprehensive Academic Scholar CV (PDF).

4. ${clientName}_Hybrid_Professional_CV.pdf
   - Professional + Academic Hybrid CV (PDF).

5. ${clientName}_Modern_Academic_CV.pdf
   - Modern Academic CV (PDF).

6. ${clientName}_Ivy_League_CV.pdf
   - Classical Ivy League Academic CV (PDF).

7. ${clientName}_Europass_CV.pdf
   - Europass Style CV (PDF).

8. ${clientName}_Editable_CV.docx
   - Editable Microsoft Word (.docx) file with clickable hyperlinks & DOIs.

9. ${clientName}_CV_Data_Backup.json
   - Complete structured JSON data of your CV.
   - Re-upload this file anytime into CV Generator to update all formats at once!
========================================================================
`;
  zip.file("README_Instructions.txt", readmeContent);

  if (onProgress) onProgress("Compressing ZIP package...");
  const zipBlob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  const zipFilename = `${clientName}_All_CV_Formats_PDF_and_DOCX.zip`;
  saveAs(zipBlob, zipFilename);
  if (onProgress) onProgress("Done!");
};
