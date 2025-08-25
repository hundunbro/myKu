import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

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

// 获取图书评论
const getBookComments = async (bookId, page = 1, limit = 10) => {
  try {
    const response = await api.get(`/users/books/${bookId}/comments?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取评论失败' };
  }
};

// 添加评论
const addComment = async (bookId, content, parentId = null) => {
  try {
    const response = await api.post(`/users/books/${bookId}/comments`, { content, parentId });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '添加评论失败' };
  }
};

// 删除评论
const deleteComment = async (commentId) => {
  try {
    const response = await api.delete(`/users/comments/${commentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '删除评论失败' };
  }
};

// 管理员获取所有评论
const getAllComments = async (page = 1, limit = 10, keyword = '') => {
  try {
    let url = `/admin/comments?page=${page}&limit=${limit}`;
    if (keyword) {
      url += `&keyword=${encodeURIComponent(keyword)}`;
    }
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取评论列表失败' };
  }
};

// 获取用户的评论列表
const getUserComments = async (page = 1, limit = 10) => {
  try {
    const response = await api.get(`/users/my-comments?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取我的评论失败' };
  }
};

// 获取用户的回复列表
const getUserReplies = async (page = 1, limit = 10) => {
  try {
    const response = await api.get(`/users/my-replies?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取我的回复失败' };
  }
};

const commentService = {
  getBookComments,
  addComment,
  deleteComment,
  getAllComments,
  getUserComments,
  getUserReplies
};

export default commentService;