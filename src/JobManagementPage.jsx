import React, { useState, useMemo } from "react";
import {
  Card, Table, Tag, Typography, Drawer, Space,
  Button, Form, Input, Select, InputNumber
} from "antd";

const { Text, Search } = Typography;

export default function JobManagementPage({ jobs, setJobs }) {
  const [openJob, setOpenJob] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState("");

  // 稳定 ID
  const nextId = useMemo(
    () => (jobs.length ? Math.max(...jobs.map((j) => j.id)) + 1 : 1),
    [jobs]
  );

  const handleAdd = (values) => {
    const newJob = { id: nextId, ...values };
    setJobs([...jobs, newJob]);
    form.resetFields();
  };

  const filteredJobs = jobs.filter((j) =>
    j.title.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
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
    { title: "Location", dataIndex: "location", key: "location", width: 180 },
    { title: "Openings", dataIndex: "openings", key: "openings", width: 110 },
  ];

  return (
    <Space direction="vertical" size={20} style={{ width: "100%" }}>
      <Card className="management-table-panel"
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
          onRow={(record) => ({
            onClick: () => setOpenJob(record),
          })}
        />
      </Card>

      <Card className="form-panel" title="Add New Job">
        <Form layout="vertical" form={form} onFinish={handleAdd} style={{ maxWidth: 500 }}>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>
            <Input placeholder="Job title" />
          </Form.Item>
          <Form.Item name="description" label="Description" rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="location" label="Location" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="Type" initialValue="Full-time">
            <Select options={[{ value: "Full-time" }, { value: "Part-time" }]} />
          </Form.Item>
          <Form.Item name="openings" label="Openings" initialValue={1}>
            <InputNumber min={1} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="skills" label="Skills">
            <Input placeholder="Comma separated" />
          </Form.Item>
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
