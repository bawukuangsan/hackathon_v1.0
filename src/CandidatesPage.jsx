// src/pages/CandidatesPage.jsx
import React, { useState, useMemo, useEffect } from "react";
import {
  Card, Table, Typography, Drawer, Space, Button, Form, Input, Upload, message,
  Switch, Select, Popconfirm, DatePicker
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { dbAPI } from "./api.js";
import { scoreCandidateToJob, gapSkills } from "./utils/match.js";
import dayjs from "dayjs";

const { Text, Link } = Typography;
const { Dragger } = Upload;

// ✅ 走 Vite 代理的解析端点（避免浏览器跨域）
// vite.config.js 已把 /parse 代理到 http://10.20.2.172:8000/parse
const PARSE_ENDPOINT = "/parse";

export default function CandidatesPage({ candidates = [], setCandidates, jobs = [] }) {
  const [openCandidate, setOpenCandidate] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState("");
  const [anon, setAnon] = useState(false);

  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [deletingIds, setDeletingIds] = useState(new Set());

  // 更稳健地处理 jobs 异步到达
  const [selectedJobId, setSelectedJobId] = useState(undefined);
  useEffect(() => {
    if (!selectedJobId && jobs?.length) setSelectedJobId(jobs[0].id);
  }, [jobs, selectedJobId]);
  const selectedJob = useMemo(
    () => jobs.find((j) => j.id === selectedJobId) || jobs[0],
    [jobs, selectedJobId]
  );

  const nextId = useMemo(
    () => (candidates.length ? Math.max(...candidates.map((c) => c.id ?? 0)) + 1 : 1),
    [candidates]
  );

  // ---- Upload PDF -> Backend parse (via /parse) -> Create candidate in db ----
  const uploadAndCreateCandidate = async (file) => {
    try {
      setUploading(true);

      const formData = new FormData();
      // 字段名必须是 "file"（与后端保持一致）
      formData.append("file", file);

      const resp = await fetch(PARSE_ENDPOINT, {
        method: "POST",
        body: formData, // 让浏览器自动带 multipart boundary
      });

      if (!resp.ok) {
        const text = await resp.text().catch(() => "");
        throw new Error(`Parse service error: ${resp.status} ${text}`.slice(0, 300));
      }

      /** 期待后端返回：
       * {
       *   full_name?: string,
       *   email?: string,
       *   phone?: string,
       *   location?: string,
       *   skills: string[],
       *   experiences: [{ title, company, start_date, end_date, location, description }...],
       *   educations: [{ school, degree, major, start_date, end_date }...]
       * }
       */
      const resume = await resp.json();

      // ResumeOut -> db.json 的 candidate 结构
      const payload = {
        id: nextId,
        position: selectedJob?.title || "Unspecified",
        appliedAt: dayjs().format("YYYY-MM-DD"),

        full_name: resume.full_name || "Unknown",
        email: resume.email || "unknown@example.com",
        phone: resume.phone || "",
        location: resume.location || "",
        skills: Array.isArray(resume.skills) ? resume.skills : [],

        experiences: Array.isArray(resume.experiences) ? resume.experiences : [],
        educations: Array.isArray(resume.educations) ? resume.educations : [],
      };

      // 写入 json-server（经 /api 代理）
      const created = await dbAPI.addCandidate(payload);
      setCandidates((prev) => [...prev, created]);

      message.success(`Resume parsed and candidate created: ${created.full_name}`);
      setFileList([]);
    } catch (err) {
      console.error(err);
      message.error(
        typeof err?.message === "string" ? err.message : "Upload/parse failed. Please check backend & proxy."
      );
    } finally {
      setUploading(false);
    }
  };

  const uploadProps = {
    name: "resume",
    multiple: false,
    accept: ".pdf",
    fileList,
    beforeUpload: (file) => {
      const isPDF = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      if (!isPDF) {
        message.error("Only PDF is allowed");
        return Upload.LIST_IGNORE;
      }
      setFileList([file]);
      return false; // 禁止 antd 自动上传，改走 customRequest
    },
    showUploadList: true,
    customRequest: async ({ file, onSuccess, onError }) => {
      try {
        await uploadAndCreateCandidate(file);
        onSuccess?.("ok");
      } catch (e) {
        onError?.(e);
      }
    },
    onChange: ({ fileList: fl }) => setFileList(fl),
    onDrop: (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      const isPDF = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      if (!isPDF) {
        message.error("Only PDF is allowed");
        return;
      }
      setFileList([file]);
      uploadAndCreateCandidate(file);
    },
  };

  // ---- 手动添加（保持你的原逻辑） ----
  const handleAdd = async (values) => {
    try {
      const payload = {
        id: nextId,
        position: values.position || selectedJob?.title || "Unspecified",
        appliedAt: values.appliedAt?.format("YYYY-MM-DD") || dayjs().format("YYYY-MM-DD"),
        full_name: values.full_name || "Unknown",
        email: values.email || "unknown@example.com",
        phone: values.phone || "",
        location: values.location || "",
        skills: (values.skills || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        experiences: [],
        educations: [],
      };
      const created = await dbAPI.addCandidate(payload);
      setCandidates((prev) => [...prev, created]);
      form.resetFields();
      message.success("Candidate added");
    } catch (e) {
      console.error(e);
      message.error("Failed to add candidate");
    }
  };

  // ---- 删除（保持你的原逻辑） ----
  const handleDelete = async (record) => {
    const id = record.id;
    const next = new Set(deletingIds);
    next.add(id);
    setDeletingIds(next);

    const backup = candidates;
    setCandidates((prevList) => prevList.filter((c) => c.id !== id));
    if (openCandidate?.id === id) setOpenCandidate(null);

    const ok = await dbAPI.deleteCandidate(id);
    if (!ok) {
      setCandidates(backup);
      message.error("Failed to delete candidate");
    } else {
      message.success("Candidate deleted");
    }
    next.delete(id);
    setDeletingIds(new Set(next));
  };

  const filtered = candidates.filter((c) =>
    (c.full_name || "").toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    { title: "Name", dataIndex: "full_name", key: "full_name", render: (t) => <Text strong>{anon ? "Candidate #" : t}</Text> },
    { title: "Position", dataIndex: "position", key: "position", width: 200 },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (e) => (anon ? "hidden" : <Link href={`mailto:${e}`}>{e}</Link>),
      width: 260,
    },
    { title: "Applied", dataIndex: "appliedAt", key: "appliedAt", width: 160 },
    {
      title: "Match",
      key: "match",
      width: 180,
      render: (_, rec) => {
        if (!selectedJob) return "-";
        const { score, hits } = scoreCandidateToJob(rec, selectedJob);
        return (
          <div>
            <Text strong>{score}</Text>/100
            {hits.length > 0 && (
              <div style={{ fontSize: 12, color: "#999" }}>hits: {hits.join(", ")}</div>
            )}
          </div>
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      width: 200,
      onCell: () => ({ onClick: (e) => e.stopPropagation() }),
      render: (_, record) => {
        const loading = deletingIds.has(record.id);
        return (
          <Space>
            <Button size="small" onClick={(e) => { e.stopPropagation(); setOpenCandidate(record); }}>
              View
            </Button>
            <Popconfirm
              title="Delete candidate?"
              description={`This will permanently remove "${record.full_name}".`}
              okText="Delete" okType="danger" cancelText="Cancel"
              onConfirm={(e) => { e?.stopPropagation?.(); handleDelete(record); }}
              onCancel={(e) => e?.stopPropagation?.()}
              disabled={loading}
            >
              <Button size="small" danger loading={loading} disabled={loading} onClick={(e) => e.stopPropagation()}>
                Delete
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <Space direction="vertical" size={20} style={{ width: "100%" }}>
      <Card
        className="management-table-panel"
        title="All Candidates"
        extra={
          <Space>
            <Input.Search placeholder="Search candidates..." allowClear onChange={(e) => setSearchText(e.target.value)} style={{ width: 250 }} />
            <Switch checked={anon} onChange={setAnon} />
            <span>Anonymize</span>
            <Select
              size="small" style={{ width: 240 }} placeholder="Selected job"
              options={(jobs || []).map((j) => ({ label: j.title, value: j.id }))}
              value={selectedJob?.id}
              onChange={setSelectedJobId}
            />
          </Space>
        }
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          pagination={{ pageSize: 5 }}
          onRow={(record) => ({ onClick: () => setOpenCandidate(record) })}
        />
      </Card>

      <Card className="form-panel" title="Upload Resume (PDF → Backend Parse → Create Candidate)">
        <Dragger {...uploadProps} disabled={uploading}>
          <p className="ant-upload-drag-icon"><UploadOutlined /></p>
          <p className="ant-upload-text">Click or drag a PDF here to upload and create a candidate automatically</p>
          <p className="ant-upload-hint">The file will be sent to the backend parser (via proxy), then saved to the database.</p>
        </Dragger>
      </Card>

      <Card className="form-panel" title="Add New Candidate (Manual)">
        <Form layout="vertical" form={form} onFinish={handleAdd} style={{ maxWidth: 700 }}>
          <Form.Item name="full_name" label="Full Name" rules={[{ required: true, message: "Please enter a name" }]}>
            <Input placeholder="Full name" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ type: "email", required: true, message: "Please enter a valid email" }]}>
            <Input placeholder="name@example.com" />
          </Form.Item>
          <Form.Item name="phone" label="Phone"><Input placeholder="+61 ..." /></Form.Item>
          <Form.Item name="location" label="Location"><Input placeholder="e.g., Sydney" /></Form.Item>
          <Form.Item name="position" label="Applied Position" initialValue={selectedJob?.title || ""}>
            <Input placeholder="e.g., Frontend Engineer" />
          </Form.Item>
          <Form.Item name="appliedAt" label="Applied At" initialValue={dayjs()}><DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" /></Form.Item>
          <Form.Item name="skills" label="Skills (comma separated)"><Input placeholder="React, TypeScript, Ant Design" /></Form.Item>
          <Form.Item><Button type="primary" htmlType="submit">Add Candidate</Button></Form.Item>
        </Form>
      </Card>

      <Drawer
        title={anon ? "Candidate #" : openCandidate?.full_name}
        placement="right" width={520}
        onClose={() => setOpenCandidate(null)}
        open={!!openCandidate}
      >
        {openCandidate && (
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <div><Text strong>Email:</Text> {anon ? "hidden" : openCandidate.email}</div>
            <div><Text strong>Phone:</Text> {openCandidate.phone || "-"}</div>
            <div><Text strong>Location:</Text> {openCandidate.location || "-"}</div>
            <div><Text strong>Position:</Text> {openCandidate.position}</div>
            <div><Text strong>Applied At:</Text> {openCandidate.appliedAt}</div>

            {!!openCandidate.skills?.length && (
              <div><Text strong>Skills:</Text> {openCandidate.skills.join(", ")}</div>
            )}

            {!!selectedJob && (() => {
              const { score, hits, components } = scoreCandidateToJob(openCandidate, selectedJob);
              const missing = gapSkills(selectedJob.skills, openCandidate.skills || []);
              return (
                <div style={{ padding: 12, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8 }}>
                  <div style={{ marginBottom: 6 }}>Score: <Text strong>{score}</Text>/100</div>
                  <div style={{ marginBottom: 6, fontSize: 12, color: "#666" }}>
                    components: skills={components.skillsJaccard}, bow={components.bowScore}, title={components.titleOverlap}, locBonus={components.locationBonus}
                  </div>
                  {hits.length > 0 && <div style={{ marginBottom: 6 }}>Keyword hits: {hits.join(", ")}</div>}
                  {missing.length > 0 ? (
                    <div><Text strong>Skill gaps:</Text> {missing.join(", ")}</div>
                  ) : <div>Good skill alignment.</div>}
                </div>
              );
            })()}

            {!!openCandidate.experiences?.length && (
              <div>
                <Text strong>Experiences:</Text>
                <div style={{ marginLeft: 12 }}>
                  {openCandidate.experiences.map((exp, idx) => (
                    <div key={idx} style={{ marginBottom: 8 }}>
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
                  {openCandidate.educations.map((edu, idx) => (
                    <div key={idx} style={{ marginBottom: 8 }}>
                      <div><Text strong>{edu.school}</Text> — {edu.degree} in {edu.major}</div>
                      <div>{edu.start_date} - {edu.end_date}</div>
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
