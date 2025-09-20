import React, { useState } from "react";
import DashboardPage from "./DashboardPage.jsx";
import JobManagementPage from "./JobManagementPage.jsx";
import CandidatesPage from "./CandidatesPage.jsx";

// 模拟数据
const initialJobs = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  title: `Job Position ${i + 1}`,
  description: `Job description for Job Position ${i + 1}`,
  location: `Location ${i + 1}`,
  type: i % 2 === 0 ? "Full-time" : "Part-time",
  openings: Math.floor(Math.random() * 5) + 1,
  skills: "Skill A, Skill B"
}));

const initialCandidates = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  name: `Candidate ${i + 1}`,
  email: `candidate${i+1}@example.com`,
  position: `Job Position ${i + 1}`,
  appliedAt: `2025-09-${10 + i}`
}));

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [jobs, setJobs] = useState(initialJobs);
  const [candidates, setCandidates] = useState(initialCandidates);

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  const renderPage = () => {
    switch(activePage) {
      case "dashboard":
        return <DashboardPage 
                  jobs={jobs} 
                  candidates={candidates} 
                  setActivePage={setActivePage} 
                  setSelectedJobId={setSelectedJobId}
                  setSelectedCandidateId={setSelectedCandidateId}
                />;
      case "jobs":
        return <JobManagementPage 
                  jobs={jobs} 
                  setJobs={setJobs} 
                  initialSelectedJobId={selectedJobId}
                  onClose={() => setSelectedJobId(null)}
                />;
      case "candidates":
        return <CandidatesPage 
                  candidates={candidates} 
                  setCandidates={setCandidates} 
                  initialSelectedCandidateId={selectedCandidateId}
                  onClose={() => setSelectedCandidateId(null)}
                />;
      default:
        return <DashboardPage 
                  jobs={jobs} 
                  candidates={candidates} 
                  setActivePage={setActivePage} 
                  setSelectedJobId={setSelectedJobId}
                  setSelectedCandidateId={setSelectedCandidateId}
                />;
    }
  }

  return (
    <div>
      {/* Top Navigation */}
      <nav style={{ display: "flex", gap: "20px", padding: "10px 20px", borderBottom: "1px solid #ccc" }}>
        <span 
          style={{ cursor: "pointer", color: activePage === "dashboard" ? "#2980b9" : "#000" }}
          onClick={() => setActivePage("dashboard")}
        >Dashboard</span>
        <span 
          style={{ cursor: "pointer", color: activePage === "jobs" ? "#2980b9" : "#000" }}
          onClick={() => setActivePage("jobs")}
        >Job Management</span>
        <span 
          style={{ cursor: "pointer", color: activePage === "candidates" ? "#2980b9" : "#000" }}
          onClick={() => setActivePage("candidates")}
        >Candidates</span>
      </nav>

      {/* Page Content with simple fade animation */}
      <div style={{ padding: "20px", transition: "all 0.3s ease-in-out" }}>
        {renderPage()}
      </div>
    </div>
  );
}

export default App;
