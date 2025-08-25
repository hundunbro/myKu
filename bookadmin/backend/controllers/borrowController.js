const { User, Book, BorrowRecord, Category } = require('../models');
const { Op } = require('sequelize');

const borrowController = {
  // 用户借书
  borrowBook: async (req, res) => {
    try {
      const { bookId } = req.body;
      const userId = req.user.userId; // 已经正确

      // 检查图书是否存在
      const book = await Book.findByPk(bookId);
      if (!book) {
        return res.status(404).json({ message: '图书不存在' });
      }

      // 检查库存
      if (book.stock <= 0) {
        return res.status(400).json({ message: '图书库存不足' });
      }

      // 检查用户是否已经借阅了这本书（未归还）
      const existingBorrow = await BorrowRecord.findOne({
        where: {
          user_id: userId,
          book_id: bookId,
          status: 'borrowed'
        }
      });

      if (existingBorrow) {
        return res.status(400).json({ message: '您已经借阅了这本书，请先归还后再借阅' });
      }

      // 创建借阅记录
      const borrowRecord = await BorrowRecord.create({
        user_id: userId,
        book_id: bookId,
        borrow_date: new Date(),
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30天后到期
        status: 'borrowed'
      });

      // 减少图书库存
      await book.update({ stock: book.stock - 1 });

      res.status(201).json({
        message: '借阅成功',
        borrowRecord
      });
    } catch (error) {
      console.error('借书失败:', error);
      res.status(500).json({ message: '借书失败', error: error.message });
    }
  },

  // 用户还书
  returnBook: async (req, res) => {
    try {
      const { recordId } = req.params;
      const userId = req.user.userId; // 修改这里

      // 查找借阅记录
      const borrowRecord = await BorrowRecord.findOne({
        where: {
          record_id: recordId,
          user_id: userId,
          status: 'borrowed'
        },
        include: [Book]
      });

      if (!borrowRecord) {
        return res.status(404).json({ message: '借阅记录不存在或已归还' });
      }

      // 更新借阅记录
      await borrowRecord.update({
        return_date: new Date(),
        status: 'returned'
      });

      // 增加图书库存
      await borrowRecord.Book.update({ 
        stock: borrowRecord.Book.stock + 1 
      });

      res.json({
        message: '还书成功',
        borrowRecord
      });
    } catch (error) {
      console.error('还书失败:', error);
      res.status(500).json({ message: '还书失败', error: error.message });
    }
  },

  // 获取用户当前借阅记录
  getCurrentBorrows: async (req, res) => {
    try {
      const userId = req.user.userId; // 修改这里
      const { page = 1, limit = 10 } = req.query;
      const offset = (page - 1) * limit;

      const { count, rows } = await BorrowRecord.findAndCountAll({
        where: {
          user_id: userId,
          status: 'borrowed'
        },
        include: [
          {
            model: Book,
            include: [Category]
          }
        ],
        order: [['borrow_date', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        borrows: rows,
        total: count,
        page: parseInt(page),
        totalPages: Math.ceil(count / limit)
      });
    } catch (error) {
      console.error('获取当前借阅记录失败:', error);
      res.status(500).json({ message: '获取当前借阅记录失败', error: error.message });
    }
  },

  // 获取用户借阅历史
  getBorrowHistory: async (req, res) => {
    try {
      const userId = req.user.userId; // 修改这里
      const { page = 1, limit = 10 } = req.query;
      const offset = (page - 1) * limit;

      const { count, rows } = await BorrowRecord.findAndCountAll({
        where: {
          user_id: userId
        },
        include: [
          {
            model: Book,
            include: [Category]
          }
        ],
        order: [['borrow_date', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        borrows: rows,
        total: count,
        page: parseInt(page),
        totalPages: Math.ceil(count / limit)
      });
    } catch (error) {
      console.error('获取借阅历史失败:', error);
      res.status(500).json({ message: '获取借阅历史失败', error: error.message });
    }
  },

  // 管理员获取所有借阅记录
  getAllBorrows: async (req, res) => {
    try {
      const { page = 1, limit = 10, status } = req.query;
      const offset = (page - 1) * limit;
  
      const whereClause = {};
      if (status) {
        whereClause.status = status;
      }
  
      const { count, rows } = await BorrowRecord.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: User,
            attributes: ['user_id', 'username']
          },
          {
            model: Book,
            include: [Category]
          }
        ],
        order: [['borrow_date', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
  
      res.json({
        borrows: rows,
        total: count,
        page: parseInt(page),
        totalPages: Math.ceil(count / limit)
      });
    } catch (error) {
      console.error('获取所有借阅记录失败:', error);
      res.status(500).json({ message: '获取所有借阅记录失败', error: error.message });
    }
  },

  // 管理员强制还书
  forceReturn: async (req, res) => {
    try {
      const { recordId } = req.params;

      // 查找借阅记录
      const borrowRecord = await BorrowRecord.findOne({
        where: {
          record_id: recordId,
          status: 'borrowed'
        },
        include: [Book]
      });

      if (!borrowRecord) {
        return res.status(404).json({ message: '借阅记录不存在或已归还' });
      }

      // 更新借阅记录
      await borrowRecord.update({
        return_date: new Date(),
        status: 'returned'
      });

      // 增加图书库存
      await borrowRecord.Book.update({ 
        stock: borrowRecord.Book.stock + 1 
      });

      res.json({
        message: '强制还书成功',
        borrowRecord
      });
    } catch (error) {
      console.error('强制还书失败:', error);
      res.status(500).json({ message: '强制还书失败', error: error.message });
    }
  },

  // 获取借阅统计
  getBorrowStats: async (req, res) => {
    try {
      // 总借阅量
      const totalBorrows = await BorrowRecord.count();
      
      // 当前借阅量
      const currentBorrows = await BorrowRecord.count({
        where: { status: 'borrowed' }
      });
      
      // 逾期借阅量
      const overdueBorrows = await BorrowRecord.count({
        where: {
          status: 'borrowed',
          due_date: { [Op.lt]: new Date() }
        }
      });
      
      // 本月借阅量
      const thisMonth = new Date();
      thisMonth.setDate(1);
      thisMonth.setHours(0, 0, 0, 0);
      
      const monthlyBorrows = await BorrowRecord.count({
        where: {
          borrow_date: { [Op.gte]: thisMonth }
        }
      });

      res.json({
        totalBorrows,
        currentBorrows,
        overdueBorrows,
        monthlyBorrows
      });
    } catch (error) {
      console.error('获取借阅统计失败:', error);
      res.status(500).json({ message: '获取借阅统计失败', error: error.message });
    }
  },

  // 获取热门图书统计
  getPopularBooks: async (req, res) => {
    try {
      const { limit = 10 } = req.query;

      const popularBooks = await BorrowRecord.findAll({
        attributes: [
          'book_id',
          [require('sequelize').fn('COUNT', require('sequelize').col('book_id')), 'borrow_count']
        ],
        include: [
          {
            model: Book,
            include: [Category]
          }
        ],
        group: ['book_id', 'Book.book_id', 'Book->Categories.category_id'],
        order: [[require('sequelize').fn('COUNT', require('sequelize').col('book_id')), 'DESC']],
        limit: parseInt(limit)
      });

      res.json({ popularBooks });
    } catch (error) {
      console.error('获取热门图书统计失败:', error);
      res.status(500).json({ message: '获取热门图书统计失败', error: error.message });
    }
  },

  // 管理员删除借阅记录
  deleteBorrowRecord: async (req, res) => {
    try {
      const { recordId } = req.params;

      // 查找借阅记录
      const borrowRecord = await BorrowRecord.findByPk(recordId, {
        include: [Book]
      });

      if (!borrowRecord) {
        return res.status(404).json({ message: '借阅记录不存在' });
      }

      // 如果是借阅中的记录，需要恢复图书库存
      if (borrowRecord.status === 'borrowed') {
        await borrowRecord.Book.update({
          stock: borrowRecord.Book.stock + 1
        });
      }

      // 删除借阅记录
      await borrowRecord.destroy();

      res.json({ message: '借阅记录删除成功' });
    } catch (error) {
      console.error('删除借阅记录失败:', error);
      res.status(500).json({ message: '删除借阅记录失败', error: error.message });
    }
  }
};

module.exports = borrowController;