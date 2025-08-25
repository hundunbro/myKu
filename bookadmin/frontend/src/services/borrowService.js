import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// 创建axios实例
const api = axios.create({
  baseURL: API_BASE_URL,
});

// 请求拦截器 - 添加token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const message = error.response?.data?.message || error.message || '请求失败';
    return Promise.reject(new Error(message));
  }
);

const borrowService = {
  // 用户借书
  borrowBook: async (bookId) => {
    try {
      const response = await api.post('/users/borrow', { bookId });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // 用户还书
  returnBook: async (recordId) => {
    try {
      const response = await api.put(`/users/return/${recordId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // 获取用户当前借阅记录
  getCurrentBorrows: async (params = {}) => {
    try {
      const { page = 1, limit = 10 } = params;
      const response = await api.get('/users/borrows/current', {
        params: { page, limit }
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // 获取用户借阅历史
  getBorrowHistory: async (params = {}) => {
    try {
      const { page = 1, limit = 10 } = params;
      const response = await api.get('/users/borrows/history', {
        params: { page, limit }
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // 管理员获取所有借阅记录
  getAllBorrows: async (params = {}) => {
    try {
      const { page = 1, limit = 10, status } = params;
      const response = await api.get('/admin/borrows', {
        params: { page, limit, status }
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // 管理员强制还书
  forceReturn: async (recordId) => {
    try {
      const response = await api.put(`/admin/borrows/${recordId}/return`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // 获取借阅统计
  getBorrowStats: async () => {
    try {
      const response = await api.get('/admin/borrows/stats');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // 获取热门图书统计
  getPopularBooks: async (params = {}) => {
    try {
      const { limit = 10 } = params;
      const response = await api.get('/admin/borrows/popular', {
        params: { limit }
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // 管理员删除借阅记录
  deleteBorrowRecord: async (recordId) => {
    try {
      const response = await api.delete(`/admin/borrows/${recordId}`);
      return response;
    } catch (error) {
      throw error;
    }
  }
};

export default borrowService;