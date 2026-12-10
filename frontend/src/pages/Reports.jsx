import { useState, useEffect } from "react";
import {
  FileText,
  Download,
  Eye,
  ShieldCheck,
  Database,
  AlertTriangle,
} from "lucide-react";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import {
  getAnalysisHistory,
  getCustodyHistory,
} from "../services/api";

import "./Reports.css";

function Reports({ evidence = [], cases = [] }) {
  const [selectedId, setSelectedId] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  const selectedEvidence = evidence.find(
    (item) => item._id === selectedId
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function changeEvidence(id) {
    setSelectedId(id);
    setReport(null);
    setPreviewUrl("");
    setError("");
  }

  const formatDate = (value) => {
    if (!value) return "Unavailable";
    return new Date(value).toLocaleString();
  };

  const display = (value) =>
    value === null || value === undefined || value === ""
      ? "Unavailable"
      : String(value);

  async function prepareReport() {
    if (!selectedEvidence) {
      setError("Please select digital evidence.");
      return;
    }

    setLoading(true);
    setError("");
    setReport(null);
    setPreviewUrl("");

    try {
      const [analysisResponse, custodyResponse] =
        await Promise.all([
          getAnalysisHistory(selectedId),
          getCustodyHistory(selectedId),
        ]);

      if (
        !analysisResponse.success ||
        !custodyResponse.success
      ) {
        throw new Error("Unable to retrieve report data.");
      }

      const records = analysisResponse.data || [];

      if (!records.length) {
        throw new Error(
          "Run forensic analysis before generating a report."
        );
      }

      const caseId =
        selectedEvidence.caseId?._id ||
        selectedEvidence.caseId;

      const investigation = cases.find(
        (item) => item._id === caseId
      );

      setReport({
        evidence: selectedEvidence,
        investigation,
        analysis: records[0],
        custody: custodyResponse.history || [],
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Report preparation failed."
      );
    } finally {
      setLoading(false);
    }
  }

  function buildPDF() {
    if (!report) return null;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const ev = report.evidence;
    const investigation = report.investigation || {};
    const analysis = report.analysis;
    const result = analysis.result || {};

    const file = result.file_analysis || {};
    const hashes = file.hashes || {};
    const signature = file.signature_analysis || {};
    const entropy = file.entropy_analysis || {};
    const risk = result.risk_analysis || {};
    const ml = result.ml_analysis || {};

    const integrity =
      analysis.integrityVerified === true
        ? "Verified"
        : analysis.integrityVerified === false
        ? "Failed"
        : "Unavailable";

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 40, "F");

    doc.setTextColor(45, 212, 191);
    doc.setFontSize(25);
    doc.text("ForensicAI", 14, 15);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.text("Digital Forensic Investigation Report", 14, 25);

    doc.setFontSize(9);
    doc.text("Experimental Research System", 14, 33);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(10);

    doc.text(
      "Generated: " + formatDate(report.generatedAt),
      14,
      48
    );

    let y = 56;

    function section(title, headers, rows) {
      if (y > 255) {
        doc.addPage();
        y = 18;
      }

      doc.setFontSize(12);
      doc.setTextColor(15, 118, 110);
      doc.text(title, 14, y);

      autoTable(doc, {
        startY: y + 4,
        head: [headers],
        body: rows.map((row) => row.map(display)),
        theme: "grid",
        margin: {
          top: 18,
          bottom: 20,
          left: 14,
          right: 14,
        },
        headStyles: {
          fillColor: [15, 23, 42],
          textColor: [255, 255, 255],
        },
        styles: {
          fontSize: 9,
          cellPadding: 3,
          overflow: "linebreak",
          valign: "middle",
        },
        alternateRowStyles: {
          fillColor: [241, 245, 249],
        },
      });

      y = doc.lastAutoTable.finalY + 12;
    }

    section("1. Investigation Details", ["Field", "Value"], [
      ["Case ID", investigation.caseId],
      ["Case Title", investigation.title],
      ["Investigator", investigation.investigator],
      ["Category", investigation.category],
      ["Priority", investigation.priority],
      ["Case Status", investigation.status],
      ["Description", investigation.description],
    ]);

    section("2. Evidence Identification", ["Field", "Value"], [
      ["Evidence ID", ev._id],
      ["Original File Name", ev.originalName],
      ["File Type", ev.fileType],
      ["File Size (bytes)", ev.fileSize],
      ["Upload Date", formatDate(ev.uploadedAt)],
      ["Evidence Status", ev.status],
      ["Analysis ID", analysis._id],
      ["Analysis Date", formatDate(analysis.analyzedAt)],
      ["Engine Version", analysis.engineVersion],
    ]);

    section("3. Cryptographic Hashes", ["Algorithm", "Hash"], [
      ["MD5", hashes.md5],
      ["SHA-1", hashes.sha1],
      ["SHA-256", hashes.sha256],
      ["Original SHA-256", ev.sha256],
      ["Integrity at Analysis", integrity],
    ]);

    section("4. File Metadata", ["Field", "Value"], [
      ["Extension", ev.metadata?.extension],
      ["Reported MIME Type", ev.metadata?.mimeType],
      [
        "Uploaded Copy Creation Time",
        formatDate(ev.metadata?.createdTime),
      ],
      [
        "Uploaded Copy Modification Time",
        formatDate(ev.metadata?.modifiedTime),
      ],
      [
        "Metadata Extraction Time",
        formatDate(ev.metadata?.extractedAt),
      ],
    ]);

    section("5. File Signature and Entropy", ["Field", "Value"], [
      ["Detected Type", signature.detected_type],
      ["Magic Bytes", signature.magic_bytes],
      ["Extension Match", signature.extension_match],
      ["Shannon Entropy", entropy.entropy],
      ["Entropy Level", entropy.entropy_level],
      ["Unique Bytes", entropy.unique_bytes],
    ]);

    section("6. Risk Assessment", ["Field", "Value"], [
      ["Risk Score", `${analysis.riskScore}/100`],
      ["Risk Level", analysis.riskLevel],
      ["Suspicious Indicator", analysis.suspicious],
      ["Analysis Method", "Rule-Based Static Analysis"],
      [
        "Risk Indicators",
        Array.isArray(risk.reasons)
          ? risk.reasons.join("; ")
          : "Unavailable",
      ],
    ]);

    section("7. Machine Learning Analysis", ["Field", "Value"], [
      ["Prediction", ml.prediction],
      ["Algorithm", ml.algorithm],
      ["Dataset", ml.dataset],
      [
        "Benign Score",
        ml.benign_score != null
          ? `${ml.benign_score}%`
          : "Not Applicable",
      ],
      [
        "Malicious Score",
        ml.malicious_score != null
          ? `${ml.malicious_score}%`
          : "Not Applicable",
      ],
      ["Feature Count", ml.feature_count],
      ["Model Status", "Experimental"],
      ["Note", ml.warning || ml.reason || "Not Applicable"],
    ]);

    if (ml.features) {
      section(
        "8. Extracted ML Features",
        ["Feature", "Value"],
        Object.entries(ml.features)
      );
    }

    if (result.image_analysis) {
      section(
        "Image Analysis",
        ["Field", "Value"],
        Object.entries(result.image_analysis).map(
          ([key, value]) => [
            key,
            typeof value === "object"
              ? JSON.stringify(value)
              : value,
          ]
        )
      );
    }

    if (result.pdf_analysis) {
      section(
        "PDF Analysis",
        ["Field", "Value"],
        Object.entries(result.pdf_analysis).map(
          ([key, value]) => [
            key,
            typeof value === "object"
              ? JSON.stringify(value)
              : value,
          ]
        )
      );
    }

    section(
      "9. Chain of Custody",
      ["Action", "Timestamp", "Actor", "Description"],
      report.custody.length
        ? report.custody.map((log) => [
            log.action,
            formatDate(log.timestamp),
            log.performedBy,
            log.description,
          ])
        : [["No recorded events", "-", "-", "-"]]
    );

    section("10. Limitations", ["Important Information"], [
      [
        "This report is based on stored static analysis results, not a new integrity check.",
      ],
      [
        "Machine learning predictions are experimental and do not establish file safety.",
      ],
      [
        "Live feature compatibility with EMBER is not fully validated.",
      ],
      [
        "Custody records are local audit records without authenticated actors or tamper-resistant logging.",
      ],
      [
        "Uploaded file timestamps do not establish original source-device timestamps.",
      ],
      [
        "This report is not a certified forensic or legal opinion.",
      ],
    ]);

    if (Array.isArray(result.warnings) && result.warnings.length) {
      section(
        "Analysis Warnings",
        ["Warning"],
        result.warnings.map((warning) => [warning])
      );
    }

    const totalPages = doc.getNumberOfPages();

    for (let page = 1; page <= totalPages; page++) {
      doc.setPage(page);
      doc.setDrawColor(203, 213, 225);
      doc.line(14, 280, 196, 280);

      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text("ForensicAI | Research Report", 14, 286);
      doc.text(
        `Page ${page} of ${totalPages}`,
        196,
        286,
        { align: "right" }
      );
    }

    return doc;
  }

  function previewPDF() {
    try {
      const doc = buildPDF();
      if (!doc) return;

      setPreviewUrl(
        URL.createObjectURL(doc.output("blob"))
      );
    } catch (err) {
      setError(err.message || "PDF preview failed.");
    }
  }

  function downloadPDF() {
    try {
      const doc = buildPDF();
      if (!doc) return;

      const name = report.evidence.originalName.replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      );

      doc.save(`ForensicAI_Report_${name}.pdf`);
    } catch (err) {
      setError(err.message || "PDF download failed.");
    }
  }

  return (
    <div className="rp-page">
      <div className="rp-heading">
        <h1>Investigation Reports</h1>
        <p>
          Generate digital forensic investigation reports
        </p>
      </div>

      <div className="rp-stats">
        <div className="rp-stat">
          <Database />
          <span>Total Evidence</span>
          <strong>{evidence.length}</strong>
        </div>

        <div className="rp-stat">
          <ShieldCheck />
          <span>Analyzed Evidence</span>
          <strong>
            {
              evidence.filter(
                (item) => item.status === "Analyzed"
              ).length
            }
          </strong>
        </div>

        <div className="rp-stat">
          <FileText />
          <span>Report Status</span>
          <strong>{report ? "Ready" : "Pending"}</strong>
        </div>
      </div>

      <section className="rp-panel">
        <h2>
          <FileText size={21} />
          Generate Forensic Report
        </h2>

        <label>Select Digital Evidence</label>

        <select
          value={selectedId}
          disabled={loading}
          onChange={(event) =>
            changeEvidence(event.target.value)
          }
        >
          <option value="">Select analyzed evidence</option>

          {evidence
            .filter((item) => item.status === "Analyzed")
            .map((item) => (
              <option key={item._id} value={item._id}>
                {item.originalName}
              </option>
            ))}
        </select>

        {selectedEvidence && (
          <div className="rp-file">
            <p>File: {selectedEvidence.originalName}</p>
            <p>Evidence ID: {selectedEvidence._id}</p>
            <p>Status: {selectedEvidence.status}</p>
          </div>
        )}

        <button
          className="rp-primary"
          onClick={prepareReport}
          disabled={loading || !selectedId}
        >
          <FileText size={18} />
          {loading ? "Preparing..." : "Prepare Report"}
        </button>

        {error && <div className="rp-error">{error}</div>}
      </section>

      {report && (
        <section className="rp-panel">
          <h2>
            <ShieldCheck size={21} />
            Report Summary
          </h2>

          <div className="rp-summary">
            <div>
              <span>Evidence</span>
              <strong>{report.evidence.originalName}</strong>
            </div>

            <div>
              <span>Investigation</span>
              <strong>
                {report.investigation?.title || "Unavailable"}
              </strong>
            </div>

            <div>
              <span>Risk Score</span>
              <strong>
                {report.analysis.riskScore}/100
              </strong>
            </div>

            <div>
              <span>Risk Level</span>
              <strong>{report.analysis.riskLevel}</strong>
            </div>

            <div>
              <span>Integrity at Analysis</span>
              <strong>
                {report.analysis.integrityVerified === true
                  ? "Verified"
                  : report.analysis.integrityVerified === false
                  ? "Failed"
                  : "Unavailable"}
              </strong>
            </div>

            <div>
              <span>Custody Records</span>
              <strong>{report.custody.length}</strong>
            </div>
          </div>

          <div className="rp-buttons">
            <button
              className="rp-secondary"
              onClick={previewPDF}
            >
              <Eye size={18} />
              Preview PDF
            </button>

            <button
              className="rp-primary"
              onClick={downloadPDF}
            >
              <Download size={18} />
              Download PDF
            </button>
          </div>
        </section>
      )}

      {previewUrl && (
        <section className="rp-panel">
          <h2>PDF Report Preview</h2>

          <iframe
            className="rp-preview"
            src={previewUrl}
            title="Forensic Investigation Report"
          />
        </section>
      )}

      <div className="rp-warning">
        <AlertTriangle size={22} />
        <p>
          Reports use stored forensic results and experimental
          ML predictions. They do not establish file safety or
          legal authenticity.
        </p>
      </div>
    </div>
  );
}

export default Reports;