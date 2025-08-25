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

// 获取所有图书 - 支持对象参数
const getAllBooks = async (params, secondParam) => {
  // 检查参数是否为对象
  let page = 1;
  let limit = 10;
  
  if (typeof params === 'object') {
    page = params.page || 1;
    limit = params.limit || 10;
  } else {
    // 兼容旧的调用方式
    page = params || 1;
    limit = secondParam || 10;
  }
  
  try {
    const response = await api.get(`/books?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取图书列表失败' };
  }
};

// 搜索图书 - 支持对象参数
const searchBooks = async (params, secondParam, thirdParam, fourthParam) => {
  // 检查参数是否为对象
  let keyword = '';
  let page = 1;
  let limit = 10;
  let categoryId = null;
  
  if (typeof params === 'object') {
    keyword = params.keyword || '';
    page = params.page || 1;
    limit = params.limit || 10;
    categoryId = params.categoryId || null;
  } else {
    // 兼容旧的调用方式
    keyword = params || '';
    page = secondParam || 1;
    limit = thirdParam || 10;
    categoryId = fourthParam || null;
  }
  
  try {
    let url = `/books/search?page=${page}&limit=${limit}`;
    
    if (keyword) {
      url += `&keyword=${encodeURIComponent(keyword)}`;
    }
    
    if (categoryId) {
      url += `&categoryId=${categoryId}`;
    }
    
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '搜索图书失败' };
  }
};

// 获取图书详情
const getBookById = async (bookId) => {
  try {
    const response = await api.get(`/books/${bookId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取图书详情失败' };
  }
};

// 获取所有分类
const getAllCategories = async () => {
  try {
    const response = await api.get('/categories');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取分类列表失败' };
  }
};

const userBookService = {
  getAllBooks,
  searchBooks,
  getBookById,
  getAllCategories
};

export default userBookService;