import React, { useState, useMemo, useEffect } from "react"; 
import { Card, Table, Typography, Drawer, Space, Button, Form, Input, Upload, message } from "antd"; 
import { UploadOutlined, LoadingOutlined } from "@ant-design/icons"; 
import { candidateAPI } from "./api.js";

const { Text, Link, Paragraph } = Typography; 
const { Dragger } = Upload; 

export default function CandidatesPage({ candidates, setCandidates }) {
  const [openCandidate, setOpenCandidate] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState("");
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadedResume, setUploadedResume] = useState(null);
  const [fileList, setFileList] = useState([]); // 添加文件列表状态

  // 稳定 ID
  const nextId = useMemo(
    () => (candidates.length ? Math.max(...candidates.map((c) => c.id)) + 1 : 1),
    [candidates]
  );

  // 使用API分析简历
  const analyzeResume = async (file) => {
    setIsAnalyzing(true);
    try {
      const result = await candidateAPI.analyzeResume(file);
      setResumeAnalysis({
        resumeData: result.resumeData,
        bestMatch: result.bestMatch
      });
      setUploadedResume(file);
    } catch (error) {
      message.error('简历分析失败，请稍后重试');
      console.error('Resume analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 上传配置
  const uploadProps = {
    name: 'resume',
    multiple: false,
    accept: '.pdf',
    fileList: fileList, // 显示文件列表
    beforeUpload: (file) => {
      const isPDF = file.type === 'application/pdf';
      if (!isPDF) {
        message.error('只能上传PDF格式的文件!');
        return Upload.LIST_IGNORE;
      }
      // 设置文件列表，显示已选择的文件
      setFileList([file]);
      return false; // 阻止自动上传，使用手动处理
    },
    showUploadList: true, // 显示上传列表
    customRequest: ({ file, onSuccess, onError }) => {
      analyzeResume(file);
      // 使用setTimeout确保异步操作完成
      setTimeout(() => {
        onSuccess('ok');
      }, 100);
    },
    onDrop: (files) => {
      if (files.length > 0) {
        const file = files[0];
        const isPDF = file.type === 'application/pdf';
        if (isPDF) {
          setFileList([file]); // 设置文件列表
          analyzeResume(file);
        } else {
          message.error('只能上传PDF格式的文件!');
        }
      }
    },
    onChange: ({ fileList }) => {
      setFileList(fileList); // 更新文件列表状态
      // 如果选择了新文件，自动开始分析
      if (fileList.length > 0 && fileList[0].originFileObj) {
        analyzeResume(fileList[0].originFileObj);
      }
    }
  };

  const handleAdd = async (values) => {
    if (!resumeAnalysis) {
      message.error('请先上传并分析简历');
      return;
    }
    
    try {
      const candidateData = {
        name: resumeAnalysis.resumeData.full_name,
        email: resumeAnalysis.resumeData.email,
        position: values.preferredPosition || '前端开发工程师',
        appliedAt: new Date().toISOString().split('T')[0],
        resumeData: resumeAnalysis.resumeData,
        bestMatch: resumeAnalysis.bestMatch,
        resumeFileName: uploadedResume?.name
      };
      
      const newCandidate = await candidateAPI.addCandidate(candidateData);
      setCandidates(prevCandidates => [...prevCandidates, newCandidate]);
      
      form.resetFields();
      setResumeAnalysis(null);
      setUploadedResume(null);
      setFileList([]); // 清空文件列表
      message.success('候选人添加成功');
    } catch (error) {
      message.error('添加候选人失败，请稍后重试');
      console.error('Add candidate error:', error);
    }
  };

  const filteredCandidates = candidates.filter((c) => 
    c.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (t) => <Text strong>{t}</Text>
    },
    {
      title: "Position",
      dataIndex: "position",
      key: "position",
      width: 200
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (e) => <Link href={`mailto:${e}`}>{e}</Link>,
      width: 260
    },
    {
      title: "Applied",
      dataIndex: "appliedAt",
      key: "appliedAt",
      width: 160
    }
  ];

  return (
    <Space direction="vertical" size={20} style={{ width: "100%" }}>
      <Card 
        className="management-table-panel" 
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
            onClick: () => setOpenCandidate(record)
          })}
        />
      </Card>

      <Card className="form-panel" title="Add New Candidate (Resume Analysis)">
        <Form 
          layout="vertical" 
          form={form} 
          onFinish={handleAdd} 
          style={{ maxWidth: 600 }}
        >
          <Form.Item label="上传PDF简历" required>
            <Dragger {...uploadProps}>
              <p className="ant-upload-drag-icon">
                <UploadOutlined />
              </p>
              <p className="ant-upload-text">点击或拖拽PDF文件到此区域上传</p>
              <p className="ant-upload-hint">
                支持单个PDF文件上传，系统将自动分析简历内容
              </p>
            </Dragger>
          </Form.Item>

          {isAnalyzing && (
            <div style={{ textAlign: 'center', padding: '20px', marginBottom: '10px' }}>
              <Space size={16} align="center">
                <LoadingOutlined />
                <Text>正在分析简历，请稍候...</Text>
              </Space>
            </div>
          )}

          {resumeAnalysis && (
            <div style={{ 
              margin: '20px 0', 
              padding: '16px', 
              backgroundColor: '#f8fafc', 
              borderRadius: '8px', 
              border: '1px solid #e2e8f0' 
            }}>
              <h3 style={{ marginBottom: '12px', color: '#1e293b' }}>简历分析结果</h3>
              <div style={{ marginBottom: '16px' }}>
                <Text strong style={{ display: 'block', marginBottom: '4px' }}>最佳匹配职位：</Text>
                <Paragraph>{resumeAnalysis.bestMatch}</Paragraph>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <Text strong style={{ display: 'block', marginBottom: '4px' }}>基本信息：</Text>
                <div style={{ marginLeft: '16px' }}>
                  <div>姓名：{resumeAnalysis.resumeData.full_name}</div>
                  <div>邮箱：{resumeAnalysis.resumeData.email}</div>
                  <div>电话：{resumeAnalysis.resumeData.phone}</div>
                  <div>地点：{resumeAnalysis.resumeData.location}</div>
                </div>
              </div>
              {resumeAnalysis.resumeData.skills.length > 0 && (
                <div style={{ marginBottom: '12px' }}>
                  <Text strong style={{ display: 'block', marginBottom: '4px' }}>技能：</Text>
                  <div style={{ marginLeft: '16px' }}>
                    {resumeAnalysis.resumeData.skills.join(', ')}
                  </div>
                </div>
              )}
            </div>
          )}

          <Form.Item name="preferredPosition" label="意向职位" rules={[{ required: false }]}>
            <Input placeholder="如果需要手动指定意向职位" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" disabled={!resumeAnalysis}>
              添加候选人
            </Button>
          </Form.Item>
        </Form>
      </Card>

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
            <div><Text strong>Position:</Text> {openCandidate.position}</div>
            <div><Text strong>Applied At:</Text> {openCandidate.appliedAt}</div>
            {openCandidate.resumeFileName && (
              <div><Text strong>Resume:</Text> {openCandidate.resumeFileName}</div>
            )}
            {openCandidate.bestMatch && (
              <div>
                <Text strong>最佳匹配分析：</Text>
                <Paragraph>{openCandidate.bestMatch}</Paragraph>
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