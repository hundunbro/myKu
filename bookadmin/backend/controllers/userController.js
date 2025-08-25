const { User, Book, Category, BookCategory } = require('../models');
const { generateToken } = require('../utils/jwt');
const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');

// 用户注册
const register = async (req, res) => {
  try {
    const { username, password, phone } = req.body;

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
      role: 'user' // 默认为普通用户
    });

    // 生成JWT令牌
    const token = generateToken(newUser.user_id, newUser.role);

    res.status(201).json({
      message: '注册成功',
      user: {
        id: newUser.user_id,
        username: newUser.username,
        role: newUser.role
      },
      token
    });
  } catch (error) {
    console.error('注册失败:', error);
    res.status(500).json({ message: '服务器错误，注册失败' });
  }
};

// 用户登录
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // 查找用户
    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(401).json({ message: '用户名或密码不正确' });
    }

    // 验证密码
    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: '用户名或密码不正确' });
    }

    // 生成JWT令牌
    const token = generateToken(user.user_id, user.role);

    res.json({
      message: '登录成功',
      user: {
        id: user.user_id,
        username: user.username,
        role: user.role,
        avatar_url: user.avatar_url
      },
      token
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({ message: '服务器错误，登录失败' });
  }
};

// 获取当前用户信息
const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findByPk(userId, {
      attributes: ['user_id', 'username', 'phone', 'avatar_url', 'role', 'created_at']
    });

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    res.json({
      user: {
        id: user.user_id,
        username: user.username,
        phone: user.phone,
        avatar_url: user.avatar_url,
        role: user.role,
        created_at: user.created_at
      }
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ message: '服务器错误，获取用户信息失败' });
  }
};

// 更新当前用户信息
const updateCurrentUser = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { username, password, phone } = req.body;
    const user = await User.findByPk(userId);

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

    // 更新密码和手机号
    if (password) user.password = password;
    if (phone) user.phone = phone;

    // 处理头像上传
    if (req.file) {
      // 如果已有头像，删除旧文件
      if (user.avatar_url) {
        const oldAvatarPath = path.join(__dirname, '..', user.avatar_url);
        if (fs.existsSync(oldAvatarPath)) {
          try {
            fs.unlinkSync(oldAvatarPath);
          } catch (err) {
            console.error('删除旧头像失败:', err);
          }
        }
      }
      // 设置新头像路径
      user.avatar_url = `/uploads/${req.file.filename}`;
      
      // 确保数据库更新成功
      try {
        await user.save();
      } catch (dbError) {
        console.error('保存用户信息到数据库失败:', dbError);
        throw dbError;
      }
    }

    await user.save();

    res.json({
      message: '用户信息更新成功',
      user: {
        id: user.user_id,
        username: user.username,
        phone: user.phone,
        avatar_url: user.avatar_url,
        role: user.role
      }
    });
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.status(500).json({ message: '服务器错误，更新用户信息失败' });
  }
};

// 获取所有图书
const getAllBooks = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const books = await Book.findAndCountAll({
      include: [{ model: Category }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']],
      distinct: true
    });

    res.json({
      books: books.rows,
      total: books.count,
      page: parseInt(page),
      totalPages: Math.ceil(books.count / limit)
    });
  } catch (error) {
    console.error('获取图书列表失败:', error);
    res.status(500).json({ message: '服务器错误，获取图书列表失败' });
  }
};

// 搜索图书
const searchBooks = async (req, res) => {
  try {
    const { keyword, categoryId, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let whereCondition = {};
    
    // 如果有关键词，按标题或作者搜索
    if (keyword && !keyword.startsWith('category:')) {
      whereCondition = {
        [Op.or]: [
          { title: { [Op.like]: `%${keyword}%` } },
          { author: { [Op.like]: `%${keyword}%` } }
        ]
      };
    }
    
    // 构建查询选项
    const queryOptions = {
      where: whereCondition,
      include: [{ model: Category }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']],
      distinct: true
    };
    
    // 如果有分类ID参数，添加分类过滤
    if (categoryId) {
      queryOptions.include = [{
        model: Category,
        where: { category_id: categoryId }
      }];
    } else if (keyword && keyword.startsWith('category:')) {
      // 处理 category:ID 格式的关键词
      const catId = keyword.split(':')[1];
      if (catId) {
        queryOptions.include = [{
          model: Category,
          where: { category_id: catId }
        }];
      }
    }

    const books = await Book.findAndCountAll(queryOptions);

    res.json({
      books: books.rows,
      total: books.count,
      page: parseInt(page),
      totalPages: Math.ceil(books.count / limit)
    });
  } catch (error) {
    console.error('搜索图书失败:', error);
    res.status(500).json({ message: '服务器错误，搜索图书失败' });
  }
};

// 获取图书详情
const getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    const book = await Book.findByPk(id, {
      include: [{ model: Category }]
    });

    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }

    res.json(book);
  } catch (error) {
    console.error('获取图书详情失败:', error);
    res.status(500).json({ message: '服务器错误，获取图书详情失败' });
  }
};

// 获取所有分类
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.findAll();
    res.json(categories);
  } catch (error) {
    console.error('获取分类列表失败:', error);
    res.status(500).json({ message: '服务器错误，获取分类列表失败' });
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  updateCurrentUser,
  getAllBooks,
  searchBooks,
  getBookById,
  getAllCategories
};