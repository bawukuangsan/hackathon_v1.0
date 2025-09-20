// src/App.jsx
import React, { useState, useEffect } from "react";
import DashboardPage from "./DashboardPage.jsx";
import JobManagementPage from "./JobManagementPage.jsx";
import CandidatesPage from "./CandidatesPage.jsx";
import { dbAPI } from "./api.js";

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false); // 是否已连上后端

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  useEffect(() => {
    let timer;

    const fetchAll = async () => {
      try {
        // 先探测后端
        const ok = await dbAPI.ping();
        if (!ok) {
          setBackendOnline(false);
          setLoading(true);
          // 每3秒再试一次
          timer = setTimeout(fetchAll, 3000);
          return;
        }
        setBackendOnline(true);

        // 拉数据
        const [jobList, candidateList] = await Promise.all([
          dbAPI.getAllJobs(),
          dbAPI.getAllCandidates(),
        ]);

        setJobs(jobList || []);
        setCandidates(candidateList || []);
        setLoading(false);
      } catch (err) {
        // 异常也当作后端未就绪处理，继续轮询
        console.warn("Backend not ready, will retry…", err);
        setBackendOnline(false);
        setLoading(true);
        timer = setTimeout(fetchAll, 3000);
      }
    };

    fetchAll();
    return () => clearTimeout(timer);
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <DashboardPage jobs={jobs} candidates={candidates} loading={loading} />;
      case "jobs":
        return <JobManagementPage jobs={jobs} setJobs={setJobs} />;
      case "candidates":
        return <CandidatesPage candidates={candidates} setCandidates={setCandidates} />;
      default:
        return <DashboardPage jobs={jobs} candidates={candidates} loading={loading} />;
    }
  };

  return (
    <div>
      {/* 顶部导航 */}
      <nav style={{ display: "flex", gap: "20px", padding: "10px 20px", borderBottom: "1px solid #ccc" }}>
        <span style={{ cursor: "pointer", color: activePage === "dashboard" ? "#2980b9" : "#000" }} onClick={() => setActivePage("dashboard")}>Dashboard</span>
        <span style={{ cursor: "pointer", color: activePage === "jobs" ? "#2980b9" : "#000" }} onClick={() => setActivePage("jobs")}>Job Management</span>
        <span style={{ cursor: "pointer", color: activePage === "candidates" ? "#2980b9" : "#000" }} onClick={() => setActivePage("candidates")}>Candidates</span>
      </nav>

      {/* 后端未上线的提示条（不影响 Loading 状态） */}
      {!backendOnline && (
        <div style={{ background: "#fffbe6", borderBottom: "1px solid #ffe58f", padding: "10px 20px", color: "#8c6d1f" }}>
          Backend is offline. Please start: <code>json-server --watch db.json --port 3001 --host 127.0.0.1</code>. The app will auto-connect once it’s up.
        </div>
      )}

      {/* 页面内容 */}
      <div style={{ padding: "20px", transition: "all 0.3s ease-in-out" }}>
        {renderPage()}
      </div>
    </div>
  );
}

export default App;
