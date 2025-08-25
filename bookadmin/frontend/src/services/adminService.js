import axios from 'axios';

const API_URL = 'http://localhost:5000/api/admin';

// 创建axios实例
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器 - 添加token到请求头
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 获取所有用户
const getAllUsers = async (page = 1, limit = 10) => {
  try {
    const response = await api.get(`/users?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取用户列表失败' };
  }
};

// 搜索用户
const searchUsers = async (keyword, page = 1, limit = 10) => {
  try {
    const response = await api.get(`/users/search?keyword=${keyword}&page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '搜索用户失败' };
  }
};

// 创建新用户
const createUser = async (userData) => {
  try {
    const response = await api.post('/users', userData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '创建用户失败' };
  }
};

// 更新用户信息
const updateUser = async (userId, userData) => {
  try {
    const response = await api.put(`/users/${userId}`, userData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '更新用户信息失败' };
  }
};

// 删除用户
const deleteUser = async (userId) => {
  try {
    const response = await api.delete(`/users/${userId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '删除用户失败' };
  }
};

// 添加评论管理相关方法

// 获取所有评论
const getAllComments = async (page = 1, limit = 10, keyword = '') => {
  try {
    let url = `/comments?page=${page}&limit=${limit}`;
    if (keyword) {
      url += `&keyword=${encodeURIComponent(keyword)}`;
    }
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取评论列表失败' };
  }
};

// 删除评论
const deleteComment = async (commentId) => {
  try {
    const response = await api.delete(`/comments/${commentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '删除评论失败' };
  }
};

// 添加评论管理相关方法到 adminService 对象
const adminService = {
  getAllUsers,
  searchUsers,
  createUser,
  updateUser,
  deleteUser,
  getAllComments,
  deleteComment
};

export default adminService;