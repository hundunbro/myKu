const { Comment, User, Book } = require('../models');
const { Op } = require('sequelize');

// 获取指定图书的评论
const getBookComments = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const comments = await Comment.findAndCountAll({
      where: { book_id: bookId, parent_id: null }, // 只获取顶级评论
      include: [
        { model: User, attributes: ['user_id', 'username', 'avatar_url', 'role'] },
        { 
          model: Comment, 
          as: 'Replies',
          include: [{ model: User, attributes: ['user_id', 'username', 'avatar_url', 'role'] }]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      comments: comments.rows,
      total: comments.count,
      page: parseInt(page),
      totalPages: Math.ceil(comments.count / limit)
    });
  } catch (error) {
    console.error('获取图书评论失败:', error);
    res.status(500).json({ message: '服务器错误，获取图书评论失败' });
  }
};

// 获取所有评论（管理员功能）
const getAllComments = async (req, res) => {
  try {
    const { page = 1, limit = 10, keyword = '' } = req.query;
    const offset = (page - 1) * limit;

    // 构建查询条件
    let whereCondition = {};
    if (keyword) {
      whereCondition.content = { [Op.like]: `%${keyword}%` };
    }

    const comments = await Comment.findAndCountAll({
      where: whereCondition,
      include: [
        { model: User, attributes: ['user_id', 'username', 'avatar_url', 'role'] },
        { model: Book, attributes: ['book_id', 'title'] }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      comments: comments.rows,
      total: comments.count,
      page: parseInt(page),
      totalPages: Math.ceil(comments.count / limit)
    });
  } catch (error) {
    console.error('获取所有评论失败:', error);
    res.status(500).json({ message: '服务器错误，获取所有评论失败' });
  }
};

// 添加评论
const addComment = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { content, parentId } = req.body;
    const userId = req.user.userId;
    
    // 验证图书是否存在
    const book = await Book.findByPk(bookId);
    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }
    
    // 如果是回复评论，验证父评论是否存在
    if (parentId) {
      const parentComment = await Comment.findByPk(parentId);
      if (!parentComment) {
        return res.status(404).json({ message: '父评论不存在' });
      }
    }
    
    // 创建评论
    const newComment = await Comment.create({
      user_id: userId,
      book_id: bookId,
      content,
      parent_id: parentId || null
    });

    // 返回创建的评论（包含用户信息）
    const comment = await Comment.findByPk(newComment.comment_id, {
      include: [{ model: User, attributes: ['user_id', 'username', 'avatar_url', 'role'] }]
    });

    res.status(201).json({
      message: '评论添加成功',
      comment
    });
  } catch (error) {
    console.error('添加评论失败:', error);
    res.status(500).json({ message: '服务器错误，添加评论失败' });
  }
};

// 删除评论
const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.userId;
    const isAdmin = req.user.role === 'admin';

    // 查找评论
    const comment = await Comment.findByPk(commentId);
    if (!comment) {
      return res.status(404).json({ message: '评论不存在' });
    }

    // 权限检查：只有评论作者或管理员可以删除评论
    if (comment.user_id !== userId && !isAdmin) {
      return res.status(403).json({ message: '没有权限删除此评论' });
    }

    // 删除评论（级联删除会自动删除子评论）
    await comment.destroy();

    res.json({ message: '评论删除成功' });
  } catch (error) {
    console.error('删除评论失败:', error);
    res.status(500).json({ message: '服务器错误，删除评论失败' });
  }
};

// 获取用户的评论列表
const getUserComments = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const comments = await Comment.findAndCountAll({
      where: { 
        user_id: userId, 
        parent_id: null // 只获取主评论，不包括回复
      },
      include: [
        { model: User, attributes: ['user_id', 'username', 'avatar_url', 'role'] },
        { model: Book, attributes: ['book_id', 'title', 'cover_url'] },
        { 
          model: Comment, 
          as: 'Replies',
          include: [{ model: User, attributes: ['user_id', 'username', 'avatar_url', 'role'] }]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      comments: comments.rows,
      total: comments.count,
      page: parseInt(page),
      totalPages: Math.ceil(comments.count / limit)
    });
  } catch (error) {
    console.error('获取用户评论失败:', error);
    res.status(500).json({ message: '服务器错误，获取用户评论失败' });
  }
};

// 获取用户的回复列表
const getUserReplies = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    // 修改查询逻辑：查找别人对用户评论的回复
    const replies = await Comment.findAndCountAll({
      where: { 
        parent_id: { [Op.ne]: null } // 确保是回复
      },
      include: [
        { 
          model: User, 
          attributes: ['user_id', 'username', 'avatar_url', 'role'] 
        },
        { 
          model: Book, 
          attributes: ['book_id', 'title', 'cover_url'] 
        },
        {
          model: Comment,
          as: 'Parent', // 父评论（用户的原评论）
          attributes: ['comment_id', 'content', 'created_at'],
          where: {
            user_id: userId // 只获取对用户评论的回复
          },
          include: [
            { 
              model: User, 
              attributes: ['user_id', 'username', 'avatar_url', 'role'] 
            },
            { 
              model: Book, 
              attributes: ['book_id', 'title'] 
            }
          ]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      replies: replies.rows,
      total: replies.count,
      page: parseInt(page),
      totalPages: Math.ceil(replies.count / limit)
    });
  } catch (error) {
    console.error('获取用户回复失败:', error);
    res.status(500).json({ message: '服务器错误，获取用户回复失败', error: error.message });
  }
};

module.exports = {
  getBookComments,
  getAllComments,
  addComment,
  deleteComment,
  getUserComments,
  getUserReplies
};