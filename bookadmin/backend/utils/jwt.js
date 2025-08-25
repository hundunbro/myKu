const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

// 生成JWT令牌
const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' } // 令牌有效期24小时
  );
};

// 验证JWT令牌
const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return { success: true, data: decoded };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

module.exports = {
  generateToken,
  verifyToken
};