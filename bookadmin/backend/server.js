const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs'); 
const { syncDatabase } = require('./models');

// 导入路由
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');

// 加载环境变量
dotenv.config();

// 创建Express应用
const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 确保上传目录存在
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('创建上传目录:', uploadDir);
}

// 静态文件目录（用于存储上传的图片等）
app.use('/uploads', express.static(uploadDir));

// 路由
app.get('/', (req, res) => {
  res.json({ message: '欢迎使用图书借阅与管理平台API' });
});

// API路由
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: '服务器内部错误' });
});

// 同步数据库
syncDatabase();

// 启动服务器
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
});