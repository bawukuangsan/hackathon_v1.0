import React, { useState } from "react";

function DashboardPage({ jobs, candidates, setActivePage, setSelectedJobId, setSelectedCandidateId }) {
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = () => {
    if (!file) return alert("Please select a PDF file first.");
    // 调用后端接口上传 PDF
    alert(`Uploading ${file.name}`);
  };

  const pagedJobs = jobs.slice(0, 4);
  const pagedCandidates = candidates.slice(0, 4);

  const cardStyle = {
    padding: "10px",
    marginBottom: "10px",
    border: "1px solid #ddd",
    borderRadius: "6px",
    cursor: "pointer",
    backgroundColor: "#f9f9f9"
  };

  const buttonStyle = {
    padding: "6px 12px",
    backgroundColor: "#2980b9",
    color: "white",
    border: "none",
    borderRadius: "4px"
  };

  return (
    <div style={{ maxWidth: "1200px", margin: "20px auto", padding: "20px" }}>
      <h1>Welcome back, Recruiter!</h1>

      {/* Upload Resume */}
      <section style={{ marginTop: "20px", marginBottom: "30px" }}>
        <h2>Upload Candidate Resume (PDF)</h2>
        <input type="file" accept="application/pdf" onChange={handleFileChange} />
        <button onClick={handleUpload} style={{ marginLeft: "10px", padding: "6px 12px" }}>Upload</button>
      </section>

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        {/* Open Positions */}
        <div style={{ flex: 1, minWidth: "500px", padding: "20px", border: "1px solid #ccc", borderRadius: "8px" }}>
          <h2>Open Positions</h2>
          {pagedJobs.map(job => (
            <div key={job.id} style={cardStyle} 
                 onClick={() => {
                   setSelectedJobId(job.id);
                   setActivePage("jobs");
                 }}>
              <h3 style={{ margin: 0 }}>{job.title}</h3>
              <p style={{ margin: "4px 0" }}>{job.location} | {job.type} | Openings: {job.openings}</p>
            </div>
          ))}
          <button onClick={() => setActivePage("jobs")} style={buttonStyle}>View All</button>
        </div>

        {/* Recent Applicants */}
        <div style={{ flex: 1, minWidth: "500px", padding: "20px", border: "1px solid #ccc", borderRadius: "8px" }}>
          <h2>Recent Applicants</h2>
          {pagedCandidates.map(c => (
            <div key={c.id} style={cardStyle} 
                 onClick={() => {
                   setSelectedCandidateId(c.id);
                   setActivePage("candidates");
                 }}>
              <h3 style={{ margin: 0 }}>{c.name}</h3>
              <p style={{ margin: "4px 0" }}>{c.position} | {c.email}</p>
            </div>
          ))}
          <button onClick={() => setActivePage("candidates")} style={buttonStyle}>View All</button>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
