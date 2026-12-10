import axios from "axios";

let authToken = null;

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  timeout: 120000,
});

// Authentication Token
export const setAuthToken = (token) => {
  authToken = token || null;
};

export const clearAuthToken = () => {
  authToken = null;
};

// Attach JWT to API Requests
api.interceptors.request.use(
  (config) => {
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle Expired Sessions
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && authToken) {
      clearAuthToken();
      window.dispatchEvent(
        new Event("forensicai:unauthorized")
      );
    }

    return Promise.reject(error);
  }
);

// Authentication
export const loginUser = async (email, password) => {
  const response = await api.post("/auth/login", {
    email,
    password
  });

  return response.data;
};

export const getProfile = async () => {
  const response = await api.get("/auth/profile");
  return response.data;
};

// System Health
export const getHealth = async () => {
  const response = await api.get("/health");
  return response.data;
};

// Case Management
export const getCases = async () => {
  const response = await api.get("/cases");
  return response.data;
};

export const createCase = async (caseData) => {
  const response = await api.post("/cases", caseData);
  return response.data;
};

// Evidence Management
export const getEvidence = async () => {
  const response = await api.get("/evidence");
  return response.data;
};

export const uploadEvidence = async (caseId, file) => {
  const formData = new FormData();

  formData.append("caseId", caseId);
  formData.append("file", file);

  const response = await api.post(
    "/evidence/upload",
    formData
  );

  return response.data;
};

// Forensic and ML Analysis
export const analyzeEvidence = async (evidenceId) => {
  const response = await api.post(
    `/analysis/${evidenceId}`
  );

  return response.data;
};

// Analysis History
export const getAnalysisHistory = async (evidenceId) => {
  const response = await api.get(
    `/analysis/${evidenceId}`
  );

  return response.data;
};

// Chain of Custody
export const getCustodyHistory = async (evidenceId) => {
  const response = await api.get(
    `/custody/${evidenceId}`
  );

  return response.data;
};

export const updateCase = async (caseId, updates) => {
  const response = await api.put(
    `/cases/${caseId}`,
    updates
  );
  return response.data;
};

export default api;
