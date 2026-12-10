
import { useState } from "react";
import {
  FolderOpen,
  Plus,
  Search,
  X,
  Eye,
  ClipboardList,
} from "lucide-react";

import { createCase, updateCase } from "../services/api";
import "./CaseManagement.css";

const initialForm = {
  title: "",
  description: "",
  investigator: "",
  category: "Digital Forensics",
  priority: "Medium",
  status: "Open",
};

function CaseManagement({ cases = [], onRefresh, user }) {
  const [form, setForm] = useState({ ...initialForm });
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedCase, setSelectedCase] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await createCase({
        ...form,
        title: form.title.trim(),
        investigator: form.investigator.trim(),
        description: form.description.trim(),
      });

      if (!response.success) {
        throw new Error(
          response.message || "Case creation failed"
        );
      }

      setSuccess("Investigation case created successfully.");
      setForm({ ...initialForm });
      setShowForm(false);

      if (onRefresh) {
        await onRefresh();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to create case."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isAdmin = user?.role === "admin";

  const handleCloseCase = async () => {
    if (!isAdmin || !selectedCase || submitting) return;

    if (!window.confirm("Close this investigation case? Evidence will be preserved.")) {
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await updateCase(
        selectedCase._id,
        { status: "Closed" }
      );

      if (!response.success) {
        throw new Error("Unable to close case");
      }

      setSelectedCase(null);
      setSuccess("Case closed. All forensic records preserved.");

      if (onRefresh) await onRefresh();
    } catch (err) {
      setSelectedCase(null);
      setError(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCases = cases.filter((item) => {
    const keyword = search.toLowerCase().trim();

    const searchableText = [
      item.title,
      item.caseId,
      item.investigator,
      item.category,
    ].join(" ").toLowerCase();

    const matchesSearch = searchableText.includes(keyword);

    const matchesStatus =
      statusFilter === "All" ||
      item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="case-page">
      <section className="case-heading">
        <div>
          <h2>Investigation Cases</h2>
          <p>
            Create and manage digital forensic investigations.
          </p>
        </div>

        <button
          className="case-primary-button"
          onClick={() => {
            setError("");
            setSuccess("");
            setShowForm(true);
          }}
        >
          <Plus size={19} />
          New Case
        </button>
      </section>

      {success && (
        <div className="case-success">{success}</div>
      )}

      {error && !showForm && (
        <div className="error-message">{error}</div>
      )}

      <section className="case-stats">
        <div className="case-stat">
          <FolderOpen size={23} />
          <span>Total Cases</span>
          <strong>{cases.length}</strong>
        </div>

        <div className="case-stat">
          <ClipboardList size={23} />
          <span>Open Cases</span>
          <strong>
            {cases.filter((c) => c.status === "Open").length}
          </strong>
        </div>

        <div className="case-stat">
          <ClipboardList size={23} />
          <span>In Progress</span>
          <strong>
            {cases.filter((c) => c.status === "In Progress").length}
          </strong>
        </div>

        <div className="case-stat">
          <FolderOpen size={23} />
          <span>Closed Cases</span>
          <strong>
            {cases.filter((c) => c.status === "Closed").length}
          </strong>
        </div>
      </section>

      <section className="panel">
        <div className="case-toolbar">
          <div className="case-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search cases..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Case ID</th>
                <th>Case Title</th>
                <th>Investigator</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredCases.map((item) => (
                <tr key={item._id}>
                  <td
                    className="case-id"
                    title={item.caseId}
                  >
                    {item.caseId?.slice(0, 18)}...
                  </td>

                  <td>{item.title}</td>
                  <td>{item.investigator}</td>

                  <td>
                    <span
                      className={`case-badge priority-${item.priority?.toLowerCase()}`}
                    >
                      {item.priority}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`case-badge ${
                        item.status === "Open"
                          ? "case-open"
                          : item.status === "Closed"
                          ? "case-closed"
                          : "case-progress"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="case-view-button"
                      onClick={() => setSelectedCase(item)}
                    >
                      <Eye size={17} />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCases.length === 0 && (
                <tr>
                  <td colSpan="6">No matching cases found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="case-modal-overlay">
          <section
            className="case-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-case-title"
          >
            <div className="case-modal-header">
              <h2 id="new-case-title">Create Investigation Case</h2>

              <button
                className="case-close-button"
                disabled={submitting}
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                <X size={23} />
              </button>
            </div>

            {error && (
              <div className="error-message">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
              <label>
                Case Title *
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter investigation title"
                  required
                />
              </label>

              <label>
                Investigator Name *
                <input
                  name="investigator"
                  value={form.investigator}
                  onChange={handleChange}
                  placeholder="Enter investigator name"
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the investigation..."
                  rows={4}
                />
              </label>

              <label>
                Case Category
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option>Digital Forensics</option>
                  <option>Malware Investigation</option>
                  <option>Cybercrime Investigation</option>
                  <option>Data Breach</option>
                  <option>Incident Response</option>
                  <option>File Integrity Investigation</option>
                </select>
              </label>

              <div className="case-form-grid">
                <label>
                  Priority
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </label>

                <label>
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Closed</option>
                  </select>
                </label>
              </div>

              <div className="case-modal-actions">
                <button
                  type="button"
                  className="case-secondary-button"
                  disabled={submitting}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="case-primary-button"
                  disabled={
                    submitting ||
                    !form.title.trim() ||
                    !form.investigator.trim()
                  }
                >
                  {submitting ? "Creating..." : "Create Case"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedCase && (
        <div className="case-modal-overlay">
          <section
            className="case-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-details-title"
          >
            <div className="case-modal-header">
              <h2 id="case-details-title">Case Details</h2>

              <button
                className="case-close-button"
                onClick={() => setSelectedCase(null)}
                aria-label="Close"
              >
                <X size={23} />
              </button>
            </div>

            {[
              ["Case ID", selectedCase.caseId],
              ["Title", selectedCase.title],
              ["Investigator", selectedCase.investigator],
              ["Category", selectedCase.category],
              ["Priority", selectedCase.priority],
              ["Status", selectedCase.status],
              [
                "Created At",
                new Date(selectedCase.createdAt).toLocaleString(),
              ],
              [
                "Description",
                selectedCase.description || "No description",
              ],
            ].map(([label, value]) => (
              <div className="case-detail-row" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}

            <div className="case-modal-actions">
              {isAdmin && selectedCase.status !== "Closed" && (
                <button
                  className="case-secondary-button"
                  disabled={submitting}
                  onClick={handleCloseCase}
                >
                  {submitting ? "Closing..." : "Close Case"}
                </button>
              )}

              <button
                className="case-primary-button"
                onClick={() => setSelectedCase(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default CaseManagement;
