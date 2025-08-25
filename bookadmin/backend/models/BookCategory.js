const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BookCategory = sequelize.define('BookCategory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'id'
  },
  book_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'book_id',
    references: {
      model: 'books',
      key: 'book_id'
    }
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'category_id',
    references: {
      model: 'categories',
      key: 'category_id'
    }
  }
}, {
  tableName: 'book_categories',
  timestamps: false
});

module.exports = BookCategory;