const { verifyToken } = require('../utils/jwt');

// 验证用户是否已登录
const authenticate = (req, res, next) => {
  // 从请求头获取令牌
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: '未提供认证令牌' });
  }

  const token = authHeader.split(' ')[1];
  const result = verifyToken(token);

  if (!result.success) {
    return res.status(401).json({ message: '无效的令牌或令牌已过期' });
  }

  // 将用户信息添加到请求对象
  req.user = result.data;
  next();
};

// 验证用户是否为管理员
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: '权限不足，需要管理员权限' });
  }
  next();
};

module.exports = {
  authenticate,
  isAdmin
};