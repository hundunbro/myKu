const sequelize = require('../config/database');
const User = require('./User');
const Book = require('./Book');
const Category = require('./Category');
const BookCategory = require('./BookCategory');
const BorrowRecord = require('./BorrowRecord'); 
const Comment = require('./Comment');

// 设置关联关系

// 图书与分类多对多关系
Book.belongsToMany(Category, { 
  through: BookCategory,
  foreignKey: 'book_id',
  otherKey: 'category_id',
  onDelete: 'CASCADE'  // 添加级联删除
});
Category.belongsToMany(Book, { 
  through: BookCategory,
  foreignKey: 'category_id',
  otherKey: 'book_id',
  onDelete: 'CASCADE'  // 添加级联删除
});

// 用户与借阅记录一对多关系
User.hasMany(BorrowRecord, { 
  foreignKey: 'user_id',
  onDelete: 'CASCADE'
});
BorrowRecord.belongsTo(User, { foreignKey: 'user_id' });

// 图书与借阅记录一对多关系
Book.hasMany(BorrowRecord, { 
  foreignKey: 'book_id',
  onDelete: 'CASCADE'
});
BorrowRecord.belongsTo(Book, { foreignKey: 'book_id' });

// 用户与评论一对多关系
User.hasMany(Comment, { 
  foreignKey: 'user_id',
  onDelete: 'CASCADE'  // 添加级联删除
});
Comment.belongsTo(User, { foreignKey: 'user_id' });

// 图书与评论一对多关系
Book.hasMany(Comment, { 
  foreignKey: 'book_id',
  onDelete: 'CASCADE'  // 添加级联删除
});
Comment.belongsTo(Book, { foreignKey: 'book_id' });

// 评论自关联（支持回复功能）
Comment.hasMany(Comment, { 
  as: 'Replies', 
  foreignKey: 'parent_id',
  onDelete: 'CASCADE'  // 添加级联删除
});
Comment.belongsTo(Comment, { 
  as: 'Parent', 
  foreignKey: 'parent_id'
});

// 同步数据库
const syncDatabase = async () => {
  try {
    // 临时使用 {force: true} 重新创建表结构以应用级联删除
    // 注意：这会删除所有现有数据
    await sequelize.sync({ alter: true }); // 改回 alter: true
    console.log('数据库同步完成');
  } catch (error) {
    console.error('数据库同步失败:', error);
  }
};

// 导出模型和同步函数
module.exports = {
  User,
  Book,
  Category,
  BookCategory,
  BorrowRecord, 
  Comment,
  syncDatabase
};