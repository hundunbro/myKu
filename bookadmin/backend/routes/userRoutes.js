const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const commentController = require('../controllers/commentController');
const borrowController = require('../controllers/borrowController');
const { authenticate } = require('../middlewares/auth');
const multer = require('multer');
const path = require('path');

// 配置文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'avatar-' + uniqueSuffix + ext);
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

// 用户注册
router.post('/register', userController.register);

// 用户登录
router.post('/login', userController.login);

// 获取当前用户信息（需要认证）
router.get('/me', authenticate, userController.getCurrentUser);

// 更新当前用户信息（需要认证）
router.put('/me', authenticate, upload.single('avatar'), userController.updateCurrentUser);

// 图书相关路由
router.get('/books', userController.getAllBooks);
router.get('/books/search', userController.searchBooks);
router.get('/books/:id', userController.getBookById);
router.get('/categories', userController.getAllCategories);

// 借阅相关路由
router.post('/borrow', authenticate, borrowController.borrowBook);
router.put('/return/:recordId', authenticate, borrowController.returnBook);
router.get('/borrows/current', authenticate, borrowController.getCurrentBorrows);
router.get('/borrows/history', authenticate, borrowController.getBorrowHistory);

// 评论相关路由
router.get('/books/:bookId/comments', commentController.getBookComments);
router.post('/books/:bookId/comments', authenticate, commentController.addComment);
router.delete('/comments/:commentId', authenticate, commentController.deleteComment);
// 用户评论管理路由
router.get('/my-comments', authenticate, commentController.getUserComments);
router.get('/my-replies', authenticate, commentController.getUserReplies);

module.exports = router;