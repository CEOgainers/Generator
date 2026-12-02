"use client";

import React, { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import DataEntryForm from "../../components/DataEntryForm";
import ScholarTemplate from "../../components/ScholarTemplate";
import StrictOnePageTemplate from "../../components/StrictOnePageTemplate";
import StrictTwoPageTemplate from "../../components/StrictTwoPageTemplate";
import ResumeTemplate from "../../components/ResumeTemplate";
import ModernTemplate from "../../components/ModernTemplate";
import EuropassTemplate from "../../components/EuropassTemplate";
import EuropassClassicTemplate from "../../components/EuropassClassicTemplate";
import LatexWinningTemplate from "../../components/LatexWinningTemplate";
import UcfScreeningTemplate from "../../components/UcfScreeningTemplate";
import HybridTemplate from "../../components/HybridTemplate";
import { useResume } from "../context/ResumeContext";
import { generateWordDoc } from "../../lib/docxGenerator";
import { downloadAllAsZip, CvTemplateId } from "../../lib/zipGenerator";
import { downloadElementAsPdf } from "../../lib/pdfGenerator";
import { downloadLatexFile } from "../../lib/latexGenerator";
import styles from "./page.module.css";
import {
  Download,
  Printer,
  Upload,
  Save,
  ArrowLeft,
  Archive,
  Clipboard,
  CheckCircle,
  FileText,
  Sparkles,
} from "lucide-react";
import { saveAs } from "file-saver";
import Link from "next/link";

export default function CVGeneratorPage() {
  const { data, loadData, updateData } = useResume();
  const componentRef = useRef<HTMLDivElement>(null);
  const [template, setTemplate] = useState<CvTemplateId>("latex-winning");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [pastedJSON, setPastedJSON] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isZipLoading, setIsZipLoading] = useState(false);
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [isRenderingAllForZip, setIsRenderingAllForZip] = useState(false);

  const hiddenLatexWinningRef = useRef<HTMLDivElement>(null);
  const hiddenStrict2Ref = useRef<HTMLDivElement>(null);
  const hiddenStrict1Ref = useRef<HTMLDivElement>(null);
  const hiddenScholarRef = useRef<HTMLDivElement>(null);
  const hiddenHybridRef = useRef<HTMLDivElement>(null);
  const hiddenIvyRef = useRef<HTMLDivElement>(null);
  const hiddenModernRef = useRef<HTMLDivElement>(null);
  const hiddenEuropassRef = useRef<HTMLDivElement>(null);
  const hiddenEuropassClassicRef = useRef<HTMLDivElement>(null);
  const hiddenUcfScreeningRef = useRef<HTMLDivElement>(null);

  const clientName = data?.personalInfo
    ? (
        data.personalInfo.fullName ||
        `${data.personalInfo.firstName || ""} ${data.personalInfo.lastName || ""}`
      )
        .trim()
        .replace(/\s+/g, "_")
    : "Client";
  const finalClientName = clientName || "Client";
  const documentTitle =
    template === "latex-winning"
      ? `${finalClientName}_Winning_LaTeX_Scholarship_CV`
      : template === "strict-2page"
      ? `${finalClientName}_Academic_2Page_CV`
      : template === "strict-1page"
      ? `${finalClientName}_Academic_1Page_CV`
      : template === "scholar"
      ? `${finalClientName}_Academic_Scholar_CV`
      : template === "ivy"
      ? `${finalClientName}_Academic_V2`
      : template === "hybrid"
      ? `${finalClientName}_Hybrid_CV`
      : template === "ucf-screening"
      ? `${finalClientName}_UCF_Screening_CV`
      : `${finalClientName}_Academic_CV`;

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle,
  });

  const handleWordExport = async () => {
    try {
      setStatusMessage("Generating Microsoft Word document...");
      await generateWordDoc(data, template);
      setStatusMessage("Word document downloaded successfully!");
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (error) {
      console.error("Error generating Word document:", error);
      alert("Failed to generate Word document. Please check console for errors.");
      setStatusMessage(null);
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    saveAs(blob, `${finalClientName}_CV_Data.json`);
    setStatusMessage("JSON file saved!");
    setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        loadData(json);
        setStatusMessage("Resume data loaded successfully!");
        setTimeout(() => setStatusMessage(null), 3000);
      } catch (error) {
        console.error("Error parsing JSON:", error);
        alert("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handlePasteJSONSubmit = () => {
    try {
      const json = JSON.parse(pastedJSON);
      loadData(json);
      setStatusMessage("Resume data loaded from JSON!");
      setIsPasteModalOpen(false);
      setPastedJSON("");
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (error) {
      console.error("Error parsing JSON:", error);
      alert("Invalid JSON format. Please check your text.");
    }
  };

  const handleLoadSample = async (sampleKey: string) => {
    if (!sampleKey) return;
    const sampleMap: Record<
      string,
      { url: string; template: "strict-2page" | "scholar"; label: string }
    > = {
      master: {
        url: "/master_cv_template.json",
        template: "strict-2page",
        label: "🌟 Master Academic CV (Best Standard)",
      },
      sakil: {
        url: "/sakil_academic_cv.json",
        template: "strict-2page",
        label: "Md Sakil (Strict 2-Page CV)",
      },
      sujana: {
        url: "/sujana_academic_cv.json",
        template: "scholar",
        label: "Shah Tania Sujana (Scholar CV)",
      },
      afzal: {
        url: "/afzal_academic_cv.json",
        template: "strict-2page",
        label: "Afzal Hussain (Academic Research CV)",
      },
      maria: {
        url: "/maria_academic_cv.json",
        template: "strict-2page",
        label: "Maria Mehedy Urme (CSE & Agri-IoT Lecturer CV)",
      },
    };

    const sample = sampleMap[sampleKey];
    if (!sample) return;

    try {
      setStatusMessage(`Loading ${sample.label}...`);
      const res = await fetch(sample.url);
      const json = await res.json();
      loadData(json);
      setTemplate(sample.template);
      setStatusMessage(`${sample.label} loaded successfully!`);
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      console.error("Failed to load sample:", err);
      alert("Failed to load sample CV.");
      setStatusMessage(null);
    }
  };

  const handleDirectPdfDownload = async () => {
    setIsPdfLoading(true);
    setIsRenderingAllForZip(true);
    try {
      setStatusMessage("Generating crisp PDF with clickable links...");
      await new Promise((resolve) => setTimeout(resolve, 350));

      const refMap: Record<CvTemplateId, HTMLElement | null> = {
        "latex-winning": hiddenLatexWinningRef.current,
        "strict-2page": hiddenStrict2Ref.current,
        "strict-1page": hiddenStrict1Ref.current,
        scholar: hiddenScholarRef.current,
        hybrid: hiddenHybridRef.current,
        ivy: hiddenIvyRef.current,
        modern: hiddenModernRef.current,
        europass: hiddenEuropassRef.current,
        "europass-classic": hiddenEuropassClassicRef.current,
        "ucf-screening": hiddenUcfScreeningRef.current,
      };

      const targetEl = refMap[template] || componentRef.current;
      if (!targetEl) {
        throw new Error("Template element not ready");
      }

      await downloadElementAsPdf(targetEl, documentTitle, {
        isSinglePage: template === "strict-1page",
        europassBlueFrame: template === "europass-classic",
      });
      setStatusMessage("PDF downloaded successfully!");
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try Print PDF as fallback.");
      setStatusMessage(null);
    } finally {
      setIsRenderingAllForZip(false);
      setIsPdfLoading(false);
    }
  };

  const handleDownloadAllZip = async () => {
    setIsZipLoading(true);
    setIsRenderingAllForZip(true);
    setStatusMessage("Preparing all CV formats (PDFs + Editable DOCX)...");
    try {
      // Allow hidden templates + StrictOnePage auto-fit to render completely
      await new Promise((resolve) => setTimeout(resolve, 400));

      const templateElements: Partial<Record<CvTemplateId, HTMLElement | null>> = {
        "latex-winning": hiddenLatexWinningRef.current,
        "strict-2page": hiddenStrict2Ref.current,
        "strict-1page": hiddenStrict1Ref.current,
        scholar: hiddenScholarRef.current,
        hybrid: hiddenHybridRef.current,
        modern: hiddenModernRef.current,
        ivy: hiddenIvyRef.current,
        europass: hiddenEuropassRef.current,
        "europass-classic": hiddenEuropassClassicRef.current,
        "ucf-screening": hiddenUcfScreeningRef.current,
      };

      await downloadAllAsZip(data, templateElements, template, (msg) => {
        setStatusMessage(msg);
      });
      setStatusMessage("All 10 PDFs + Editable .docx + LaTeX (.tex) + JSON downloaded in ZIP!");
      setTimeout(() => setStatusMessage(null), 4500);
    } catch (err) {
      console.error("Error downloading all as zip:", err);
      alert("Failed to generate ZIP archive. Please check console.");
      setStatusMessage(null);
    } finally {
      setIsRenderingAllForZip(false);
      setIsZipLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      {/* Paste JSON Modal */}
      {isPasteModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "var(--bg-secondary)",
              padding: "24px",
              borderRadius: "8px",
              width: "600px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              border: "1px solid var(--border-color)",
            }}
          >
            <h2 style={{ margin: 0, color: "var(--text-primary)" }}>Paste JSON Data</h2>
            <textarea
              style={{
                width: "100%",
                height: "300px",
                padding: "12px",
                borderRadius: "6px",
                backgroundColor: "var(--bg-primary)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-color)",
                fontFamily: "monospace",
              }}
              value={pastedJSON}
              onChange={(e) => setPastedJSON(e.target.value)}
              placeholder="Paste your JSON here..."
            />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button className={styles.secondaryBtn} onClick={() => setIsPasteModalOpen(false)}>
                Cancel
              </button>
              <button className={styles.primaryBtn} onClick={handlePasteJSONSubmit}>
                Load Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Left Panel: Data Entry */}
      <section className={styles.leftPanel}>
        <div style={{ padding: "16px 24px 0 24px" }}>
          <Link
            href="/"
            className={styles.secondaryBtn}
            style={{ width: "fit-content", textDecoration: "none" }}
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
        </div>
        <DataEntryForm />
      </section>

      {/* Right Panel: Live Preview & Organized Actions Toolbar */}
      <section className={styles.rightPanel}>
        <div className={styles.actionPanel}>
          {/* Row 1: Data Management, Preset Samples & Complete ZIP Download */}
          <div className={styles.toolbarRow}>
            <div className={styles.toolbarGroup}>
              <input
                type="file"
                accept=".json"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleImportJSON}
              />
              <button
                className={styles.secondaryBtn}
                onClick={() => fileInputRef.current?.click()}
                title="Import JSON data from file"
              >
                <Upload size={16} /> Import JSON
              </button>
              <button
                className={styles.secondaryBtn}
                onClick={() => setIsPasteModalOpen(true)}
                title="Paste JSON text directly"
              >
                <Clipboard size={16} /> Paste JSON
              </button>
              <button
                className={styles.secondaryBtn}
                onClick={handleExportJSON}
                title="Save current data as JSON"
              >
                <Save size={16} /> Save JSON
              </button>

              {/* Sample Preset Selector */}
              <div className={styles.controlBadge} title="Load pre-configured academic samples">
                <Sparkles size={14} color="#f59e0b" />
                <span className={styles.controlLabel}>Sample:</span>
                <select
                  className={styles.selectInput}
                  defaultValue=""
                  onChange={(e) => {
                    handleLoadSample(e.target.value);
                    e.target.value = "";
                  }}
                >
                  <option value="" disabled>
                    Choose Sample CV...
                  </option>
                  <option value="master">🌟 Master CV Template (Best All-Round)</option>
                  <option value="sakil">📄 Md Sakil (Strict 2-Page CV)</option>
                  <option value="sujana">🎓 Shah Tania Sujana (Scholar CV)</option>
                  <option value="afzal">📄 Afzal Hussain (Academic Research)</option>
                  <option value="maria">👩‍🏫 Maria Mehedy Urme (CSE & Agri-IoT Lecturer)</option>
                </select>
              </div>
            </div>

            <div className={styles.toolbarGroup}>
              {/* ZIP DOWNLOAD ALL BUTTON */}
              <button
                className={styles.zipBtn}
                onClick={handleDownloadAllZip}
                disabled={isZipLoading}
                title="Download all 9 CV templates as PDFs + 1 editable .docx + LaTeX (.tex) + JSON backup in one ZIP"
              >
                <Archive size={16} />
                {isZipLoading ? "Generating PDFs, .tex & .docx..." : "Download All (PDFs + .tex + .docx ZIP)"}
              </button>
            </div>
          </div>

          {/* Row 2: Template, Font Family, Font Size & Single-Click Exports */}
          <div className={styles.toolbarRow}>
            <div className={styles.toolbarGroup}>
              {/* Template Selector */}
              <div className={styles.controlBadge} title="Switch CV Template">
                <FileText size={15} color="#2563eb" />
                <span className={styles.controlLabel}>Template:</span>
                <select
                  className={styles.selectInput}
                  value={template}
                  onChange={(e) => setTemplate(e.target.value as CvTemplateId)}
                >
                  <option value="latex-winning">🏆 Winning LaTeX Style (Scholarship CV)</option>
                  <option value="strict-2page">Strict Academic (2-Page CV)</option>
                  <option value="strict-1page">Strict Academic (1-Page CV)</option>
                  <option value="scholar">Academic Scholar (Sujana Format)</option>
                  <option value="hybrid">Professional + Academic Hybrid</option>
                  <option value="modern">Modern Academic</option>
                  <option value="ivy">Ivy League</option>
                  <option value="europass">Europass Clean (No Overlap)</option>
                  <option value="europass-classic">Europass Classic (Blue Frame)</option>
                  <option value="ucf-screening">🏛️ UCF Screening CV (FL 1010.35)</option>
                </select>
              </div>

              {/* Font Family Selector */}
              <div className={styles.controlBadge} title="Change typography font family">
                <span className={styles.controlLabel}>Font:</span>
                <select
                  className={styles.selectInput}
                  value={data.fontFamily || "times"}
                  onChange={(e) => updateData("fontFamily", e.target.value)}
                >
                  <option value="times">Times New Roman</option>
                  <option value="arial">Arial</option>
                  <option value="calibri">Calibri</option>
                  <option value="georgia">Georgia</option>
                </select>
              </div>

              {/* Font Size Adjuster (+ / -) */}
              <div className={styles.controlBadge} title="Adjust font size & scale">
                <span className={styles.controlLabel}>Size:</span>
                <button
                  type="button"
                  className={styles.stepperBtn}
                  onClick={() => {
                    const current = data.fontSize || 100;
                    const next = Math.max(75, current - 5);
                    updateData("fontSize", next);
                  }}
                  title="Decrease font size"
                >
                  A-
                </button>
                <select
                  className={styles.selectInput}
                  value={data.fontSize || 100}
                  onChange={(e) => updateData("fontSize", Number(e.target.value))}
                >
                  <option value={75}>75% (Smallest)</option>
                  <option value={80}>80% (Smaller)</option>
                  <option value={85}>85% (Compact)</option>
                  <option value={90}>90% (Slightly Smaller)</option>
                  <option value={95}>95%</option>
                  <option value={100}>100% (Default)</option>
                  <option value={105}>105%</option>
                  <option value={110}>110% (Slightly Larger)</option>
                  <option value={115}>115% (Larger)</option>
                  <option value={120}>120% (Largest)</option>
                </select>
                <button
                  type="button"
                  className={styles.stepperBtn}
                  onClick={() => {
                    const current = data.fontSize || 100;
                    const next = Math.min(130, current + 5);
                    updateData("fontSize", next);
                  }}
                  title="Increase font size"
                >
                  A+
                </button>
              </div>
            </div>

            <div className={styles.toolbarGroup}>
              {/* Single Exports */}
              <button
                className={styles.secondaryBtn}
                onClick={handleDirectPdfDownload}
                disabled={isPdfLoading}
                title="Download current template directly as PDF"
              >
                <Download size={16} /> {isPdfLoading ? "Creating PDF..." : "Download PDF"}
              </button>
              <button
                className={styles.secondaryBtn}
                onClick={() => handlePrint()}
                title="Open Browser Print Dialog / Save as PDF"
              >
                <Printer size={16} /> Print PDF
              </button>
              <button
                className={styles.secondaryBtn}
                onClick={() => {
                  downloadLatexFile(data);
                  setStatusMessage("LaTeX (.tex) file downloaded! Ready for Overleaf.");
                  setTimeout(() => setStatusMessage(null), 3000);
                }}
                title="Download Overleaf-ready LaTeX (.tex) source file"
              >
                <FileText size={16} /> Export .tex
              </button>
              <button
                className={styles.primaryBtn}
                onClick={handleWordExport}
                title="Download this template as Microsoft Word (.docx)"
              >
                <Download size={16} /> Export .docx
              </button>
            </div>
          </div>

          {/* Optional Status Notification Toast */}
          {statusMessage && (
            <div className={`${styles.statusToast} ${styles.statusToastInfo}`}>
              <CheckCircle size={15} />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        {/* Live Resume Sheet Preview Container */}
        <div className={styles.resumeContainer}>
          {template === "latex-winning" && <LatexWinningTemplate ref={componentRef} />}
          {template === "strict-2page" && <StrictTwoPageTemplate ref={componentRef} />}
          {template === "strict-1page" && <StrictOnePageTemplate ref={componentRef} />}
          {template === "scholar" && <ScholarTemplate ref={componentRef} />}
          {template === "hybrid" && <HybridTemplate ref={componentRef} />}
          {template === "ivy" && <ResumeTemplate ref={componentRef} />}
          {template === "modern" && <ModernTemplate ref={componentRef} />}
          {template === "europass" && <EuropassTemplate ref={componentRef} />}
          {template === "europass-classic" && <EuropassClassicTemplate ref={componentRef} />}
          {template === "ucf-screening" && <UcfScreeningTemplate ref={componentRef} />}
        </div>

        {/* Hidden Offscreen Renderers for Multi-Format ZIP PDF Export */}
        {isRenderingAllForZip && (
          <div
            aria-hidden="true"
            style={{
              position: "fixed",
              left: "-12000px",
              top: 0,
              width: "8.5in",
              background: "#ffffff",
              pointerEvents: "none",
              zIndex: -1,
            }}
          >
            <LatexWinningTemplate ref={hiddenLatexWinningRef} />
            <StrictTwoPageTemplate ref={hiddenStrict2Ref} />
            <StrictOnePageTemplate ref={hiddenStrict1Ref} />
            <ScholarTemplate ref={hiddenScholarRef} />
            <HybridTemplate ref={hiddenHybridRef} />
            <ResumeTemplate ref={hiddenIvyRef} />
            <ModernTemplate ref={hiddenModernRef} />
            <EuropassTemplate ref={hiddenEuropassRef} />
            <EuropassClassicTemplate ref={hiddenEuropassClassicRef} />
            <UcfScreeningTemplate ref={hiddenUcfScreeningRef} />
          </div>
        )}
      </section>
    </main>
  );
}
