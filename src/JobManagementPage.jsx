import React, { useState, useMemo } from "react";
import {
  Card, Table, Tag, Typography, Drawer, Space,
  Button, Form, Input, Select, InputNumber, Popconfirm, message
} from "antd";
import { dbAPI } from "./api.js";
import { generateJD } from "./utils/jd.js";

const { Text } = Typography;

export default function JobManagementPage({ jobs = [], setJobs }) {
  const [openJob, setOpenJob] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState("");
  const [deletingIds, setDeletingIds] = useState(new Set());

  const nextId = useMemo(
    () => (jobs.length ? Math.max(...jobs.map((j) => j.id ?? 0)) + 1 : 1),
    [jobs]
  );

  const handleAdd = async (values) => {
    const newJob = { id: nextId, ...values };
    const created = await dbAPI.addJob(newJob);
    setJobs([...jobs, created]);
    form.resetFields();
    message.success("Job created");
  };

  const onGenerateJD = () => {
    const title = form.getFieldValue("title") || "Untitled Position";
    const skills = form.getFieldValue("skills") || "";
    const jd = generateJD(title, skills);
    form.setFieldsValue({ description: jd });
  };

  const handleDelete = async (record) => {
    const id = record.id;
    const next = new Set(deletingIds);
    next.add(id);
    setDeletingIds(next);

    const backup = jobs;
    setJobs(prev => prev.filter(j => j.id !== id));
    if (openJob?.id === id) setOpenJob(null);

    const ok = await dbAPI.deleteJob(id);
    if (!ok) {
      setJobs(backup);
      message.error("Failed to delete job");
    } else {
      message.success("Job deleted");
    }
    next.delete(id);
    setDeletingIds(new Set(next));
  };

  const filteredJobs = jobs.filter((j) =>
    (j.title || "").toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    { title: "Title", dataIndex: "title", key: "title", render: (t) => <Text strong>{t}</Text> },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (t) => <Tag color={t === "Full-time" ? "blue" : "purple"}>{t}</Tag>,
      width: 120,
    },
    { title: "Location", dataIndex: "location", key: "location", width: 180 },
    { title: "Openings", dataIndex: "openings", key: "openings", width: 110 },
    {
      title: "Actions",
      key: "actions",
      width: 180,
      onCell: () => ({ onClick: (e) => e.stopPropagation() }), // prevent row click
      render: (_, record) => {
        const loading = deletingIds.has(record.id);
        return (
          <Space>
            <Button size="small" onClick={(e) => { e.stopPropagation(); setOpenJob(record); }}>
              View
            </Button>
            <Popconfirm
              title="Delete job?"
              description={`This will permanently remove "${record.title}".`}
              okText="Delete"
              okType="danger"
              cancelText="Cancel"
              onConfirm={(e) => { e?.stopPropagation?.(); handleDelete(record); }}
              onCancel={(e) => e?.stopPropagation?.()}
              disabled={loading}
            >
              <Button
                size="small"
                danger
                loading={loading}
                disabled={loading}
                onClick={(e) => e.stopPropagation()}
              >
                Delete
              </Button>
            </Popconfirm>
          </Space>
        );
      }
    }
  ];

  return (
    <Space direction="vertical" size={20} style={{ width: "100%" }}>
      <Card
        className="management-table-panel"
        title="All Jobs"
        extra={
          <Input.Search
            placeholder="Search jobs..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
        }
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={filteredJobs}
          pagination={{ pageSize: 5 }}
          onRow={(record) => ({ onClick: () => setOpenJob(record) })}
        />
      </Card>

      <Card className="form-panel" title="Add New Job">
        <Form layout="vertical" form={form} onFinish={handleAdd} style={{ maxWidth: 600 }}>
          <Form.Item name="title" label="Title" rules={[{ required: true, message: "Please enter job title" }]}>
            <Input placeholder="e.g. Frontend Engineer" />
          </Form.Item>
          <Form.Item name="description" label="Description" rules={[{ required: true, message: "Please enter job description" }]}>
            <Input.TextArea rows={6} placeholder="Click the button below to auto-generate JD" />
          </Form.Item>
          <Form.Item name="location" label="Location" rules={[{ required: true, message: "Please enter location" }]}>
            <Input placeholder="e.g. Sydney / Melbourne / Remote" />
          </Form.Item>
          <Form.Item name="type" label="Type" initialValue="Full-time">
            <Select
              options={[{ value: "Full-time", label: "Full-time" }, { value: "Part-time", label: "Part-time" }]}
            />
          </Form.Item>
          <Form.Item name="openings" label="Openings" initialValue={1}>
            <InputNumber min={1} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="skills" label="Skills (comma separated)">
            <Input placeholder="e.g. React, TypeScript, Ant Design" />
          </Form.Item>

          <Space style={{ marginBottom: 12 }}>
            <Button onClick={onGenerateJD}>Generate JD (English)</Button>
          </Space>

          <Form.Item>
            <Button type="primary" htmlType="submit">Add Job</Button>
          </Form.Item>
        </Form>
      </Card>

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
    </Space>
  );
}
