const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BorrowRecord = sequelize.define('BorrowRecord', {
  record_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'record_id'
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
  borrow_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'borrow_date'
  },
  due_date: {
    type: DataTypes.DATE,
    allowNull: true,  // 允许 NULL
    field: 'due_date'
  },
  return_date: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'return_date'
  },
  status: {
    type: DataTypes.ENUM('borrowed', 'returned'),
    defaultValue: 'borrowed',
    field: 'status'
  }
}, {
  tableName: 'borrow_records',
  timestamps: false
});

module.exports = BorrowRecord;