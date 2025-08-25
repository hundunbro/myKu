import axios from 'axios';

const API_URL = 'http://localhost:5000/api/users';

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

// 用户注册
const register = async (userData) => {
  try {
    const response = await api.post('/register', userData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '注册失败，请稍后再试' };
  }
};

// 用户登录
const login = async (credentials) => {
  try {
    const response = await api.post('/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '登录失败，请检查用户名和密码' };
  }
};

// 获取当前用户信息
const getCurrentUser = async () => {
  try {
    const response = await api.get('/me');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取用户信息失败' };
  }
};

// 更新用户信息
const updateUserProfile = async (userData) => {
  try {
    // 检查是否是FormData对象（包含头像上传）
    if (userData instanceof FormData) {
      const response = await axios.put(`${API_URL}/me`, userData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      return response.data;
    } else {
      // 不包含头像，使用JSON格式
      const response = await api.put('/me', userData);
      return response.data;
    }
  } catch (error) {
    throw error.response?.data || { message: '更新用户信息失败' };
  }
};

// 退出登录
const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// 检查是否已登录
const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

// 获取存储的用户信息
const getStoredUser = () => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

const authService = {
  register,
  login,
  getCurrentUser,
  updateUserProfile,
  logout,
  isAuthenticated,
  getStoredUser
};

export default authService;