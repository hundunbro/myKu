import React, { useState, useEffect } from 'react';
import { Table, Input, Space, message, Card, Row, Col, Typography, Pagination, Button } from 'antd';
import { SearchOutlined, BookOutlined, EyeOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import userBookService from '../../services/userBookService';
import borrowService from '../../services/borrowService';
import BookDetailModal from './BookDetailModal';
import BorrowModal from './BorrowModal';
import { useAuth } from '../../context/AuthContext';

const { Title, Paragraph } = Typography;

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [bookDetails, setBookDetails] = useState(null);
  const [isBorrowVisible, setIsBorrowVisible] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const { currentUser } = useAuth();

  // 获取图书列表
  const fetchBooks = async (page, pageSize, keyword = '') => {
    setLoading(true);
    try {
      let response;
      if (keyword) {
        response = await userBookService.searchBooks({ keyword, page, limit: pageSize });
      } else {
        response = await userBookService.getAllBooks({ page, limit: pageSize });
      }
      setBooks(response.books);
      setTotal(response.total);
    } catch (error) {
      message.error(error.message || '获取图书列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks(page, pageSize, searchKeyword);
  }, [page, pageSize, searchKeyword]);

  // 处理搜索
  const handleSearch = () => {
    fetchBooks(1, pageSize, searchKeyword);
  };

  // 处理分页变化
  const handlePageChange = (page, pageSize) => {
    setPage(page);
    setPageSize(pageSize);
    fetchBooks(page, pageSize, searchKeyword);
  };

  // 处理查看图书详情
  const viewBookDetails = async (bookId) => {
    setLoading(true);
    try {
      const bookData = await userBookService.getBookById(bookId);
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

  // 处理借阅按钮点击
  const handleBorrowClick = (book) => {
    setSelectedBook(book);
    setIsBorrowVisible(true);
  };

  // 关闭借阅模态框
  const handleBorrowCancel = () => {
    setIsBorrowVisible(false);
    setSelectedBook(null);
  };

  // 借阅成功后的回调
  const handleBorrowSuccess = () => {
    // 刷新图书列表
    fetchBooks(page, pageSize, searchKeyword);
  };

  // 定义表格列
  const columns = [
    {
      title: '封面',
      dataIndex: 'cover_url',
      key: 'cover_url',
      width: 100,
      render: (text) => (
        <img 
          src={text ? `http://localhost:5000${text}` : '/placeholder.png'} 
          alt="封面" 
          style={{ width: '60px', height: '80px', objectFit: 'cover' }} 
        />
      ),
    },
    {
      title: '书名',
      dataIndex: 'title',
      key: 'title',
      width: 150,
      ellipsis: true,
    },
    {
      title: '作者',
      dataIndex: 'author',
      key: 'author',
      width: 120,
      ellipsis: true,
    },
    {
      title: '分类',
      key: 'categories',
      width: 100,
      ellipsis: true,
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
      width: 300,
      ellipsis: true,
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      width: 80,
      render: (stock) => (
        <span style={{ color: stock > 0 ? '#52c41a' : '#ff4d4f' }}>
          {stock}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      align: 'center',
      render: (_, record) => (
        <Space size="small">
          <Button 
            type="primary" 
            icon={<EyeOutlined />} 
            size="small"
            onClick={() => viewBookDetails(record.book_id)}
          >
            详情
          </Button>
          {currentUser && currentUser.role !== 'admin' && (
            <Button 
              type={record.stock > 0 ? "default" : "default"}
              icon={<ShoppingCartOutlined />} 
              size="small"
              disabled={record.stock <= 0}
              style={{
                backgroundColor: record.stock > 0 ? '#52c41a' : '#d9d9d9',
                borderColor: record.stock > 0 ? '#52c41a' : '#d9d9d9',
                color: record.stock > 0 ? 'white' : '#999'
              }}
              onClick={() => handleBorrowClick(record)}
            >
              {record.stock > 0 ? '借阅' : '缺货'}
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <Card>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Title level={4}><BookOutlined /> 图书列表</Title>
            <Paragraph>浏览所有可借阅的图书</Paragraph>
          </Col>
          <Col span={24}>
            <Space>
              <Input
                placeholder="搜索图书"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onPressEnter={handleSearch}
                style={{ width: 200 }}
              />
              <button onClick={handleSearch} className="ant-btn ant-btn-primary">
                <SearchOutlined /> 搜索
              </button>
            </Space>
          </Col>
          <Col span={24}>
            <Table
              columns={columns}
              dataSource={books}
              rowKey="book_id"
              loading={loading}
              pagination={false}
            />
            <div style={{ textAlign: 'right', marginTop: 16 }}>
              <Pagination
                current={page}
                pageSize={pageSize}
                total={total}
                onChange={handlePageChange}
                showSizeChanger
                showQuickJumper
                showTotal={(total) => `共 ${total} 条记录`}
              />
            </div>
          </Col>
        </Row>
      </Card>
      
      {/* 图书详情模态框 */}
      <BookDetailModal
        visible={isDetailsVisible}
        book={bookDetails}
        onCancel={handleDetailsCancel}
      />
      
      {/* 借阅确认模态框 */}
      <BorrowModal
        visible={isBorrowVisible}
        book={selectedBook}
        onCancel={handleBorrowCancel}
        onSuccess={handleBorrowSuccess}
      />
    </div>
  );
};

export default BookList;