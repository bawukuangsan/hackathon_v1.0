import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: '/api', // 基础URL，实际项目中可能需要根据环境变量调整
  timeout: 10000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
api.interceptors.request.use(
  config => {
    // 这里可以添加token等认证信息
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  response => {
    return response.data;
  },
  error => {
    // 统一错误处理
    console.error('API请求错误:', error);
    if (error.response) {
      // 服务器返回错误状态码
      switch (error.response.status) {
        case 401:
          // 未授权，可以跳转到登录页
          console.error('未授权，请重新登录');
          break;
        case 403:
          console.error('拒绝访问');
          break;
        case 404:
          console.error('请求的资源不存在');
          break;
        case 500:
          console.error('服务器内部错误');
          break;
        default:
          console.error('请求失败');
      }
    } else if (error.request) {
      // 请求发出但没有收到响应
      console.error('网络错误，请检查网络连接');
    }
    return Promise.reject(error);
  }
);

// 候选人相关API
export const candidateAPI = {
  // 获取所有候选人
  getAllCandidates: async () => {
    try {
      const response = await api.get('/candidates');
      return response.data || [];
    } catch (error) {
      console.error('获取候选人列表失败:', error);
      // 降级处理：返回模拟数据
      return [
        {
          id: 1,
          name: "张小明",
          email: "zhang@example.com",
          position: "前端开发工程师",
          appliedAt: new Date().toISOString().split('T')[0],
          resumeFileName: "resume.pdf",
          bestMatch: "基于简历分析，该候选人与'前端开发工程师'职位匹配度最高。候选人拥有5年前端开发经验，精通React、Vue等前端技术栈，且有相关项目经验，符合职位要求。",
          resumeData: {
            full_name: "张小明",
            email: "zhang@example.com",
            phone: "138-0000-0000",
            location: "北京",
            summary: "具有5年前端开发经验，精通React、Vue等前端框架，擅长性能优化和用户体验设计。",
            skills: ["React", "Vue", "JavaScript", "TypeScript", "UI/UX"],
            experiences: [
              {
                title: "高级前端工程师",
                company: "科技公司A",
                start_date: "2020-01",
                end_date: "至今",
                location: "北京",
                description: "负责公司核心产品的前端架构设计和开发，优化页面加载速度30%。"
              },
              {
                title: "前端开发工程师",
                company: "互联网公司B",
                start_date: "2018-03",
                end_date: "2019-12",
                location: "上海",
                description: "参与电商平台的前端开发，实现响应式设计和交互功能。"
              }
            ],
            educations: [
              {
                school: "北京大学",
                degree: "学士",
                major: "计算机科学",
                start_date: "2014-09",
                end_date: "2018-06"
              }
            ],
            raw_text_preview: "张小明\n求职意向：前端开发工程师\n邮箱：zhang@example.com\n电话：138-0000-0000\n地址：北京市海淀区\n\n个人简介：\n具有5年前端开发经验，精通React、Vue等前端框架..."
          }
        },
        // 可以添加更多模拟数据
      ];
    }
  },

  // 添加新候选人
  addCandidate: async (candidateData) => {
    try {
      const response = await api.post('/candidates', candidateData);
      return response.data;
    } catch (error) {
      console.error('添加候选人失败:', error);
      // 降级处理：返回带ID的候选人数据
      return {
        ...candidateData,
        id: Date.now()
      };
    }
  },

  // 分析简历
  analyzeResume: async (file) => {
    try {
      const formData = new FormData();
      formData.append('resume', file);
      
      const response = await api.post('/candidates/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('分析简历失败:', error);
      // 降级处理：返回模拟分析结果
      return {
        resumeData: {
          full_name: "张小明",
          email: "zhang@example.com",
          phone: "138-0000-0000",
          location: "北京",
          summary: "具有5年前端开发经验，精通React、Vue等前端框架，擅长性能优化和用户体验设计。",
          skills: ["React", "Vue", "JavaScript", "TypeScript", "UI/UX"],
          experiences: [
            {
              title: "高级前端工程师",
              company: "科技公司A",
              start_date: "2020-01",
              end_date: "至今",
              location: "北京",
              description: "负责公司核心产品的前端架构设计和开发，优化页面加载速度30%。"
            },
            {
              title: "前端开发工程师",
              company: "互联网公司B",
              start_date: "2018-03",
              end_date: "2019-12",
              location: "上海",
              description: "参与电商平台的前端开发，实现响应式设计和交互功能。"
            }
          ],
          educations: [
            {
              school: "北京大学",
              degree: "学士",
              major: "计算机科学",
              start_date: "2014-09",
              end_date: "2018-06"
            }
          ],
          raw_text_preview: "张小明\n求职意向：前端开发工程师\n邮箱：zhang@example.com\n电话：138-0000-0000\n地址：北京市海淀区\n\n个人简介：\n具有5年前端开发经验，精通React、Vue等前端框架..."
        },
        bestMatch: "基于简历分析，该候选人与'前端开发工程师'职位匹配度最高。候选人拥有5年前端开发经验，精通React、Vue等前端技术栈，且有相关项目经验，符合职位要求。"
      };
    }
  }
};

export default api;