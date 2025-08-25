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

// 获取所有图书
const getAllBooks = async (page = 1, limit = 10) => {
  try {
    const response = await api.get(`/books?page=${page}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '获取图书列表失败' };
  }
};

// 搜索图书
const searchBooks = async (keyword, page = 1, limit = 10) => {
  try {
    const response = await api.get(`/books/search?keyword=${keyword}&page=${page}&limit=${limit}`);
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

// 创建新图书
const createBook = async (bookData) => {
  try {
    // 检查是否是FormData类型，如果是则需要特殊处理
    const config = bookData instanceof FormData ? {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    } : {};
    
    const response = await api.post('/books', bookData, config);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '创建图书失败' };
  }
};

// 更新图书信息
const updateBook = async (bookId, bookData) => {
  try {
    // 检查是否是FormData类型，如果是则需要特殊处理
    const config = bookData instanceof FormData ? {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    } : {};
    
    const response = await api.put(`/books/${bookId}`, bookData, config);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '更新图书信息失败' };
  }
};

// 删除图书
const deleteBook = async (bookId) => {
  try {
    const response = await api.delete(`/books/${bookId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '删除图书失败' };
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

// 创建新分类
const createCategory = async (categoryData) => {
  try {
    const response = await api.post('/categories', categoryData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '创建分类失败' };
  }
};

// 更新分类
const updateCategory = async (categoryId, categoryData) => {
  try {
    const response = await api.put(`/categories/${categoryId}`, categoryData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '更新分类失败' };
  }
};

// 删除分类
const deleteCategory = async (categoryId) => {
  try {
    const response = await api.delete(`/categories/${categoryId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: '删除分类失败' };
  }
};

const bookService = {
  getAllBooks,
  searchBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory
};

export default bookService;
