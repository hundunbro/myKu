import React, { useState, useEffect, useCallback } from 'react';
import { Card, List, Avatar, Space, Typography, Pagination, Button, Popconfirm, message, Empty, Tag } from 'antd';
import { UserOutlined, DeleteOutlined, BookOutlined, CalendarOutlined, MessageOutlined } from '@ant-design/icons';
import commentService from '../../services/commentService';
// 移除未使用的 useAuth 导入
// import { useAuth } from '../../context/AuthContext';
import moment from 'moment';

const { Title, Text, Paragraph } = Typography;

const MyReplies = () => {
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize] = useState(10);
  // 已移除 const { currentUser } = useAuth();

  // 加载用户回复列表
  const loadReplies = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const data = await commentService.getUserReplies(page, pageSize);
      setReplies(data.replies);
      setTotalItems(data.total);
      setCurrentPage(data.page);
    } catch (error) {
      message.error(error.message || '获取我的回复失败');
    } finally {
      setLoading(false);
    }
  }, [pageSize]);

  useEffect(() => {
    loadReplies();
  }, [loadReplies]);

  // 处理删除回复
  const handleDelete = async (replyId) => {
    try {
      await commentService.deleteComment(replyId);
      message.success('回复删除成功');
      loadReplies(currentPage);
    } catch (error) {
      message.error(error.message || '删除回复失败');
    }
  };

  // 处理分页变化
  const handlePageChange = (page) => {
    loadReplies(page);
  };

  // 渲染回复操作
  const renderActions = (reply) => {
    return [
      <Popconfirm
        key="delete"
        title="确定要删除此回复吗？"
        onConfirm={() => handleDelete(reply.comment_id)}
        okText="确定"
        cancelText="取消"
      >
        <Button 
          type="text" 
          danger 
          size="small"
          icon={<DeleteOutlined />}
        >
          删除
        </Button>
      </Popconfirm>
    ];
  };

  return (
    <div style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
      <Card>
        <Title level={2} style={{ marginBottom: 24 }}>
          <MessageOutlined /> 我的回复
        </Title>
        
        {loading ? (
          <List loading={true} />
        ) : replies.length === 0 ? (
          <Empty 
            description="暂无回复" 
            style={{ margin: '40px 0' }}
          />
        ) : (
          <>
            <List
              itemLayout="vertical"
              dataSource={replies}
              renderItem={(reply) => (
                <List.Item
                  actions={renderActions(reply)}
                  style={{ 
                    padding: '16px 0',
                    borderBottom: '1px solid #f0f0f0'
                  }}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        size={40}
                        src={reply.User?.avatar_url ? `http://localhost:5000${reply.User.avatar_url}` : undefined}
                        icon={!reply.User?.avatar_url ? <UserOutlined /> : undefined}
                      />
                    }
                    title={
                      <Space>
                        <Text strong>{reply.User?.username || '未知用户'}</Text>
                        {reply.User?.role === 'admin' && (
                          <Tag color="orange">管理员</Tag>
                        )}
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          <CalendarOutlined /> {moment(reply.created_at).format('YYYY-MM-DD HH:mm')}
                        </Text>
                      </Space>
                    }
                    description={
                      <Space>
                        <BookOutlined />
                        <Text type="secondary">
                          回复于《{reply.Book?.title || '未知图书'}》
                        </Text>
                      </Space>
                    }
                  />
                  <div style={{ marginTop: 8 }}>
                    {/* 显示原评论 */}
                    {reply.ParentComment && (
                      <div style={{
                        backgroundColor: '#f6f8fa',
                        padding: '12px',
                        borderRadius: '6px',
                        marginBottom: '12px',
                        border: '1px solid #e1e4e8'
                      }}>
                        <Space style={{ marginBottom: 8 }}>
                          <Avatar 
                            size={24}
                            src={reply.ParentComment.User.avatar_url ? `http://localhost:5000${reply.ParentComment.User.avatar_url}` : undefined}
                            icon={!reply.ParentComment.User.avatar_url ? <UserOutlined /> : undefined}
                          />
                          <Text strong style={{ fontSize: '13px' }}>
                            {reply.ParentComment.User.username}
                          </Text>
                          {reply.ParentComment.User.role === 'admin' && (
                            <Tag color="orange" size="small">管理员</Tag>
                          )}
                          <Text type="secondary" style={{ fontSize: '11px' }}>的评论：</Text>
                        </Space>
                        <Paragraph 
                          style={{ 
                            fontSize: '13px', 
                            margin: 0,
                            color: '#666'
                          }}
                          ellipsis={{ rows: 2 }}
                        >
                          {reply.ParentComment.content}
                        </Paragraph>
                      </div>
                    )}
                    
                    {/* 显示回复内容 */}
                    <div style={{
                      paddingLeft: '12px',
                      borderLeft: '3px solid #1890ff'
                    }}>
                      <Paragraph style={{ fontSize: '14px', lineHeight: 1.6, margin: 0 }}>
                        {reply.content}
                      </Paragraph>
                    </div>
                  </div>
                </List.Item>
              )}
            />
            
            {totalItems > pageSize && (
              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={totalItems}
                  onChange={handlePageChange}
                  showSizeChanger={false}
                  showQuickJumper
                  showTotal={(total) => `共 ${total} 条回复`}
                />
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
};

export default MyReplies;