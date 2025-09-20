import React, { useState } from "react";

function JobManagementPage({ jobs, setJobs }) {
  const [selectedJob, setSelectedJob] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("Full-time");
  const [openings, setOpenings] = useState(1);
  const [skills, setSkills] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const itemsPerPage = 4;

  const handleAddJob = (e) => {
    e.preventDefault();
    const newJob = {
      id: jobs.length + 1,
      title,
      description,
      location,
      type,
      openings,
      skills,
    };
    setJobs([...jobs, newJob]);
    setTitle(""); setDescription(""); setLocation(""); setType("Full-time"); setOpenings(1); setSkills("");
  };

  const filteredJobs = jobs.filter(j => j.title.toLowerCase().includes(search.toLowerCase()));
  const pagedJobs = filteredJobs.slice(page * itemsPerPage, (page + 1) * itemsPerPage);

  return (
    <div style={{ maxWidth: "1000px", margin: "20px auto", padding: "20px" }}>
      <h1>Job Management</h1>

      {/* Search */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Search jobs..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0); }}
          style={{ padding: "6px 12px", width: "250px" }}
        />
      </div>

      {/* Job Cards */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {pagedJobs.map(job => (
          <div key={job.id} style={{
            flex: "1 1 calc(50% - 20px)",
            padding: "15px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            cursor: "pointer",
            backgroundColor: "#f9f9f9"
          }} onClick={() => setSelectedJob(job)}>
            <h3 style={{ margin: "0 0 5px 0" }}>{job.title}</h3>
            <p style={{ margin: "4px 0" }}>{job.location} | {job.type} | Openings: {job.openings}</p>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px" }}>
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</button>
        <button disabled={(page + 1) * itemsPerPage >= filteredJobs.length} onClick={() => setPage(page + 1)}>Next</button>
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
          backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center"
        }}>
          <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "8px", width: "500px" }}>
            <h2>{selectedJob.title}</h2>
            <p><strong>Description:</strong> {selectedJob.description}</p>
            <p><strong>Location:</strong> {selectedJob.location}</p>
            <p><strong>Type:</strong> {selectedJob.type}</p>
            <p><strong>Openings:</strong> {selectedJob.openings}</p>
            <p><strong>Skills:</strong> {selectedJob.skills}</p>
            <button onClick={() => setSelectedJob(null)} style={{ padding: "6px 12px", marginTop: "10px" }}>Close</button>
          </div>
        </div>
      )}

      {/* Add Job Form */}
      <section style={{ marginTop: "40px" }}>
        <h2>Add New Job</h2>
        <form onSubmit={handleAddJob} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <input type="text" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
          <input type="text" placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} required />
          <input type="text" placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} required />
          <select value={type} onChange={e => setType(e.target.value)}>
            <option>Full-time</option>
            <option>Part-time</option>
          </select>
          <input type="number" placeholder="Openings" value={openings} min={1} onChange={e => setOpenings(Number(e.target.value))} />
          <input type="text" placeholder="Skills" value={skills} onChange={e => setSkills(e.target.value)} />
          <button type="submit" style={{ padding: "10px", backgroundColor: "#27ae60", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Add Job</button>
        </form>
      </section>
    </div>
  );
}

export default JobManagementPage;
