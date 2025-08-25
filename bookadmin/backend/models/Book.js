const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Book = sequelize.define('Book', {
  book_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'book_id'
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'title'
  },
  author: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'author'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'description'
  },
  cover_url: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'cover_url'
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    field: 'stock'
  }
}, {
  tableName: 'books',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Book;