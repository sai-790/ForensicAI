import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Server,
  Database,
  BrainCircuit,
  ShieldCheck,
  RefreshCw,
  Monitor,
  Activity,
  AlertTriangle
} from "lucide-react";

import "./Settings.css";

export default function Settings() {
  const [backend, setBackend] = useState("Checking");
const [database, setDatabase] = useState("Checking");
const [forensicEngine, setForensicEngine] = useState("Checking");
const [checking, setChecking] = useState(false);
const [lastChecked, setLastChecked] = useState(null);

const checkSystem = async () => {
  setChecking(true);
  setBackend("Checking");
  setDatabase("Checking");
  setForensicEngine("Checking");

  try {
    const response = await fetch(
      "http://localhost:5000/api/health",
      { signal: AbortSignal.timeout(10000) }
    );

    if (!response.ok) {
      throw new Error("Health check failed");
    }

    const data = await response.json();

    setBackend(
      data.server === "online" ? "Online" : "Unknown"
    );

    setDatabase(
      data.database === "online"
        ? "Online"
        : data.database === "offline"
        ? "Offline"
        : "Unknown"
    );

    setForensicEngine(
      data.forensicEngine === "online"
        ? "Online"
        : data.forensicEngine === "offline"
        ? "Offline"
        : "Unknown"
    );

  } catch {
    setBackend("Offline");
    setDatabase("Unknown");
    setForensicEngine("Unknown");
  } finally {
    setChecking(false);
    setLastChecked(new Date().toLocaleString());
  }
};

  useEffect(() => {
    checkSystem();
  }, []);

  const systemInfo = [
    ["Application", "ForensicAI"],
    ["Application Version", "1.1.0"],
    ["Application Type", "Digital Forensic Investigation"],
    ["Frontend", "React + Vite"],
    ["Backend", "Node.js + Express.js"],
    ["Database", "MongoDB Atlas"],
    ["Forensic Engine", "Python + FastAPI"],
    ["Environment", "Local Development"]
  ];

  const modelInfo = [
    ["Algorithm", "Random Forest"],
    ["Dataset", "EMBER 2018"],
    ["Labeled Training Samples", "600,000"],
    ["Independent Test Samples", "200,000"],
    ["Number of Trees", "100"],
    ["Extracted Features", "15"],
    ["Test Accuracy", "91.02%"],
    ["Precision", "91.75%"],
    ["Recall", "90.16%"],
    ["F1 Score", "90.94%"],
    ["ROC AUC", "97.32%"],
    ["Model Status", "Experimental"]
  ];

  const configuration = [
    ["Frontend URL", "http://localhost:5173"],
    ["Backend URL", "http://localhost:5000"],
    ["Forensic Engine URL", "http://127.0.0.1:8000"],
    ["Maximum Upload Size", "50 MB"],
    ["Hash Algorithms", "MD5, SHA-1, SHA-256"],
    ["Analysis Method", "Static Analysis"],
    ["Report Format", "PDF"],
    ["Authentication", "Not Configured"],
    ["Custody Logging", "Enabled - Basic Audit Logs"]
  ];

  const renderTable = (items) => (
    <div className="st-table">
      {items.map(([label, value]) => (
        <div className="st-table-row" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );

  return (
    <div className="st-page">

      <div className="st-heading">
        <div>
          <h1>
            <SettingsIcon size={28} /> Settings
          </h1>
          <p>System configuration and application information</p>
        </div>

        <button
          className="st-button"
          onClick={checkSystem}
          disabled={checking}
        >
          <RefreshCw size={18} />
          {checking ? "Checking..." : "Refresh Status"}
        </button>
      </div>

      <div className="st-status-grid">

        <div className="st-status-card">
          <Monitor size={25} />
          <span>Frontend</span>
          <h2 className="st-online">Running</h2>
          <small>React + Vite</small>
        </div>

        <div className="st-status-card">
          <Server size={25} />
          <span>Backend API</span>
          <h2 className={
            backend === "Online"
              ? "st-online"
              : "st-neutral"
          }>
            {backend}
          </h2>
          <small>Port 5000</small>
        </div>

        <div className="st-status-card">
          <Database size={25} />
          <span>MongoDB Atlas</span>
          <h2 className="st-neutral">Configured</h2>
          <small>Cloud Database</small>
        </div>

        <div className="st-status-card">
          <Activity size={25} />
          <span>Forensic Engine</span>
          <h2 className="st-neutral">Configured</h2>
          <small>FastAPI - Port 8000</small>
        </div>

      </div>

      <p className="st-checked">
        Last API check: {lastChecked || "Pending"}
        {" | "}
        Database and engine connectivity are not independently checked.
      </p>

      <section className="st-panel">
        <h2>
          <Monitor size={22} />
          System Information
        </h2>
        {renderTable(systemInfo)}
      </section>

      <section className="st-panel">
        <h2>
          <BrainCircuit size={22} />
          Machine Learning Configuration
        </h2>
        {renderTable(modelInfo)}

        <p className="st-checked">
          Model metrics are from the held-out EMBER 2018
          test dataset, not live detection accuracy.
        </p>
      </section>

      <section className="st-panel">
        <h2>
          <SettingsIcon size={22} />
          Application Configuration
        </h2>
        {renderTable(configuration)}
      </section>

      <section className="st-panel">
        <h2>
          <ShieldCheck size={22} />
          Security and Privacy
        </h2>

        {renderTable([
          ["Evidence Hashing", "SHA-256"],
          ["Integrity Verification", "Enabled"],
          ["Chain of Custody", "Basic Audit History"],
          ["File Execution", "Not Performed"],
          ["User Authentication", "Pending"],
          ["Role-Based Access Control", "Pending"],
          ["Tamper-Resistant Audit Logs", "Pending"],
          ["Deployment Status", "Development Only"]
        ])}
      </section>

      <div className="st-warning">
        <AlertTriangle size={24} />
        <div>
          <strong>Experimental Research System</strong>
          <p>
            ForensicAI is a local digital forensics research
            application. Machine learning predictions do not
            establish file safety or legal authenticity.
            Authentication and additional security controls
            are required before public deployment.
          </p>
        </div>
      </div>

      <section className="st-panel st-about">
        <ShieldCheck size={45} />
        <h2>ForensicAI</h2>
        <p>AI-Powered Digital Forensics Platform</p>
        <p>Developed by Gondu Sai Santhosh</p>
        <small>Version 1.1.0 | 2026</small>
      </section>

    </div>
  );
}