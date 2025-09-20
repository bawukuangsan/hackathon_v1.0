import React, { useState, useMemo } from "react"; 
import { Card, Col, Row, Statistic, Table, Tag, Typography, Drawer, Space, Spin } from "antd"; 
import { TeamOutlined, ProfileOutlined, AppstoreAddOutlined } from "@ant-design/icons"; 

const { Text, Link } = Typography; 

export default function DashboardPage({ jobs, candidates, loading = false }) { 
  const totalOpenings = useMemo(
    () => jobs.reduce((sum, j) => sum + (j.openings ?? 0), 0),
    [jobs]
  );
  const recentJobs = jobs.slice(0, 5);
  const recentCandidates = candidates.slice(0, 5);

  // Drawer 控制
  const [openJob, setOpenJob] = useState(null);
  const [openCandidate, setOpenCandidate] = useState(null);

  // ====== Jobs 表格 ======
  const jobColumns = [
    { title: "Title", dataIndex: "title", key: "title", render: (t) => <Text strong>{t}</Text> },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (t) => (
        <Tag color={t === "Full-time" ? "blue" : "purple"}>{t}</Tag>
      ),
      width: 120,
    },
    { title: "Location", dataIndex: "location", key: "location", width: 160 },
    { title: "Openings", dataIndex: "openings", key: "openings", width: 110 },
  ];

  // ====== Candidates 表格 ======
  const candidateColumns = [
    { title: "Name", dataIndex: "name", key: "name", render: (t) => <Text strong>{t}</Text> },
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
      {/* 统计卡片 */}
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
            {loading && <Text type="secondary" style={{marginLeft: '8px'}}>加载中...</Text>}
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="stat-card openings">
            <Statistic title="Total Openings" value={totalOpenings} prefix={<AppstoreAddOutlined />} />
          </Card>
        </Col>
      </Row>

      {/* 最近职位 */}
      <Card className="recent-panel" title="Recent Jobs">
        <Table
          rowKey="id"
          columns={jobColumns}
          dataSource={recentJobs}
          pagination={false}
          onRow={(record) => ({
            onClick: () => setOpenJob(record),
          })}
          locale={{ emptyText: '暂无职位数据' }}
        />
      </Card>

      {/* 最近候选人 */}
      <Card className="recent-panel" title="Recent Candidates">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin size="large" tip="正在加载候选人数据..." />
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
            locale={{ emptyText: '暂无候选人数据' }}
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

      {/* Candidate Drawer */}
      <Drawer
        title={openCandidate?.name}
        placement="right"
        width={450}
        onClose={() => setOpenCandidate(null)}
        open={!!openCandidate}
      >
        {openCandidate && (
          <Space direction="vertical" size={16}>
            <div><Text strong>Email:</Text> {openCandidate.email}</div>
            <div><Text strong>Position Applied:</Text> {openCandidate.position}</div>
            <div><Text strong>Applied At:</Text> {openCandidate.appliedAt}</div>
            {openCandidate.resumeFileName && (
              <div><Text strong>Resume:</Text> {openCandidate.resumeFileName}</div>
            )}
            {openCandidate.bestMatch && (
              <div>
                <Text strong>最佳匹配分析：</Text>
                <p>{openCandidate.bestMatch}</p>
              </div>
            )}
            {openCandidate.resumeData?.skills && openCandidate.resumeData.skills.length > 0 && (
              <div>
                <Text strong>Skills:</Text>
                <div>{openCandidate.resumeData.skills.join(', ')}</div>
              </div>
            )}
          </Space>
        )}
      </Drawer>
    </Space>
  );
}
