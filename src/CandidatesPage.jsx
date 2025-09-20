import React, { useState } from "react";

function CandidatesPage({ candidates, setCandidates }) {
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [position, setPosition] = useState("");
  const [appliedAt, setAppliedAt] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const itemsPerPage = 4;

  const handleAddCandidate = (e) => {
    e.preventDefault();
    const newCandidate = {
      id: candidates.length + 1,
      name,
      email,
      position,
      appliedAt,
    };
    setCandidates([...candidates, newCandidate]);
    setName(""); setEmail(""); setPosition(""); setAppliedAt("");
  };

  const filteredCandidates = candidates.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
  const pagedCandidates = filteredCandidates.slice(page * itemsPerPage, (page + 1) * itemsPerPage);

  return (
    <div style={{ maxWidth: "1000px", margin: "20px auto", padding: "20px" }}>
      <h1>Candidates</h1>

      {/* Search */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Search candidates..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0); }}
          style={{ padding: "6px 12px", width: "250px" }}
        />
      </div>

      {/* Candidate Cards */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {pagedCandidates.map(c => (
          <div key={c.id} style={{
            flex: "1 1 calc(50% - 20px)",
            padding: "15px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            cursor: "pointer",
            backgroundColor: "#f9f9f9"
          }} onClick={() => setSelectedCandidate(c)}>
            <h3 style={{ margin: "0 0 5px 0" }}>{c.name}</h3>
            <p style={{ margin: "4px 0" }}>{c.position} | {c.email}</p>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px" }}>
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</button>
        <button disabled={(page + 1) * itemsPerPage >= filteredCandidates.length} onClick={() => setPage(page + 1)}>Next</button>
      </div>

      {/* Candidate Modal */}
      {selectedCandidate && (
        <div style={{
          position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
          backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center"
        }}>
          <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "8px", width: "500px" }}>
            <h2>{selectedCandidate.name}</h2>
            <p><strong>Email:</strong> {selectedCandidate.email}</p>
            <p><strong>Position Applied:</strong> {selectedCandidate.position}</p>
            <p><strong>Applied At:</strong> {selectedCandidate.appliedAt}</p>
            <button onClick={() => setSelectedCandidate(null)} style={{ padding: "6px 12px", marginTop: "10px" }}>Close</button>
          </div>
        </div>
      )}

      {/* Add Candidate Form */}
      <section style={{ marginTop: "40px" }}>
        <h2>Add New Candidate</h2>
        <form onSubmit={handleAddCandidate} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input type="text" placeholder="Position Applied" value={position} onChange={e => setPosition(e.target.value)} required />
          <input type="date" placeholder="Applied At" value={appliedAt} onChange={e => setAppliedAt(e.target.value)} required />
          <button type="submit" style={{ padding: "10px", backgroundColor: "#27ae60", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Add Candidate</button>
        </form>
      </section>
    </div>
  );
}

export default CandidatesPage;
