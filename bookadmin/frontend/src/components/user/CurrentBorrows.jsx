import React, { useState, useEffect, useCallback } from 'react';
import { Card, List, Avatar, Space, Typography, Pagination, Button, Popconfirm, message, Empty, Tag, Row, Col } from 'antd';
import { BookOutlined, CalendarOutlined, ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import borrowService from '../../services/borrowService';
import { useAuth } from '../../context/AuthContext';
import moment from 'moment';

const { Title, Text, Paragraph } = Typography;

const CurrentBorrows = () => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize] = useState(10);
  const { currentUser } = useAuth();

  // 加载当前借阅记录
  const loadCurrentBorrows = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const data = await borrowService.getCurrentBorrows(page, pageSize);
      setBorrows(data.borrows);
      setTotalItems(data.total);
      setCurrentPage(data.page);
    } catch (error) {
      message.error(error.message || '获取当前借阅记录失败');
    } finally {
      setLoading(false);
    }
  }, [pageSize]);

  useEffect(() => {
    loadCurrentBorrows();
  }, [loadCurrentBorrows]);

  // 处理还书
  const handleReturn = async (recordId) => {
    try {
      await borrowService.returnBook(recordId);
      message.success('还书成功');
      loadCurrentBorrows(currentPage);
    } catch (error) {
      message.error(error.message || '还书失败');
    }
  };

  // 处理分页变化
  const handlePageChange = (page) => {
    loadCurrentBorrows(page);
  };

  // 计算是否逾期
  const isOverdue = (dueDate) => {
    return moment().isAfter(moment(dueDate));
  };

  // 计算剩余天数
  const getDaysRemaining = (dueDate) => {
    const days = moment(dueDate).diff(moment(), 'days');
    return days;
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Title level={2} style={{ marginBottom: 24 }}>
          <BookOutlined /> 当前借阅
        </Title>
        
        {borrows.length === 0 && !loading ? (
          <Empty 
            description="暂无借阅记录" 
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <>
            <List
              loading={loading}
              itemLayout="vertical"
              dataSource={borrows}
              renderItem={(borrow) => {
                const overdue = isOverdue(borrow.due_date);
                const daysRemaining = getDaysRemaining(borrow.due_date);
                
                return (
                  <List.Item
                    key={borrow.record_id}
                    actions={[
                      <Popconfirm
                        title="确定要归还这本书吗？"
                        onConfirm={() => handleReturn(borrow.record_id)}
                        okText="确定"
                        cancelText="取消"
                      >
                        <Button 
                          type="primary" 
                          icon={<CheckCircleOutlined />}
                          size="small"
                        >
                          归还
                        </Button>
                      </Popconfirm>
                    ]}
                  >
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
                            <Col span={12}>
                              <Space>
                                <CalendarOutlined />
                                <Text>借阅日期：{moment(borrow.borrow_date).format('YYYY-MM-DD')}</Text>
                              </Space>
                            </Col>
                            <Col span={12}>
                              <Space>
                                <ClockCircleOutlined />
                                <Text>到期日期：{moment(borrow.due_date).format('YYYY-MM-DD')}</Text>
                              </Space>
                            </Col>
                          </Row>
                          
                          <Space>
                            {overdue ? (
                              <Tag color="red">已逾期 {Math.abs(daysRemaining)} 天</Tag>
                            ) : daysRemaining <= 3 ? (
                              <Tag color="orange">即将到期 ({daysRemaining} 天)</Tag>
                            ) : (
                              <Tag color="green">剩余 {daysRemaining} 天</Tag>
                            )}
                            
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

export default CurrentBorrows;