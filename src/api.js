// src/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // 由 Vite 代理到 http://127.0.0.1:3001
  timeout: 10000,
});

// 只保留一个拦截器，返回 res.data
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    console.error('API request error:', err);
    return Promise.reject(err);
  }
);

// 支持数组或 { key: [...] } 结构的解包
const unwrap = (data, key) => {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data[key])) return data[key];
  return [];
};

export const dbAPI = {
  // 小 ping：用于探测后端是否就绪
  async ping() {
    try {
      await api.get('/jobs', { params: { _limit: 1 } }); // json-server 一定存在 /jobs
      return true;
    } catch {
      return false;
    }
  },

  // Jobs
  async getAllJobs() {
    const data = await api.get('/jobs');     // 失败直接抛错，交给 App.jsx 处理
    return unwrap(data, 'jobs');
  },
  async addJob(job) {
    try {
      const data = await api.post('/jobs', job);
      return data;
    } catch (e) {
      console.error('addJob failed, return local object with id');
      return { ...job, id: job.id ?? Date.now() }; // demo 兜底，避免 UI 崩
    }
  },
  async deleteJob(id) {
    try {
      await api.delete(`/jobs/${id}`);
      return true;
    } catch (e) {
      console.error('Failed to delete job:', e);
      return false;
    }
  },

  // Candidates
  async getAllCandidates() {
    const data = await api.get('/candidates'); // 失败直接抛错
    return unwrap(data, 'candidates');
  },
  async addCandidate(candidate) {
    try {
      const data = await api.post('/candidates', candidate);
      return data;
    } catch (e) {
      console.error('addCandidate failed, return local object with id');
      return { ...candidate, id: candidate.id ?? Date.now() };
    }
  },
  async deleteCandidate(id) {
    try {
      await api.delete(`/candidates/${id}`);
      return true;
    } catch (e) {
      console.error('Failed to delete candidate:', e);
      return false;
    }
  },
};

export const uploadAPI = {
  // 仅上传 PDF 到后端
  async uploadResume(file) {
    const form = new FormData();
    form.append('resume', file);
    // 如果你没有真实 /upload 接口，可以先注释掉这行，或在后端补 /upload
    return api.post('/upload', form);
  },
};

export default api;
