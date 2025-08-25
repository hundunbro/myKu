const express = require('express');
const router = express.Router();
const adminUserController = require('../controllers/adminUserController');
const adminBookController = require('../controllers/adminBookController');
const commentController = require('../controllers/commentController');
const borrowController = require('../controllers/borrowController');
const { authenticate, isAdmin } = require('../middlewares/auth');
const multer = require('multer');
const path = require('path');

// 配置图书封面上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'cover-' + uniqueSuffix + ext);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 限制5MB
  fileFilter: (req, file, cb) => {
    // 只允许上传图片
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传图片文件'), false);
    }
  }
});

// 所有管理员路由都需要认证和管理员权限
router.use(authenticate, isAdmin);

// 用户管理
router.get('/users', adminUserController.getAllUsers);
router.get('/users/search', adminUserController.searchUsers);
router.post('/users', adminUserController.createUser); 
router.put('/users/:id', adminUserController.updateUser);
router.delete('/users/:id', adminUserController.deleteUser);

// 图书管理
router.get('/books', adminBookController.getAllBooks);
router.get('/books/search', adminBookController.searchBooks);
router.get('/books/:id', adminBookController.getBookById);
router.post('/books', upload.single('cover'), adminBookController.createBook);
router.put('/books/:id', upload.single('cover'), adminBookController.updateBook);
router.delete('/books/:id', adminBookController.deleteBook);

// 分类管理
router.get('/categories', adminBookController.getAllCategories);
router.post('/categories', adminBookController.createCategory);
router.put('/categories/:id', adminBookController.updateCategory);
router.delete('/categories/:id', adminBookController.deleteCategory);

// 评论管理
router.get('/comments', commentController.getAllComments);
router.delete('/comments/:commentId', commentController.deleteComment);

// 借阅管理
router.get('/borrows', borrowController.getAllBorrows);
router.put('/borrows/:recordId/return', borrowController.forceReturn);
router.delete('/borrows/:recordId', borrowController.deleteBorrowRecord); 
router.get('/borrows/stats', borrowController.getBorrowStats);
router.get('/borrows/popular', borrowController.getPopularBooks);

module.exports = router;