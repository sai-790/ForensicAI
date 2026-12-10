import { setAuthToken, clearAuthToken } from "./services/api";
import { useEffect, useState } from "react";

import {
  ShieldCheck,
  LayoutDashboard,
  FolderOpen,
  Database,
  ScanSearch,
  BrainCircuit,
  History,
  FileText,
  Settings,
  Activity,
  RefreshCw,
  LogOut,
  Server,
  Menu,
  X
} from "lucide-react";

import Login from "./pages/Login";
import CaseManagement from "./pages/CaseManagement";
import EvidenceVault from "./pages/EvidenceVault";
import ForensicAnalysis from "./pages/ForensicAnalysis";
import MalwareDetection from "./pages/MalwareDetection";
import ChainOfCustody from "./pages/ChainOfCustody";
import Reports from "./pages/Reports";
import SettingsPage from "./pages/Settings";

import {
  getHealth,
  getCases,
  getEvidence
} from "./services/api";

import "./App.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Case Management", icon: FolderOpen },
  { name: "Evidence Vault", icon: Database },
  { name: "Forensic Analysis", icon: ScanSearch },
  { name: "Malware Detection", icon: BrainCircuit },
  { name: "Chain of Custody", icon: History },
  { name: "Reports", icon: FileText },
  { name: "Settings", icon: Settings }
];

const panelStyle = {
  background: "#101b2d",
  border: "1px solid #26384e",
  borderRadius: "12px",
  padding: "22px",
  color: "#e2e8f0"
};

function extractList(response, key) {
  const body = response?.data ?? response;

  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.[key])) return body[key];
  if (Array.isArray(body?.data)) return body.data;

  return [];
}

function Dashboard({ onLogout, user }) {
  const [activePage, setActivePage] = useState("Dashboard");
  const [cases, setCases] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [online, setOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      getHealth(),
      getCases(),
      getEvidence()
    ]);

    setOnline(results[0].status === "fulfilled");

    if (results[1].status === "fulfilled") {
      setCases(extractList(results[1].value, "cases"));
    }

    if (results[2].status === "fulfilled") {
      setEvidence(extractList(results[2].value, "evidence"));
    }

    if (results.some((result) => result.status === "rejected")) {
      setError("Some system services could not be reached.");
    }

    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const analyzedEvidence = evidence.filter(
    (item) => item.status === "Analyzed"
  ).length;

  const openCases = cases.filter(
    (item) => item.status !== "Closed"
  ).length;

  const statistics = [
    {
      title: "Total Cases",
      value: cases.length,
      icon: FolderOpen,
      color: "#22d3ee"
    },
    {
      title: "Evidence Files",
      value: evidence.length,
      icon: Database,
      color: "#818cf8"
    },
    {
      title: "Analyzed Evidence",
      value: analyzedEvidence,
      icon: ScanSearch,
      color: "#34d399"
    },
    {
      title: "Active Cases",
      value: openCases,
      icon: Activity,
      color: "#fbbf24"
    }
  ];

  const metrics = [
    { name: "Accuracy", value: 91.02 },
    { name: "Precision", value: 91.75 },
    { name: "Recall", value: 90.16 },
    { name: "F1 Score", value: 90.94 },
    { name: "ROC AUC", value: 97.32 }
  ];

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#080f1d",
        color: "#e2e8f0"
      }}
    >
      {sidebarOpen && (
        <aside
          style={{
            width: "245px",
            flexShrink: 0,
            background: "#0d1728",
            borderRight: "1px solid #26384e",
            padding: "22px 14px",
            display: "flex",
            flexDirection: "column"
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "35px"
            }}
          >
            <ShieldCheck size={36} color="#22d3ee" />

            <div>
              <h2 style={{ margin: 0, color: "#22d3ee" }}>
                ForensicAI
              </h2>

              <small style={{ color: "#94a3b8" }}>
                Digital Forensics
              </small>
            </div>
          </div>

          <nav
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            }}
          >
            {navigation.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => setActivePage(name)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "13px",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  textAlign: "left",
                  background:
                    activePage === name
                      ? "#164052"
                      : "transparent",
                  color:
                    activePage === name
                      ? "#22d3ee"
                      : "#94a3b8"
                }}
              >
                <Icon size={20} />
                {name}
              </button>
            ))}
          </nav>

          <div style={{ marginTop: "auto", paddingTop: "30px" }}>
            <p style={{ color: online ? "#34d399" : "#f87171" }}>
              Backend {online ? "Online" : "Offline"}
            </p>

            <small style={{ color: "#64748b" }}>
              ForensicAI v1.1.0
            </small>

            <hr
              style={{
                border: 0,
                borderTop: "1px solid #26384e",
                margin: "20px 0"
              }}
            />

            <strong>{user?.name || "Investigator"}</strong>

            <p style={{ color: "#94a3b8", fontSize: "13px" }}>
              Role: {user?.role || "investigator"}
            </p>

            <button
              onClick={onLogout}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                width: "100%",
                padding: "12px",
                background: "#ef444420",
                color: "#f87171",
                border: "1px solid #ef444450",
                borderRadius: "8px",
                cursor: "pointer"
              }}
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </aside>
      )}

      <main
        style={{
          flex: 1,
          minWidth: 0,
          padding: "25px",
          overflow: "auto"
        }}
      >
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "25px",
            gap: "15px",
            flexWrap: "wrap"
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "15px"
            }}
          >
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
              style={{
                background: "#172438",
                color: "#e2e8f0",
                border: "none",
                borderRadius: "8px",
                padding: "10px",
                cursor: "pointer"
              }}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <h1 style={{ margin: 0 }}>{activePage}</h1>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "#172438",
              color: "#22d3ee",
              border: "1px solid #26384e",
              padding: "10px 16px",
              borderRadius: "8px",
              cursor: "pointer"
            }}
          >
            <RefreshCw size={17} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        {error && (
          <div
            style={{
              padding: "12px",
              background: "#ef444420",
              color: "#fca5a5",
              borderRadius: "8px",
              marginBottom: "20px"
            }}
          >
            {error}
          </div>
        )}

        {activePage === "Dashboard" && (
          <>
            <section style={{ ...panelStyle, marginBottom: "22px" }}>
              <h2 style={{ color: "#22d3ee", marginTop: 0 }}>
                AI-Powered Digital Forensics Platform
              </h2>

              <p style={{ color: "#94a3b8", lineHeight: 1.7 }}>
                Investigate digital evidence, verify file integrity,
                analyze metadata, detect potential malware and
                maintain chain of custody.
              </p>

              <span style={{ color: online ? "#34d399" : "#f87171" }}>
                Backend API {online ? "Online" : "Offline"}
              </span>
            </section>

            <section
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "18px",
                marginBottom: "22px"
              }}
            >
              {statistics.map(({ title, value, icon: Icon, color }) => (
                <div key={title} style={panelStyle}>
                  <Icon size={28} color={color} />

                  <p style={{ color: "#94a3b8" }}>{title}</p>

                  <h1 style={{ color, margin: 0 }}>
                    {loading ? "..." : value}
                  </h1>
                </div>
              ))}
            </section>

            <section
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(280px, 1fr))",
                gap: "20px",
                marginBottom: "22px"
              }}
            >
              <div style={panelStyle}>
                <h3 style={{ color: "#22d3ee" }}>
                  <BrainCircuit size={22} /> ML Model Performance
                </h3>

                <p style={{ color: "#94a3b8" }}>
                  Random Forest - EMBER 2018
                </p>

                {metrics.map((metric) => (
                  <div
                    key={metric.name}
                    style={{ marginBottom: "18px" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "7px"
                      }}
                    >
                      <span>{metric.name}</span>
                      <strong>{metric.value}%</strong>
                    </div>

                    <div
                      style={{
                        height: "8px",
                        background: "#26384e",
                        borderRadius: "8px"
                      }}
                    >
                      <div
                        style={{
                          width: `${metric.value}%`,
                          height: "100%",
                          background: "#22d3ee",
                          borderRadius: "8px"
                        }}
                      />
                    </div>
                  </div>
                ))}

                <small style={{ color: "#94a3b8" }}>
                  Independent test dataset: 200,000 samples.
                  Experimental model; live accuracy is not established.
                </small>
              </div>

              <div style={panelStyle}>
                <h3 style={{ color: "#22d3ee" }}>
                  <Server size={22} /> System Overview
                </h3>

                {[
                  ["Frontend", "React + Vite"],
                  ["Backend", "Node.js + Express"],
                  ["Database", "MongoDB Atlas"],
                  ["Forensic Engine", "Python + FastAPI"],
                  ["ML Algorithm", "Random Forest"],
                  ["Hash Algorithms", "MD5, SHA-1, SHA-256"],
                  ["Engine Version", "1.1.0"]
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "10px",
                      padding: "14px 0",
                      borderBottom: "1px solid #26384e"
                    }}
                  >
                    <span style={{ color: "#94a3b8" }}>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section style={panelStyle}>
              <h3>Recent Evidence</h3>

              {evidence.length === 0 ? (
                <p style={{ color: "#94a3b8" }}>
                  No evidence available.
                </p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      textAlign: "left"
                    }}
                  >
                    <thead>
                      <tr style={{ color: "#94a3b8" }}>
                        <th style={{ padding: "12px" }}>File Name</th>
                        <th style={{ padding: "12px" }}>File Size</th>
                        <th style={{ padding: "12px" }}>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {evidence.slice(0, 5).map((item) => (
                        <tr
                          key={item._id}
                          style={{
                            borderTop: "1px solid #26384e"
                          }}
                        >
                          <td style={{ padding: "12px" }}>
                            {item.originalName}
                          </td>

                          <td style={{ padding: "12px" }}>
                            {(
                              Number(item.fileSize || 0) / 1024
                            ).toFixed(2)} KB
                          </td>

                          <td
                            style={{
                              padding: "12px",
                              color:
                                item.status === "Analyzed"
                                  ? "#34d399"
                                  : "#fbbf24"
                            }}
                          >
                            {item.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {activePage === "Case Management" && (
          <CaseManagement user={user}
            cases={cases}
            onRefresh={loadDashboard}
          />
        )}

        {activePage === "Evidence Vault" && (
          <EvidenceVault
            cases={cases}
            evidence={evidence}
            onRefresh={loadDashboard}
          />
        )}

        {activePage === "Forensic Analysis" && (
          <ForensicAnalysis
            evidence={evidence}
            onRefresh={loadDashboard}
          />
        )}

        {activePage === "Malware Detection" && (
          <MalwareDetection
            evidence={evidence}
            onRefresh={loadDashboard}
          />
        )}

        {activePage === "Chain of Custody" && (
          <ChainOfCustody
            evidence={evidence}
            cases={cases}
            onRefresh={loadDashboard}
          />
        )}

        {activePage === "Reports" && (
          <Reports
            evidence={evidence}
            cases={cases}
          />
        )}

        {activePage === "Settings" && (
          <SettingsPage />
        )}

        <footer
          style={{
            textAlign: "center",
            color: "#64748b",
            fontSize: "13px",
            marginTop: "35px",
            padding: "20px"
          }}
        >
          ForensicAI (c) 2026 | AI-Powered Digital Forensics
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);

  const handleLogin = (token, user) => {
    setAuthToken(token);
    setSession({ token, user });
  };

  const handleLogout = () => {
    clearAuthToken();
    setSession(null);
  };

  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuthToken();
      setSession(null);
    };

    window.addEventListener(
      "forensicai:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "forensicai:unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  if (!session) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Dashboard
      onLogout={handleLogout}
      user={session.user}
    />
  );
}

