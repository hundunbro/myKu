const { Book, Category, BookCategory, BorrowRecord, Comment } = require('../models');
const { Op } = require('sequelize');
const fs = require('fs');
const path = require('path');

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
    const { keyword, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const books = await Book.findAndCountAll({
      where: {
        [Op.or]: [
          { title: { [Op.like]: `%${keyword}%` } },
          { author: { [Op.like]: `%${keyword}%` } }
        ]
      },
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

// 创建新图书
const createBook = async (req, res) => {
  try {
    const { title, author, description, stock, categories } = req.body;
    let coverUrl = null;

    // 处理封面图片上传
    if (req.file) {
      coverUrl = `/uploads/${req.file.filename}`;
    }

    // 创建图书
    const newBook = await Book.create({
      title,
      author,
      description,
      cover_url: coverUrl,
      stock: parseInt(stock) || 0
    });

    // 处理分类关联
    if (categories && categories.length > 0) {
      const categoryIds = Array.isArray(categories) ? categories : JSON.parse(categories);
      await Promise.all(
        categoryIds.map(categoryId =>
          BookCategory.create({
            book_id: newBook.book_id,
            category_id: categoryId
          })
        )
      );
    }

    res.status(201).json({
      message: '图书创建成功',
      book: newBook
    });
  } catch (error) {
    console.error('创建图书失败:', error);
    res.status(500).json({ message: '服务器错误，创建图书失败' });
  }
};

// 更新图书信息
const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, description, stock, categories } = req.body;
    
    // 查找图书
    const book = await Book.findByPk(id);
    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }

    // 处理封面图片上传
    let coverUrl = book.cover_url;
    if (req.file) {
      // 如果有旧图片，删除它
      if (book.cover_url) {
        const oldImagePath = path.join(__dirname, '..', book.cover_url);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      coverUrl = `/uploads/${req.file.filename}`;
    }

    // 更新图书信息
    await book.update({
      title,
      author,
      description,
      cover_url: coverUrl,
      stock: parseInt(stock) || book.stock
    });

    // 处理分类关联
    if (categories) {
      // 删除旧的关联
      await BookCategory.destroy({ where: { book_id: id } });
      
      // 添加新的关联
      const categoryIds = Array.isArray(categories) ? categories : JSON.parse(categories);
      if (categoryIds.length > 0) {
        await Promise.all(
          categoryIds.map(categoryId =>
            BookCategory.create({
              book_id: id,
              category_id: categoryId
            })
          )
        );
      }
    }

    res.json({
      message: '图书更新成功',
      book
    });
  } catch (error) {
    console.error('更新图书失败:', error);
    res.status(500).json({ message: '服务器错误，更新图书失败' });
  }
};

// 删除图书
const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找图书
    const book = await Book.findByPk(id);
    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }

    // 删除图书封面图片
    if (book.cover_url) {
      const imagePath = path.join(__dirname, '..', book.cover_url);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    // 删除图书分类关联
    await BookCategory.destroy({ where: { book_id: id } });
    
    // 删除图书（借阅记录和评论会自动级联删除）
    await book.destroy();

    res.json({ message: '图书删除成功' });
  } catch (error) {
    console.error('删除图书失败:', error);
    res.status(500).json({ message: '服务器错误，删除图书失败' });
  }
};

// 获取所有分类
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [['name', 'ASC']]
    });

    res.json(categories);
  } catch (error) {
    console.error('获取分类列表失败:', error);
    res.status(500).json({ message: '服务器错误，获取分类列表失败' });
  }
};

// 创建新分类
const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    // 检查分类名是否已存在
    const existingCategory = await Category.findOne({ where: { name } });
    if (existingCategory) {
      return res.status(400).json({ message: '分类名已存在' });
    }

    // 创建分类
    const newCategory = await Category.create({ name });

    res.status(201).json({
      message: '分类创建成功',
      category: newCategory
    });
  } catch (error) {
    console.error('创建分类失败:', error);
    res.status(500).json({ message: '服务器错误，创建分类失败' });
  }
};

// 更新分类
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    // 查找分类
    const category = await Category.findByPk(id);
    if (!category) {
      return res.status(404).json({ message: '分类不存在' });
    }

    // 检查分类名是否已存在
    const existingCategory = await Category.findOne({
      where: {
        name,
        category_id: { [Op.ne]: id }
      }
    });
    if (existingCategory) {
      return res.status(400).json({ message: '分类名已存在' });
    }

    // 更新分类
    await category.update({ name });

    res.json({
      message: '分类更新成功',
      category
    });
  } catch (error) {
    console.error('更新分类失败:', error);
    res.status(500).json({ message: '服务器错误，更新分类失败' });
  }
};

// 删除分类
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('接收到删除分类请求，ID:', id);

    // 查找分类
    const category = await Category.findByPk(id);
    if (!category) {
      console.log('分类不存在，ID:', id);
      return res.status(404).json({ message: '分类不存在' });
    }

    // 检查是否有图书使用此分类
    const bookCount = await BookCategory.count({ where: { category_id: id } });
    console.log('分类下的图书数量:', bookCount);
    if (bookCount > 0) {
      return res.status(400).json({ message: '该分类下有图书，无法删除' });
    }

    // 删除分类
    await category.destroy();
    console.log('分类删除成功，ID:', id);

    res.json({ message: '分类删除成功' });
  } catch (error) {
    console.error('删除分类失败:', error);
    res.status(500).json({ message: '服务器错误，删除分类失败' });
  }
};

module.exports = {
  getAllBooks,
  searchBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory
};