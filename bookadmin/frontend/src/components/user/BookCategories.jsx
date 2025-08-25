import React, { useState, useEffect, useCallback } from 'react';
import { Card, Row, Col, Typography, List, Tag, Spin, message, Button } from 'antd';
import { TagsOutlined, EyeOutlined } from '@ant-design/icons';
import userBookService from '../../services/userBookService';
import BookDetailModal from './BookDetailModal';

const { Title, Paragraph } = Typography;

const BookCategories = () => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(false);
  // 使用常量替代状态变量，因为这些值不需要改变
  const page = 1;
  const limit = 10;

  // 获取所有分类
  const fetchCategories = async () => {
    setCategoryLoading(true);
    try {
      const data = await userBookService.getAllCategories();
      setCategories(data);
    } catch (error) {
      message.error(error.message || '获取分类列表失败');
    } finally {
      setCategoryLoading(false);
    }
  };

  // 根据分类获取图书 - 使用 useCallback 包装以便在依赖项中使用
  const fetchBooksByCategory = useCallback(async (categoryId) => {
    if (!categoryId) return;
    
    setLoading(true);
    try {
      // 使用categoryId参数而不是keyword
      const data = await userBookService.searchBooks('', page, limit, categoryId);
      setBooks(data.books);
    } catch (error) {
      message.error(error.message || '获取分类图书失败');
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchBooksByCategory(selectedCategory);
    }
  }, [selectedCategory, fetchBooksByCategory]);

  const handleCategoryClick = (categoryId) => {
    setSelectedCategory(categoryId);
  };
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [bookDetails, setBookDetails] = useState(null);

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

  return (
    <div style={{ padding: '20px' }}>
      <Card>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Title level={4}><TagsOutlined /> 图书分类</Title>
            <Paragraph>按分类浏览图书</Paragraph>
          </Col>
          <Col span={24}>
            {categoryLoading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin />
              </div>
            ) : (
              <div style={{ marginBottom: 16 }}>
                {categories.map(category => (
                  <Tag 
                    key={category.category_id}
                    color={selectedCategory === category.category_id ? '#1890ff' : 'default'}
                    style={{ marginBottom: 8, cursor: 'pointer', padding: '5px 10px' }}
                    onClick={() => handleCategoryClick(category.category_id)}
                  >
                    {category.name} ({category.book_count || 0})
                  </Tag>
                ))}
              </div>
            )}
          </Col>
          <Col span={24}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin />
              </div>
            ) : (
              <List
                grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 4, xxl: 6 }}
                dataSource={books}
                renderItem={book => (
                  <List.Item>
                    <Card
                      hoverable
                      cover={
                        <img 
                          alt={book.title} 
                          src={book.cover_url ? `http://localhost:5000${book.cover_url}` : '/placeholder.png'}
                          style={{ height: 200, objectFit: 'cover' }}
                        />
                      }
                      actions={[
                        <Button 
                          type="text" 
                          icon={<EyeOutlined />} 
                          onClick={() => viewBookDetails(book.book_id)}
                        >查看详情</Button>
                      ]}
                    >
                      <Card.Meta
                        title={book.title}
                        description={
                          <>
                            <div>作者: {book.author}</div>
                            <div>库存: {book.stock}</div>
                          </>
                        }
                      />
                    </Card>
                  </List.Item>
                )}
              />
            )}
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

export default BookCategories;