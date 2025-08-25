const { User } = require('../models');
const { Op } = require('sequelize');

// 获取所有用户
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const users = await User.findAndCountAll({
      attributes: ['user_id', 'username', 'phone', 'avatar_url', 'role', 'created_at'],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      users: users.rows,
      total: users.count,
      page: parseInt(page),
      totalPages: Math.ceil(users.count / limit)
    });
  } catch (error) {
    console.error('获取用户列表失败:', error);
    res.status(500).json({ message: '服务器错误，获取用户列表失败' });
  }
};

// 搜索用户
const searchUsers = async (req, res) => {
  try {
    const { keyword, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    if (!keyword) {
      return res.status(400).json({ message: '请提供搜索关键词' });
    }

    const users = await User.findAndCountAll({
      where: {
        [Op.or]: [
          { username: { [Op.like]: `%${keyword}%` } },
          { phone: { [Op.like]: `%${keyword}%` } }
        ]
      },
      attributes: ['user_id', 'username', 'phone', 'avatar_url', 'role', 'created_at'],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      users: users.rows,
      total: users.count,
      page: parseInt(page),
      totalPages: Math.ceil(users.count / limit)
    });
  } catch (error) {
    console.error('搜索用户失败:', error);
    res.status(500).json({ message: '服务器错误，搜索用户失败' });
  }
};

// 更新用户信息（管理员权限）
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, phone, role, password } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 如果要更改用户名，检查是否已存在
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ where: { username } });
      if (existingUser) {
        return res.status(400).json({ message: '用户名已存在' });
      }
      user.username = username;
    }

    // 更新其他字段
    if (phone) user.phone = phone;
    if (role && ['user', 'admin'].includes(role)) user.role = role;
    
    // 如果有密码，直接设置到实例上，这样会触发beforeUpdate钩子
    if (password && password.trim()) {
      user.password = password;
    }

    // 使用save方法而不是update方法，确保钩子被触发
    await user.save();

    res.json({
      message: '用户信息更新成功',
      user: {
        id: user.user_id,
        username: user.username,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.status(500).json({ message: '服务器错误，更新用户信息失败' });
  }
};

// 删除用户
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 不允许删除自己
    if (parseInt(id) === req.user.userId) {
      return res.status(400).json({ message: '不能删除当前登录的管理员账户' });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    await user.destroy();
    res.json({ message: '用户删除成功' });
  } catch (error) {
    console.error('删除用户失败:', error);
    res.status(500).json({ message: '服务器错误，删除用户失败' });
  }
};

// 创建新用户（管理员权限）
const createUser = async (req, res) => {
  try {
    const { username, password, phone, role } = req.body;

    // 检查必填字段
    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码为必填项' });
    }

    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({ message: '用户名已存在' });
    }

    // 创建新用户
    const newUser = await User.create({
      username,
      password, // 密码会在模型的beforeCreate钩子中自动加密
      phone: phone || null,
      role: role && ['user', 'admin'].includes(role) ? role : 'user' // 默认为普通用户
    });

    res.status(201).json({
      message: '用户创建成功',
      user: {
        id: newUser.user_id,
        username: newUser.username,
        phone: newUser.phone,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error('创建用户失败:', error);
    res.status(500).json({ message: '服务器错误，创建用户失败' });
  }
};

module.exports = {
  getAllUsers,
  searchUsers,
  createUser,
  updateUser,
  deleteUser
};