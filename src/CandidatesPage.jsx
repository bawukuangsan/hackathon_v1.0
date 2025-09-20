import React, { useState, useMemo } from "react";
import {
  Card, Table, Typography, Drawer, Space,
  Button, Form, Input, DatePicker
} from "antd";

const { Text, Link } = Typography;

export default function CandidatesPage({ candidates, setCandidates }) {
  const [openCandidate, setOpenCandidate] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState("");

  // 稳定 ID
  const nextId = useMemo(
    () => (candidates.length ? Math.max(...candidates.map((c) => c.id)) + 1 : 1),
    [candidates]
  );

  const handleAdd = (values) => {
    const newCandidate = {
      id: nextId,
      ...values,
      appliedAt: values.appliedAt?.format("YYYY-MM-DD"),
    };
    setCandidates([...candidates, newCandidate]);
    form.resetFields();
  };

  const filteredCandidates = candidates.filter((c) =>
    c.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    { title: "Name", dataIndex: "name", key: "name", render: (t) => <Text strong>{t}</Text> },
    { title: "Position", dataIndex: "position", key: "position", width: 200 },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (e) => <Link href={`mailto:${e}`}>{e}</Link>,
      width: 260,
    },
    { title: "Applied", dataIndex: "appliedAt", key: "appliedAt", width: 160 },
  ];

  return (
    <Space direction="vertical" size={20} style={{ width: "100%" }}>
      <Card
        title="All Candidates"
        extra={
          <Input.Search
            placeholder="Search candidates..."
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 250 }}
          />
        }
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={filteredCandidates}
          pagination={{ pageSize: 5 }}
          onRow={(record) => ({
            onClick: () => setOpenCandidate(record),
          })}
        />
      </Card>

      <Card title="Add New Candidate">
        <Form layout="vertical" form={form} onFinish={handleAdd} style={{ maxWidth: 500 }}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="position" label="Position Applied" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="appliedAt" label="Applied At" rules={[{ required: true }]}>
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Add Candidate</Button>
          </Form.Item>
        </Form>
      </Card>

      <Drawer
        title={openCandidate?.name}
        placement="right"
        width={400}
        onClose={() => setOpenCandidate(null)}
        open={!!openCandidate}
      >
        {openCandidate && (
          <Space direction="vertical" size={12}>
            <div><Text strong>Email:</Text> {openCandidate.email}</div>
            <div><Text strong>Position:</Text> {openCandidate.position}</div>
            <div><Text strong>Applied At:</Text> {openCandidate.appliedAt}</div>
          </Space>
        )}
      </Drawer>
    </Space>
  );
}
