import { useState } from "react";
import {
  History,
  ShieldCheck,
  ShieldAlert,
  UploadCloud,
  ScanSearch,
  Clock,
  Database,
  RefreshCw,
  FileText,
  User,
  AlertTriangle,
} from "lucide-react";

import { getCustodyHistory } from "../services/api";
import "./ChainOfCustody.css";

function ChainOfCustody({ evidence = [] }) {
  const [selectedId, setSelectedId] = useState("");
  const [custody, setCustody] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedEvidence = evidence.find(
    (item) => item._id === selectedId
  );

  const records = custody?.history || [];

  const verifiedCount = records.filter(
    (item) => item.action === "INTEGRITY_VERIFIED"
  ).length;

  const failedCount = records.filter(
    (item) => item.action === "INTEGRITY_FAILED"
  ).length;

  const analyzedCount = records.filter(
    (item) => item.action === "ANALYZED"
  ).length;

  const loadCustody = async () => {
    if (!selectedId) {
      setError("Please select an evidence file.");
      return;
    }

    setLoading(true);
    setError("");
    setCustody(null);

    try {
      const response = await getCustodyHistory(selectedId);

      if (!response.success) {
        throw new Error(
          response.message || "Unable to load custody history."
        );
      }

      setCustody(response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load custody records."
      );
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case "UPLOADED":
        return <UploadCloud size={22} />;

      case "INTEGRITY_VERIFIED":
        return <ShieldCheck size={22} />;

      case "INTEGRITY_FAILED":
        return <ShieldAlert size={22} />;

      case "ANALYZED":
        return <ScanSearch size={22} />;

      case "REPORT_GENERATED":
        return <FileText size={22} />;

      default:
        return <History size={22} />;
    }
  };

  const formatDate = (value) => {
    if (!value) return "Unavailable";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Unavailable"
      : date.toLocaleString();
  };

  return (
    <div className="coc-page">
      <div className="coc-heading">
        <div>
          <h1>Chain of Custody</h1>
          <p>
            Digital evidence activity tracking and audit history
          </p>
        </div>

        <div className="coc-label">
          <History size={18} />
          Evidence Audit Trail
        </div>
      </div>

      <div className="coc-panel">
        <h3>
          <Database size={20} />
          Select Digital Evidence
        </h3>

        <select
          className="coc-select"
          value={selectedId}
          disabled={loading}
          onChange={(event) => {
            setSelectedId(event.target.value);
            setCustody(null);
            setError("");
          }}
        >
          <option value="">Select evidence file</option>

          {evidence.map((item) => (
            <option key={item._id} value={item._id}>
              {item.originalName} — {item.status}
            </option>
          ))}
        </select>

        {selectedEvidence && (
          <div className="coc-file-info">
            <p>
              <strong>File:</strong>{" "}
              {selectedEvidence.originalName}
            </p>

            <p>
              <strong>Evidence ID:</strong>{" "}
              {selectedEvidence._id}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {selectedEvidence.status}
            </p>
          </div>
        )}

        <button
          className="coc-button"
          onClick={loadCustody}
          disabled={loading || !selectedId}
        >
          <RefreshCw
            size={18}
            className={loading ? "coc-spin" : ""}
          />

          {loading ? "Loading..." : "Load Custody History"}
        </button>

        {error && (
          <div className="coc-error">{error}</div>
        )}
      </div>

      {custody && (
        <>
          <div className="coc-stats">
            <div className="coc-stat">
              <History size={23} />
              <span>Total Records</span>
              <strong>{records.length}</strong>
            </div>

            <div className="coc-stat">
              <ShieldCheck size={23} />
              <span>Integrity Verified</span>
              <strong>{verifiedCount}</strong>
            </div>

            <div className="coc-stat coc-danger">
              <ShieldAlert size={23} />
              <span>Integrity Failures</span>
              <strong>{failedCount}</strong>
            </div>

            <div className="coc-stat">
              <ScanSearch size={23} />
              <span>Analysis Events</span>
              <strong>{analyzedCount}</strong>
            </div>
          </div>

          <div className="coc-panel">
            <h3>
              <ShieldCheck size={20} />
              Evidence Identification
            </h3>

            <div className="coc-detail">
              <span>Evidence ID</span>
              <strong>{custody.evidenceId}</strong>
            </div>

            <div className="coc-detail">
              <span>File Name</span>
              <strong>
                {selectedEvidence?.originalName ||
                  custody.fileName}
              </strong>
            </div>

            <div className="coc-detail">
              <span>Recorded SHA-256 Hash</span>
              <strong className="coc-hash">
                {custody.sha256 || "Unavailable"}
              </strong>
            </div>
          </div>

          <div className="coc-panel">
            <h3>
              <History size={20} />
              Evidence Activity Timeline
            </h3>

            {records.length === 0 ? (
              <div className="coc-empty">
                <History size={40} />
                <h3>No custody records found</h3>
                <p>
                  This evidence may have been uploaded before
                  custody logging was implemented.
                </p>
              </div>
            ) : (
              <div className="coc-timeline">
                {records.map((record, index) => (
                  <div
                    className={`coc-event ${
                      record.action === "INTEGRITY_FAILED"
                        ? "coc-event-failed"
                        : ""
                    }`}
                    key={record._id || index}
                  >
                    <div className="coc-event-icon">
                      {getActionIcon(record.action)}
                    </div>

                    <div className="coc-event-content">
                      <h4>
                        {record.action.replace(/_/g, " ")}
                      </h4>

                      <p>{record.description}</p>

                      <div className="coc-event-meta">
                        <span>
                          <Clock size={15} />
                          {formatDate(record.timestamp)}
                        </span>

                        <span>
                          <User size={15} />
                          {record.performedBy || "Unknown actor"}
                        </span>
                      </div>

                      {record.sha256 && (
                        <details className="coc-event-hash">
                          <summary>Recorded SHA-256</summary>
                          <p>{record.sha256}</p>
                        </details>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {!custody && !loading && (
        <div className="coc-panel coc-empty">
          <History size={48} />
          <h3>Evidence Custody History</h3>
          <p>
            Select an evidence file and load its recorded
            activity timeline.
          </p>
        </div>
      )}

      <div className="coc-warning">
        <AlertTriangle size={23} />

        <p>
          This module provides local evidence audit history.
          Authenticated actors, immutable records and
          tamper-resistant logging are not yet implemented.
          Recorded events do not independently establish
          legal chain of custody.
        </p>
      </div>
    </div>
  );
}

export default ChainOfCustody;