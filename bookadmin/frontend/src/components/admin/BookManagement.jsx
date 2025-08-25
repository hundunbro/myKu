import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Space, Modal, message, Tabs } from 'antd';
import { SearchOutlined, PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import bookService from '../../services/bookService';
import BookForm from './BookForm';
import CommentSection from '../common/CommentSection';

const { TabPane } = Tabs;

// 在组件顶部确保所有状态变量都正确定义
const BookManagement = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentBook, setCurrentBook] = useState(null);
  const [categories, setCategories] = useState([]);
  // 添加缺失的状态变量
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [bookDetails, setBookDetails] = useState(null);
  
  // 获取图书列表
  const fetchBooks = async (page = 1, limit = 10, keyword = '') => {
    setLoading(true);
    try {
      let data;
      if (keyword) {
        data = await bookService.searchBooks(keyword, page, limit);
      } else {
        data = await bookService.getAllBooks(page, limit);
      }
      setBooks(data.books);
      setTotal(data.total);
      setPage(data.page);
    } catch (error) {
      message.error(error.message || '获取图书列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取分类列表
  const fetchCategories = async () => {
    try {
      const data = await bookService.getAllCategories();
      setCategories(data);
    } catch (error) {
      message.error(error.message || '获取分类列表失败');
    }
  };

  useEffect(() => {
    fetchBooks(page, pageSize, searchKeyword);
    fetchCategories();
  }, [page, pageSize, searchKeyword]); // 添加这些依赖项

  // 处理搜索
  const handleSearch = () => {
    fetchBooks(1, pageSize, searchKeyword);
  };

  // 处理分页变化
  const handleTableChange = (pagination) => {
    setPage(pagination.current);
    setPageSize(pagination.pageSize);
    fetchBooks(pagination.current, pagination.pageSize, searchKeyword);
  };

  // 打开新增/编辑模态框
  const showModal = (book = null) => {
    setCurrentBook(book);
    setIsModalVisible(true);
  };

  // 关闭模态框
  const handleCancel = () => {
    setIsModalVisible(false);
    setCurrentBook(null);
  };

  // 处理表单提交
  const handleFormSubmit = async (values) => {
    try {
      if (currentBook) {
        // 编辑图书
        await bookService.updateBook(currentBook.book_id, values);
        message.success('图书更新成功');
      } else {
        // 新增图书
        await bookService.createBook(values);
        message.success('图书创建成功');
      }
      setIsModalVisible(false);
      fetchBooks(page, pageSize, searchKeyword);
    } catch (error) {
      message.error(error.message || '操作失败');
    }
  };

  // 处理删除图书 - 使用状态控制的 Modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteBookId, setDeleteBookId] = useState(null);
  
  const handleDelete = (bookId) => {
    console.log('handleDelete 被调用，bookId:', bookId);
    setDeleteBookId(bookId);
    setDeleteModalVisible(true);
  };
  
  const confirmDelete = async () => {
    console.log('用户点击了确认按钮');
    try {
      await bookService.deleteBook(deleteBookId);
      message.success('图书删除成功');
      fetchBooks(page, pageSize, searchKeyword);
      setDeleteModalVisible(false);
      setDeleteBookId(null);
    } catch (error) {
      console.error('删除失败:', error);
      message.error(error.message || '删除失败');
    }
  };
  
  const cancelDelete = () => {
    console.log('用户取消了删除操作');
    setDeleteModalVisible(false);
    setDeleteBookId(null);
  };
  
  // 处理查看图书详情
  const viewBookDetails = async (bookId) => {
    setLoading(true);
    try {
      const bookData = await bookService.getBookById(bookId);
      setBookDetails(bookData);
      setIsDetailsVisible(true);
    } catch (error) {
      message.error(error.message || '获取图书详情失败');
    } finally {
      setLoading(false);
    }
  };
  
  // 关闭详情模态框
  const handleDetailsCancel = () => {
    setIsDetailsVisible(false);
    setBookDetails(null);
  };

  // 表格列定义
  const columns = [
    // 移除了ID列
    {
      title: '封面',
      dataIndex: 'cover_url',
      key: 'cover_url',
      width: 80, // 减小宽度
      render: (cover_url) => (
        cover_url ? (
          <img 
            src={`http://localhost:5000${cover_url}`} 
            alt="封面" 
            style={{ width: '40px', height: '56px', objectFit: 'cover' }} 
          />
        ) : (
          <div style={{ width: '40px', height: '56px', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>
            无封面
          </div>
        )
      ),
    },
    {
      title: '书名',
      dataIndex: 'title',
      key: 'title',
      width: 150, // 限制宽度
      ellipsis: true, // 超出部分显示省略号
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      width: 120, // 限制宽度
      ellipsis: true, // 超出部分显示省略号
    },
    {
      title: '分类',
      key: 'categories',
      width: 120, // 限制宽度
      ellipsis: true, // 超出部分显示省略号
      render: (_, record) => (
        <span>
          {record.Categories && record.Categories.map(cat => cat.name).join(', ')}
        </span>
      ),
    },
    {
      title: '简介',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      width: 300, // 增加宽度，给简介更多空间
      render: (text) => (
        <div style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {text || '暂无简介'}
        </div>
      ),
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      width: 60, // 减小宽度
      align: 'center', // 居中显示
    },
    {
      title: '操作',
      key: 'action',
      width: 120, // 减小宽度
      align: 'center', // 居中显示
      render: (_, record) => (
        <Space size="small"> {/* 减小按钮间距 */}
          <Button 
            type="primary" 
            icon={<EyeOutlined />} 
            size="small"
            onClick={() => viewBookDetails(record.book_id)}
          />
          <Button 
            type="primary" 
            icon={<EditOutlined />} 
            size="small"
            onClick={() => showModal(record)}
          />
          <Button 
            danger 
            icon={<DeleteOutlined />} 
            size="small"
            onClick={() => handleDelete(record.book_id)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div className="book-management">
      <h2>图书管理</h2>
      
      {/* 移除Tabs组件，直接显示图书管理内容 */}
      <div className="table-operations">
        <Space>
          <Input.Search
            placeholder="搜索书名或作者"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onSearch={handleSearch}
            style={{ width: 300 }}
            enterButton={<SearchOutlined />}
          />
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => showModal()}
          >
            新增图书
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={books}
        rowKey="book_id"
        pagination={{
          current: page,
          pageSize: pageSize,
          total: total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条记录`,
        }}
        loading={loading}
        onChange={handleTableChange}
      />

      <Modal
        title={currentBook ? '编辑图书' : '新增图书'}
        visible={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={700}
      >
        <BookForm
          initialValues={currentBook}
          categories={categories}
          onFinish={handleFormSubmit}
          onCancel={handleCancel}
        />
      </Modal>

      {/* 图书详情模态框 */}
      <Modal
        title="图书详情"
        visible={isDetailsVisible}
        onCancel={handleDetailsCancel}
        footer={[
          <Button key="close" onClick={handleDetailsCancel}>
            关闭
          </Button>
        ]}
        width={800}
      >
        {bookDetails && (
          <div className="book-details">
            <div className="book-details-header" style={{ display: 'flex', marginBottom: '20px' }}>
              <div className="book-cover" style={{ marginRight: '30px' }}>
                {bookDetails.cover_url ? (
                  <img
                    src={`http://localhost:5000${bookDetails.cover_url}`}
                    alt="封面"
                    style={{ width: '200px', height: '280px', objectFit: 'cover', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }}
                  />
                ) : (
                  <div style={{ width: '200px', height: '280px', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
                    无封面
                  </div>
                )}
              </div>
              <div className="book-info" style={{ flex: 1 }}>
                <h2 style={{ marginTop: 0, marginBottom: '16px', fontSize: '24px' }}>{bookDetails.title}</h2>
                <p style={{ fontSize: '16px', marginBottom: '12px' }}><strong>作者：</strong>{bookDetails.author}</p>
                <p style={{ fontSize: '16px', marginBottom: '12px' }}><strong>分类：</strong>{bookDetails.Categories && bookDetails.Categories.map(cat => cat.name).join(', ')}</p>
                <p style={{ fontSize: '16px', marginBottom: '12px' }}><strong>库存：</strong>{bookDetails.stock}</p>
              </div>
            </div>
            
            <Tabs defaultActiveKey="description">
              <TabPane tab="图书简介" key="description">
                <div className="book-description" style={{ paddingTop: '10px' }}>
                  <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{bookDetails.description || '暂无简介'}</p>
                </div>
              </TabPane>
              <TabPane tab="评论管理" key="comments">
                <CommentSection bookId={bookDetails.book_id} />
              </TabPane>
            </Tabs>
          </div>
        )}
      </Modal>
      
      {/* 删除确认对话框 */}
      <Modal
        title="确认删除"
        open={deleteModalVisible}
        onOk={confirmDelete}
        onCancel={cancelDelete}
        okText="确认"
        cancelText="取消"
        centered
      >
        <p>确定要删除这本图书吗？此操作不可恢复。</p>
      </Modal>
    </div>
  );
};

export default BookManagement;