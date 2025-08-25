const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Comment = sequelize.define('Comment', {
  comment_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'comment_id'
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'user_id'
    },
    onDelete: 'CASCADE'  // 添加级联删除
  },
  book_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'book_id',
    references: {
      model: 'books',
      key: 'book_id'
    },
    onDelete: 'CASCADE'  // 添加级联删除
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'content'
  },
  parent_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'parent_id',
    references: {
      model: 'comments',
      key: 'comment_id'
    },
    onDelete: 'CASCADE'  // 添加级联删除（用于回复评论）
  }
}, {
  tableName: 'comments',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Comment;