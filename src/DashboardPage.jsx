import React, { useMemo } from "react";
import { Card, Col, Row, Statistic, Table, Tag, Typography, Drawer, Space, Spin } from "antd";
import { TeamOutlined, ProfileOutlined, AppstoreAddOutlined } from "@ant-design/icons";

const { Text, Link } = Typography;

export default function DashboardPage({ jobs = [], candidates = [], loading = false }) {
  const totalOpenings = useMemo(
    () => jobs.reduce((sum, j) => sum + (j.openings ?? 0), 0),
    [jobs]
  );

  // Show first 5 as "recent"
  const recentJobs = jobs.slice(0, 5);
  const recentCandidates = candidates
    .slice()
    .sort((a, b) => (b.appliedAt || "").localeCompare(a.appliedAt || ""))
    .slice(0, 5);

  const [openJob, setOpenJob] = React.useState(null);
  const [openCandidate, setOpenCandidate] = React.useState(null);

  const jobColumns = [
    { title: "Title", dataIndex: "title", key: "title", render: (t) => <Text strong>{t}</Text> },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (t) => <Tag color={t === "Full-time" ? "blue" : "purple"}>{t}</Tag>,
      width: 120,
    },
    { title: "Location", dataIndex: "location", key: "location", width: 160 },
    { title: "Openings", dataIndex: "openings", key: "openings", width: 110 },
  ];

  // Align to db.json: name -> full_name, email -> email, position -> position, appliedAt -> appliedAt
  const candidateColumns = [
    { title: "Name", dataIndex: "full_name", key: "full_name", render: (t) => <Text strong>{t}</Text> },
    { title: "Position", dataIndex: "position", key: "position", width: 200 },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (e) => <Link href={`mailto:${e}`}>{e}</Link>,
      width: 260,
    },
    { title: "Applied", dataIndex: "appliedAt", key: "appliedAt", width: 140 },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card className="stat-card jobs">
            <Statistic title="Jobs" value={jobs.length} prefix={<ProfileOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="stat-card candidates">
            <Statistic
              title="Candidates"
              value={loading ? 0 : candidates.length}
              prefix={<TeamOutlined />}
            />
            {loading && <Text type="secondary" style={{ marginLeft: 8 }}>Loading…</Text>}
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="stat-card openings">
            <Statistic title="Total Openings" value={totalOpenings} prefix={<AppstoreAddOutlined />} />
          </Card>
        </Col>
      </Row>

      <Card className="recent-panel" title="Recent Jobs">
        <Table
          rowKey="id"
          columns={jobColumns}
          dataSource={recentJobs}
          pagination={false}
          onRow={(record) => ({
            onClick: () => setOpenJob(record),
          })}
          locale={{ emptyText: "No job data" }}
        />
      </Card>

      <Card className="recent-panel" title="Recent Candidates">
        {loading ? (
          <div style={{ textAlign: "center", padding: 40 }}>
            <Spin size="large" tip="Loading candidates…" />
          </div>
        ) : (
          <Table
            rowKey="id"
            columns={candidateColumns}
            dataSource={recentCandidates}
            pagination={false}
            onRow={(record) => ({
              onClick: () => setOpenCandidate(record),
            })}
            locale={{ emptyText: "No candidate data" }}
          />
        )}
      </Card>

      {/* Job Drawer */}
      <Drawer
        title={openJob?.title}
        placement="right"
        width={400}
        onClose={() => setOpenJob(null)}
        open={!!openJob}
      >
        {openJob && (
          <Space direction="vertical" size={12}>
            <div><Text strong>Description:</Text> {openJob.description}</div>
            <div><Text strong>Location:</Text> {openJob.location}</div>
            <div><Text strong>Type:</Text> {openJob.type}</div>
            <div><Text strong>Openings:</Text> {openJob.openings}</div>
            <div><Text strong>Skills:</Text> {openJob.skills}</div>
          </Space>
        )}
      </Drawer>

      {/* Candidate Drawer (aligned to ResumeOut + position/appliedAt) */}
      <Drawer
        title={openCandidate?.full_name}
        placement="right"
        width={480}
        onClose={() => setOpenCandidate(null)}
        open={!!openCandidate}
      >
        {openCandidate && (
          <Space direction="vertical" size={16}>
            <div><Text strong>Email:</Text> {openCandidate.email}</div>
            <div><Text strong>Phone:</Text> {openCandidate.phone}</div>
            <div><Text strong>Location:</Text> {openCandidate.location}</div>
            <div><Text strong>Position:</Text> {openCandidate.position}</div>
            <div><Text strong>Applied At:</Text> {openCandidate.appliedAt}</div>
            {!!openCandidate.skills?.length && (
              <div>
                <Text strong>Skills:</Text> {openCandidate.skills.join(", ")}
              </div>
            )}
            {!!openCandidate.experiences?.length && (
              <div>
                <Text strong>Experiences:</Text>
                <div style={{ marginLeft: 12 }}>
                  {openCandidate.experiences.map((exp, i) => (
                    <div key={i} style={{ marginBottom: 8 }}>
                      <div><Text strong>{exp.title}</Text> @ {exp.company}</div>
                      <div>{exp.start_date} - {exp.end_date} · {exp.location}</div>
                      <div style={{ color: "#555" }}>{exp.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {!!openCandidate.educations?.length && (
              <div>
                <Text strong>Educations:</Text>
                <div style={{ marginLeft: 12 }}>
                  {openCandidate.educations.map((ed, i) => (
                    <div key={i} style={{ marginBottom: 8 }}>
                      <div><Text strong>{ed.school}</Text> — {ed.degree} in {ed.major}</div>
                      <div>{ed.start_date} - {ed.end_date}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Space>
        )}
      </Drawer>
    </Space>
  );
}
