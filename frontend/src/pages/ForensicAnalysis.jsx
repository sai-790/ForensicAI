
import { useState } from "react";
import {
  ScanSearch,
  ShieldCheck,
  FileText,
  Activity,
  History,
  RefreshCw,
  Fingerprint,
  AlertTriangle
} from "lucide-react";

import {
  analyzeEvidence,
  getAnalysisHistory
} from "../services/api";

import "./ForensicAnalysis.css";

function ForensicAnalysis({ evidence = [], onRefresh }) {
  const [selectedId, setSelectedId] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selected = evidence.find(
    (item) => item._id === selectedId
  );

  const selectEvidence = (id) => {
    setSelectedId(id);
    setResult(null);
    setHistory([]);
    setError("");
  };

  const runAnalysis = async () => {
    if (!selectedId) return;

    setLoading(true);
    setError("");

    try {
      const response = await analyzeEvidence(selectedId);

      if (!response.success) {
        throw new Error(
          response.message || "Analysis failed"
        );
      }

      setResult(response.data);

      if (onRefresh) await onRefresh();

      const saved = await getAnalysisHistory(selectedId);
      setHistory(saved.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Analysis failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    if (!selectedId) return;

    setLoading(true);
    setError("");

    try {
      const response = await getAnalysisHistory(selectedId);
      const records = response.data || [];

      setHistory(records);

      if (records.length > 0) {
        setResult(records[0].result);
      } else {
        setResult(null);
        setError("No previous analysis records found.");
      }
    } catch (err) {
      setError(err.message || "Unable to load history");
    } finally {
      setLoading(false);
    }
  };

  const file = result?.file_analysis;
  const risk = result?.risk_analysis;
  const integrity = result?.integrity_analysis;
  const ml = result?.ml_analysis;
  const entropy = file?.entropy_analysis;
  const signature = file?.signature_analysis;

 const verified = integrity?.integrity_verified;

  return (
    <div className="fa-page">
      <div className="fa-heading">
        <div>
          <h1>Forensic Analysis</h1>
          <p>
            Digital evidence examination and forensic investigation
          </p>
        </div>

        <ScanSearch size={38} />
      </div>

      <div className="fa-panel">
        <h2>
          <FileText size={20} />
          Select Digital Evidence
        </h2>

        <select
          value={selectedId}
          disabled={loading}
          onChange={(e) => selectEvidence(e.target.value)}
        >
          <option value="">Select evidence file</option>

          {evidence.map((item) => (
            <option key={item._id} value={item._id}>
              {item.originalName} — {item.status}
            </option>
          ))}
        </select>

        {selected && (
          <div className="fa-file-info">
            <p>File: {selected.originalName}</p>
            <p>Size: {selected.fileSize} bytes</p>
            <p>Status: {selected.status}</p>
          </div>
        )}

        <div className="fa-buttons">
          <button
            className="fa-primary"
            disabled={!selectedId || loading}
            onClick={runAnalysis}
          >
            <ScanSearch size={18} />
            {loading ? "Processing..." : "Run Forensic Analysis"}
          </button>

          <button
            className="fa-secondary"
            disabled={!selectedId || loading}
            onClick={loadHistory}
          >
            <History size={18} />
            Load Analysis History
          </button>
        </div>

        {error && (
          <div className="fa-warning">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}
      </div>

      {loading && (
        <div className="fa-panel fa-loading">
          <RefreshCw size={30} />
          <p>Processing forensic evidence...</p>
        </div>
      )}

      {!result && !loading && (
        <div className="fa-panel fa-empty">
          <ScanSearch size={55} />
          <h2>Ready for Investigation</h2>
          <p>
            Select evidence and run analysis to view results.
          </p>
        </div>
      )}

      {result && (
        <>
          <div className="fa-grid">
            <div className="fa-stat">
              <ShieldCheck size={25} />
              <span>File Integrity</span>
              <strong>
                {verified === true
                  ? "Verified"
                  : verified === false
                  ? "Failed"
                  : "Unavailable"}
              </strong>
            </div>

            <div className="fa-stat">
              <Activity size={25} />
              <span>Risk Score</span>
              <strong>
                {risk?.risk_score ?? "N/A"}/100
              </strong>
              <small>{risk?.risk_level}</small>
            </div>

            <div className="fa-stat">
              <Fingerprint size={25} />
              <span>File Entropy</span>
              <strong>{entropy?.entropy ?? "N/A"}</strong>
              <small>{entropy?.entropy_level}</small>
            </div>

            <div className="fa-stat">
              <ScanSearch size={25} />
              <span>ML Prediction</span>
              <strong>{ml?.prediction || "Unavailable"}</strong>
            </div>
          </div>

          <div className="fa-panel">
            <h2>Cryptographic Hashes</h2>

            {Object.entries(file?.hashes || {}).map(
              ([name, value]) => (
                <div className="fa-detail" key={name}>
                  <span>{name.toUpperCase()}</span>
                  <code>{value}</code>
                </div>
              )
            )}
          </div>

          <div className="fa-panel">
            <h2>File Signature Analysis</h2>

            <div className="fa-detail">
              <span>Detected File Type</span>
              <strong>
                {signature?.detected_type || "Unknown"}
              </strong>
            </div>

            <div className="fa-detail">
              <span>Extension Match</span>
              <strong>
                {signature?.extension_match === true
                  ? "Matched"
                  : signature?.extension_match === false
                  ? "Mismatch"
                  : "Unknown"}
              </strong>
            </div>

            <div className="fa-detail">
              <span>Magic Bytes</span>
              <code>{signature?.magic_bytes || "N/A"}</code>
            </div>
          </div>

          <div className="fa-panel">
            <h2>Risk Assessment</h2>

            {(risk?.reasons || []).map((reason, index) => (
              <div className="fa-warning" key={index}>
                {reason}
              </div>
            ))}

            {(result.warnings || []).map((warning, index) => (
              <div className="fa-warning" key={index}>
                {warning}
              </div>
            ))}
          </div>

          <div className="fa-panel">
            <h2>Detailed Forensic Data</h2>

            {[
              ["File Metadata", file?.metadata],
              ["Image Analysis", result.image_analysis],
              ["PDF Analysis", result.pdf_analysis],
              ["Machine Learning Analysis", ml],
              ["Complete Analysis Data", result]
            ].map(([label, data]) => (
              <details key={label}>
                <summary>{label}</summary>
                <pre>{JSON.stringify(data, null, 2)}</pre>
              </details>
            ))}
          </div>
        </>
      )}

      {history.length > 0 && (
        <div className="fa-panel">
          <h2>
            <History size={20} />
            Analysis History ({history.length})
          </h2>

          <div className="fa-table-wrap">
            <table className="fa-table">
              <thead>
                <tr>
                  <th>Analysis Date</th>
                  <th>Risk Score</th>
                  <th>Risk Level</th>
                  <th>Integrity</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {history.map((record) => (
                  <tr key={record._id}>
                    <td>
                      {new Date(
                        record.analyzedAt
                      ).toLocaleString()}
                    </td>

                    <td>{record.riskScore}/100</td>
                    <td>{record.riskLevel}</td>

                    <td>
                      {record.integrityVerified === true
                        ? "Verified"
                        : record.integrityVerified === false
                        ? "Failed"
                        : "Unknown"}
                    </td>

                    <td>
                      <button
                        className="fa-secondary"
                        disabled={loading}
                        onClick={() => setResult(record.result)}
                      >
                        View Result
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="fa-disclaimer">
        ForensicAI provides static forensic analysis and experimental
        ML predictions. Results do not establish file safety.
      </p>
    </div>
  );
}

export default ForensicAnalysis;
