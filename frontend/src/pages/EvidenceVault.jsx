
import { useState } from "react";
import {
  Database,
  UploadCloud,
  FileCheck,
  Clock,
  Search,
  Eye,
  ScanSearch,
  X,
  FileText,
  ShieldCheck,
  History,
} from "lucide-react";

import {
  uploadEvidence,
  analyzeEvidence,
  getAnalysisHistory,
  getCustodyHistory,
} from "../services/api";

import "./EvidenceVault.css";

function EvidenceVault({
  cases = [],
  evidence = [],
  onRefresh,
}) {
  const [showUpload, setShowUpload] = useState(false);
  const [caseId, setCaseId] = useState("");
  const [file, setFile] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(null);
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [custody, setCustody] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [viewing, setViewing] = useState(false);

  const analyzedCount = evidence.filter(
    (item) => item.status === "Analyzed"
  ).length;

  const filteredEvidence = evidence.filter((item) => {
    const matchesSearch = [
      item.originalName,
      item.sha256,
      item.fileType,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase().trim());

    const matchesStatus =
      statusFilter === "All" ||
      item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getError = (err) =>
    err.response?.data?.message ||
    err.message ||
    "Request failed.";

  const handleUpload = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!caseId || !file) {
      setError("Select an investigation case and file.");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("Maximum file size is 50 MB.");
      return;
    }

    setUploading(true);

    try {
      const response = await uploadEvidence(caseId, file);

      if (!response.success) {
        throw new Error(response.message);
      }

      setSuccess(
        response.message || "Evidence uploaded successfully."
      );

      setFile(null);
      setCaseId("");
      setShowUpload(false);

      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(getError(err));
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async (item) => {
    setAnalyzing(item._id);
    setError("");
    setSuccess("");
    setAnalysis(null);
    setCustody(null);

    try {
      const response = await analyzeEvidence(item._id);

      if (!response.success) {
        throw new Error(response.message);
      }

      setAnalysis(response.data);
      setSuccess("Forensic analysis completed and saved.");

      if (onRefresh) await onRefresh();
    } catch (err) {
      setError(getError(err));
    } finally {
      setAnalyzing(null);
    }
  };

  const handleHistory = async (item) => {
    setViewing(true);
    setError("");
    setAnalysis(null);
    setCustody(null);

    try {
      const response = await getAnalysisHistory(item._id);

      if (!response.success) {
        throw new Error(response.message);
      }

      if (!response.data?.length) {
        setError("No saved analysis found for this file.");
        return;
      }

      setAnalysis(response.data[0].result);
    } catch (err) {
      setError(getError(err));
    } finally {
      setViewing(false);
    }
  };

  const handleCustody = async (item) => {
    setViewing(true);
    setError("");
    setCustody(null);
    setAnalysis(null);

    try {
      const response = await getCustodyHistory(item._id);

      if (!response.success) {
        throw new Error(response.message);
      }

      setCustody(response);
    } catch (err) {
      setError(getError(err));
    } finally {
      setViewing(false);
    }
  };

  const formatSize = (bytes) =>
    bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
      : `${(bytes / 1024).toFixed(2)} KB`;

  const getCaseTitle = (id) => {
    const value = typeof id === "object" ? id?._id : id;

    return (
      cases.find((item) => item._id === value)?.title ||
      "Unknown Case"
    );
  };

  const fileAnalysis = analysis?.file_analysis;
  const ml = analysis?.ml_analysis;
  const risk = analysis?.risk_analysis;
  const integrity = analysis?.integrity_analysis;

  return (
    <div className="ev-page">
      <section className="ev-heading">
        <div>
          <h2>Digital Evidence Vault</h2>
          <p>
            Upload, preserve and analyze digital evidence.
          </p>
        </div>

        <button
          className="ev-primary"
          onClick={() => {
            setError("");
            setSuccess("");
            setShowUpload(true);
          }}
        >
          <UploadCloud size={19} />
          Upload Evidence
        </button>
      </section>

      {success && (
        <div className="ev-success">{success}</div>
      )}

      {error && !showUpload && (
        <div className="error-message">{error}</div>
      )}

      <section className="ev-stats">
        {[
          ["Total Evidence", evidence.length, Database],
          ["Analyzed Evidence", analyzedCount, FileCheck],
          [
            "Pending Analysis",
            evidence.length - analyzedCount,
            Clock,
          ],
        ].map(([label, value, Icon]) => (
          <div className="ev-stat" key={label}>
            <Icon size={24} />
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </section>

      <section className="panel">
        <div className="ev-toolbar">
          <div className="ev-search">
            <Search size={18} />
            <input
              placeholder="Search evidence..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Uploaded">Uploaded</option>
            <option value="Analyzing">Analyzing</option>
            <option value="Analyzed">Analyzed</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>File Name</th>
                <th>Investigation Case</th>
                <th>Size</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEvidence.map((item) => (
                <tr key={item._id}>
                  <td>
                    <div className="ev-file-name">
                      <FileText size={18} />
                      {item.originalName}
                    </div>
                  </td>

                  <td>{getCaseTitle(item.caseId)}</td>
                  <td>{formatSize(item.fileSize)}</td>

                  <td>
                    <span
                      className={`tag ${
                        item.status === "Analyzed"
                          ? "green"
                          : "neutral"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <div className="ev-actions">
                      <button
                        title="View file details"
                        onClick={() => setSelectedEvidence(item)}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        title="Run forensic analysis"
                        disabled={Boolean(analyzing) || viewing}
                        onClick={() => handleAnalyze(item)}
                      >
                        <ScanSearch size={16} />
                        {analyzing === item._id
                          ? "Analyzing..."
                          : "Analyze"}
                      </button>

                      <button
                        title="View saved analysis"
                        disabled={viewing || Boolean(analyzing)}
                        onClick={() => handleHistory(item)}
                      >
                        <FileCheck size={16} />
                      </button>

                      <button
                        title="Chain of custody"
                        disabled={viewing || Boolean(analyzing)}
                        onClick={() => handleCustody(item)}
                      >
                        <History size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredEvidence.length === 0 && (
                <tr>
                  <td colSpan="5">No matching evidence found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showUpload && (
        <div className="ev-overlay">
          <section className="ev-modal">
            <div className="ev-modal-header">
              <h2>Upload Digital Evidence</h2>

              <button
                className="ev-close"
                disabled={uploading}
                onClick={() => {
                  setShowUpload(false);
                  setError("");
                }}
              >
                <X />
              </button>
            </div>

            {error && (
              <div className="error-message">{error}</div>
            )}

            <form onSubmit={handleUpload}>
              <label>
                Investigation Case *
                <select
                  value={caseId}
                  onChange={(e) => setCaseId(e.target.value)}
                  required
                >
                  <option value="">Select investigation case</option>

                  {cases.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="ev-upload-area">
                <UploadCloud size={45} />
                <strong>
                  {file ? file.name : "Choose Evidence File"}
                </strong>

                <span>
                  {file
                    ? formatSize(file.size)
                    : "Maximum file size: 50 MB"}
                </span>

                <input
                  type="file"
                  onChange={(e) =>
                    setFile(e.target.files?.[0] || null)
                  }
                  required
                />
              </label>

              <p className="warning-note">
                Only upload authorized, trusted test files.
                SHA-256 and metadata will be generated automatically.
              </p>

              <button
                type="submit"
                className="ev-primary"
                disabled={uploading || !file || !caseId}
              >
                <UploadCloud size={18} />
                {uploading ? "Uploading..." : "Upload Evidence"}
              </button>
            </form>
          </section>
        </div>
      )}

      {selectedEvidence && (
        <div className="ev-overlay">
          <section className="ev-modal">
            <div className="ev-modal-header">
              <h2>Evidence Details</h2>
              <button
                className="ev-close"
                onClick={() => setSelectedEvidence(null)}
              >
                <X />
              </button>
            </div>

            {[
              ["Evidence ID", selectedEvidence._id],
              ["File Name", selectedEvidence.originalName],
              ["File Type", selectedEvidence.fileType],
              ["File Size", formatSize(selectedEvidence.fileSize)],
              ["Case", getCaseTitle(selectedEvidence.caseId)],
              ["Status", selectedEvidence.status],
              ["SHA-256", selectedEvidence.sha256],
              [
                "Uploaded At",
                new Date(
                  selectedEvidence.uploadedAt ||
                  selectedEvidence.createdAt
                ).toLocaleString(),
              ],
            ].map(([label, value]) => (
              <div className="ev-detail" key={label}>
                <span>{label}</span>
                <strong>{value || "Unavailable"}</strong>
              </div>
            ))}

            <h3 className="ev-subtitle">Extracted Metadata</h3>

            <pre className="ev-json">
              {JSON.stringify(
                selectedEvidence.metadata || {},
                null,
                2
              )}
            </pre>
          </section>
        </div>
      )}

      {analysis && (
        <div className="ev-overlay">
          <section className="ev-modal ev-wide">
            <div className="ev-modal-header">
              <h2>Forensic Analysis Results</h2>
              <button
                className="ev-close"
                onClick={() => setAnalysis(null)}
              >
                <X />
              </button>
            </div>

            <p className="ev-muted">
              {fileAnalysis?.metadata?.file_name}
            </p>

            <div className="ev-result-grid">
              <div className="ev-result-card">
                <ShieldCheck size={24} />
                <span>File Integrity</span>
                <strong>
                  {integrity?.integrity_verified === true
                    ? "Verified"
                    : integrity?.integrity_verified === false
                    ? "Failed"
                    : "Unavailable"}
                </strong>
              </div>

              <div className="ev-result-card">
                <span>Risk Score</span>
                <strong>
                  {risk?.risk_score ?? "—"}/100
                </strong>
                <span>{risk?.risk_level}</span>
              </div>

              <div className="ev-result-card">
                <span>ML Prediction</span>
                <strong>
                  {ml?.prediction || "Not Available"}
                </strong>
              </div>

              <div className="ev-result-card">
                <span>File Entropy</span>
                <strong>
                  {fileAnalysis?.entropy_analysis?.entropy ?? "—"}
                </strong>
                <span>
                  {fileAnalysis?.entropy_analysis?.entropy_level}
                </span>
              </div>
            </div>

            <h3 className="ev-subtitle">Cryptographic Hashes</h3>

            {Object.entries(fileAnalysis?.hashes || {}).map(
              ([label, value]) => (
                <div className="ev-detail" key={label}>
                  <span>{label.toUpperCase()}</span>
                  <strong>{value}</strong>
                </div>
              )
            )}

            <h3 className="ev-subtitle">File Signature</h3>

            <div className="ev-detail">
              <span>Detected File Type</span>
              <strong>
                {fileAnalysis?.signature_analysis?.detected_type}
              </strong>
            </div>

            <div className="ev-detail">
              <span>Extension Match</span>
              <strong>
                {fileAnalysis?.signature_analysis?.extension_match === true
                  ? "Matched"
                  : fileAnalysis?.signature_analysis?.extension_match === false
                  ? "Mismatch"
                  : "Unknown"}
              </strong>
            </div>

            <h3 className="ev-subtitle">
              Machine Learning Analysis
            </h3>

            {ml?.success ? (
              <>
                <div className="ev-detail">
                  <span>Algorithm</span>
                  <strong>{ml.algorithm}</strong>
                </div>

                <div className="ev-detail">
                  <span>Benign Score</span>
                  <strong>{ml.benign_score}%</strong>
                </div>

                <div className="ev-score-track">
                  <div
                    className="ev-benign-bar"
                    style={{ width: `${ml.benign_score}%` }}
                  />
                </div>

                <div className="ev-detail">
                  <span>Malicious Score</span>
                  <strong>{ml.malicious_score}%</strong>
                </div>

                <div className="ev-score-track">
                  <div
                    className="ev-malicious-bar"
                    style={{ width: `${ml.malicious_score}%` }}
                  />
                </div>

                <p className="warning-note">
                  {ml.warning ||
                    "Experimental ML prediction. Not proof of file safety."}
                </p>
              </>
            ) : (
              <p className="ev-muted">
                {ml?.reason || ml?.error || "ML analysis unavailable."}
              </p>
            )}

            <h3 className="ev-subtitle">Risk Indicators</h3>

            {(risk?.reasons || []).map((reason, index) => (
              <p className="ev-risk-reason" key={index}>
                {reason}
              </p>
            ))}

            {(analysis.warnings || []).map((warning, index) => (
              <p className="warning-note" key={index}>
                {warning}
              </p>
            ))}

            <details className="ev-raw">
              <summary>View Complete Analysis Data</summary>
              <pre className="ev-json">
                {JSON.stringify(analysis, null, 2)}
              </pre>
            </details>
          </section>
        </div>
      )}

      {custody && (
        <div className="ev-overlay">
          <section className="ev-modal">
            <div className="ev-modal-header">
              <h2>Chain of Custody</h2>

              <button
                className="ev-close"
                onClick={() => setCustody(null)}
              >
                <X />
              </button>
            </div>

            <p className="ev-muted">{custody.fileName}</p>

            <p className="ev-muted">
              Total Records: {custody.total}
            </p>

            <div className="ev-timeline">
              {(custody.history || []).map((log) => (
                <div className="ev-timeline-item" key={log._id}>
                  <div className="ev-timeline-dot" />
                  <strong>{log.action}</strong>
                  <p>{log.description}</p>
                  <span>
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                  <span>Performed by: {log.performedBy}</span>
                </div>
              ))}

              {!custody.history?.length && (
                <p>No custody records available.</p>
              )}
            </div>

            <p className="warning-note">
              Local audit history. Authenticated actors and
              tamper-resistant logging are not yet implemented.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}

export default EvidenceVault;
