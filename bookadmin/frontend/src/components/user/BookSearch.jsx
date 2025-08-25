import React, { useState } from 'react';
import { Input, Card, Row, Col, Table, Typography, message, Button } from 'antd';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import userBookService from '../../services/userBookService';
import BookDetailModal from './BookDetailModal';

const { Title, Paragraph } = Typography;

const BookSearch = () => {
  const [keyword, setKeyword] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [bookDetails, setBookDetails] = useState(null);

  const handleSearch = async () => {
    if (!keyword.trim()) {
      message.warning('请输入搜索关键词');
      return;
    }

    setLoading(true);
    try {
      const data = await userBookService.searchBooks(keyword);
      setBooks(data.books);
    } catch (error) {
      message.error(error.message || '搜索图书失败');
    } finally {
      setLoading(false);
    }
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
      dataIndex: 'category_name',
      key: 'category_name',
      width: 100,
      ellipsis: true,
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
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      align: 'center',
      render: (_, record) => (
        <Button 
          type="primary" 
          icon={<EyeOutlined />} 
          size="small"
          onClick={() => viewBookDetails(record.book_id)}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <Card>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Title level={4}><SearchOutlined /> 搜索图书</Title>
            <Paragraph>输入关键词搜索您想要的图书</Paragraph>
          </Col>
          <Col span={24}>
            <Input.Search
              placeholder="输入书名、作者或关键词"
              enterButton="搜索"
              size="large"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onSearch={handleSearch}
              loading={loading}
            />
          </Col>
          <Col span={24}>
            <Table
              columns={columns}
              dataSource={books}
              rowKey="book_id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Col>
        </Row>
      </Card>
      
      {/* 图书详情模态框 */}
      <BookDetailModal
        visible={isDetailsVisible}
        book={bookDetails}
        onCancel={handleDetailsCancel}
      />
    </div>
  );
};

export default BookSearch;