import React, { useState, useEffect, useCallback } from 'react';
import { Card, List, Avatar, Space, Typography, Pagination, message, Empty, Tag, Row, Col, Select } from 'antd';
import { BookOutlined, CalendarOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import borrowService from '../../services/borrowService';
import { useAuth } from '../../context/AuthContext';
import moment from 'moment';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const BorrowHistory = () => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('all');
  const { currentUser } = useAuth();

  // 加载借阅历史记录
  const loadBorrowHistory = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const data = await borrowService.getBorrowHistory(page, pageSize);
      let filteredBorrows = data.borrows;
      
      // 根据状态筛选
      if (statusFilter !== 'all') {
        filteredBorrows = data.borrows.filter(borrow => borrow.status === statusFilter);
      }
      
      setBorrows(filteredBorrows);
      setTotalItems(data.total);
      setCurrentPage(data.page);
    } catch (error) {
      message.error(error.message || '获取借阅历史失败');
    } finally {
      setLoading(false);
    }
  }, [pageSize, statusFilter]);

  useEffect(() => {
    loadBorrowHistory();
  }, [loadBorrowHistory]);

  // 处理分页变化
  const handlePageChange = (page) => {
    loadBorrowHistory(page);
  };

  // 处理状态筛选变化
  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // 获取状态标签
  const getStatusTag = (status, dueDate, returnDate) => {
    switch (status) {
      case 'borrowed':
        const isOverdue = moment().isAfter(moment(dueDate));
        return isOverdue ? 
          <Tag color="red">借阅中（已逾期）</Tag> : 
          <Tag color="blue">借阅中</Tag>;
      case 'returned':
        const wasOverdue = returnDate && moment(returnDate).isAfter(moment(dueDate));
        return wasOverdue ? 
          <Tag color="orange">已归还（曾逾期）</Tag> : 
          <Tag color="green">已归还</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={2} style={{ margin: 0 }}>
            <BookOutlined /> 借阅历史
          </Title>
          
          <Space>
            <Text>状态筛选：</Text>
            <Select 
              value={statusFilter} 
              onChange={handleStatusFilterChange}
              style={{ width: 120 }}
            >
              <Option value="all">全部</Option>
              <Option value="borrowed">借阅中</Option>
              <Option value="returned">已归还</Option>
            </Select>
          </Space>
        </div>
        
        {borrows.length === 0 && !loading ? (
          <Empty 
            description="暂无借阅历史" 
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <>
            <List
              loading={loading}
              itemLayout="vertical"
              dataSource={borrows}
              renderItem={(borrow) => {
                return (
                  <List.Item key={borrow.record_id}>
                    <List.Item.Meta
                      avatar={
                        <div style={{ 
                          width: '80px', 
                          height: '112px', 
                          borderRadius: '8px',
                          overflow: 'hidden',
                          boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                          backgroundColor: '#f5f5f5'
                        }}>
                          {borrow.Book?.cover_url ? (
                            <img 
                              src={`http://localhost:5000${borrow.Book.cover_url}`}
                              alt={borrow.Book?.title || '图书封面'}
                              style={{ 
                                width: '100%', 
                                height: '100%', 
                                objectFit: 'cover'
                              }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div style={{
                            width: '100%',
                            height: '100%',
                            display: borrow.Book?.cover_url ? 'none' : 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column',
                            color: '#999',
                            fontSize: '12px'
                          }}>
                            <BookOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
                            <span>暂无封面</span>
                          </div>
                        </div>
                      }
                      title={
                        <Space direction="vertical" size={4}>
                          <Text strong style={{ fontSize: '16px' }}>
                            {borrow.Book?.title}
                          </Text>
                          <Text type="secondary">
                            作者：{borrow.Book?.author}
                          </Text>
                        </Space>
                      }
                      description={
                        <Space direction="vertical" size={8}>
                          <Row gutter={16}>
                            <Col span={8}>
                              <Space>
                                <CalendarOutlined />
                                <Text>借阅：{moment(borrow.borrow_date).format('YYYY-MM-DD')}</Text>
                              </Space>
                            </Col>
                            <Col span={8}>
                              <Space>
                                <ClockCircleOutlined />
                                <Text>到期：{moment(borrow.due_date).format('YYYY-MM-DD')}</Text>
                              </Space>
                            </Col>
                            {borrow.return_date && (
                              <Col span={8}>
                                <Space>
                                  <CheckCircleOutlined />
                                  <Text>归还：{moment(borrow.return_date).format('YYYY-MM-DD')}</Text>
                                </Space>
                              </Col>
                            )}
                          </Row>
                          
                          <Space>
                            {getStatusTag(borrow.status, borrow.due_date, borrow.return_date)}
                            
                            {borrow.Book?.Categories && borrow.Book.Categories.length > 0 && (
                              <Tag color="blue">
                                {borrow.Book.Categories[0].name}
                              </Tag>
                            )}
                          </Space>
                          
                          {borrow.Book?.description && (
                            <Paragraph 
                              ellipsis={{ rows: 2, expandable: true }}
                              style={{ marginTop: 8, marginBottom: 0 }}
                            >
                              {borrow.Book.description}
                            </Paragraph>
                          )}
                        </Space>
                      }
                    />
                  </List.Item>
                );
              }}
            />
            
            {totalItems > pageSize && (
              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <Pagination
                  current={currentPage}
                  total={totalItems}
                  pageSize={pageSize}
                  onChange={handlePageChange}
                  showSizeChanger={false}
                  showQuickJumper
                  showTotal={(total) => `共 ${total} 条记录`}
                />
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
};

export default BorrowHistory;