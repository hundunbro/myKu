import React, { useState, useEffect, useCallback } from 'react';
import { Card, List, Avatar, Space, Typography, Pagination, Button, Popconfirm, message, Empty, Tag } from 'antd';
import { UserOutlined, CommentOutlined, DeleteOutlined, BookOutlined, CalendarOutlined } from '@ant-design/icons';
import commentService from '../../services/commentService';
import { useAuth } from '../../context/AuthContext';
import moment from 'moment';

const { Title, Text, Paragraph } = Typography;

const MyComments = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize] = useState(10);
  const { currentUser } = useAuth();

  // 加载用户评论列表
  const loadComments = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const data = await commentService.getUserComments(page, pageSize);
      setComments(data.comments);
      setTotalItems(data.total);
      setCurrentPage(data.page);
    } catch (error) {
      message.error(error.message || '获取我的评论失败');
    } finally {
      setLoading(false);
    }
  }, [pageSize]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  // 处理删除评论
  const handleDelete = async (commentId) => {
    try {
      await commentService.deleteComment(commentId);
      message.success('评论删除成功');
      loadComments(currentPage);
    } catch (error) {
      message.error(error.message || '删除评论失败');
    }
  };

  // 处理分页变化
  const handlePageChange = (page) => {
    loadComments(page);
  };

  // 渲染评论操作
  const renderActions = (comment) => {
    return [
      <Popconfirm
        key="delete"
        title="确定要删除此评论吗？"
        onConfirm={() => handleDelete(comment.comment_id)}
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

  // 渲染回复列表
  const renderReplies = (replies) => {
    if (!replies || replies.length === 0) return null;

    return (
      <div style={{ 
        marginTop: 12, 
        paddingLeft: 16, 
        borderLeft: '3px solid #f0f0f0',
        backgroundColor: '#fafafa',
        borderRadius: '0 6px 6px 0',
        padding: '8px 12px'
      }}>
        <Text type="secondary" style={{ fontSize: '12px', marginBottom: 8, display: 'block' }}>
          <CommentOutlined /> {replies.length} 条回复
        </Text>
        {replies.slice(0, 3).map(reply => (
          <div key={reply.comment_id} style={{ marginBottom: 6 }}>
            <Space size={4}>
              <Avatar 
                size={20}
                src={reply.User.avatar_url ? `http://localhost:5000${reply.User.avatar_url}` : undefined}
                icon={!reply.User.avatar_url ? <UserOutlined /> : undefined}
              />
              <Text strong style={{ fontSize: '12px' }}>{reply.User.username}</Text>
              {reply.User.role === 'admin' && (
                <Tag color="orange" size="small">管理员</Tag>
              )}
            </Space>
            <Paragraph 
              style={{ 
                fontSize: '12px', 
                margin: '4px 0 0 24px',
                color: '#666'
              }}
              ellipsis={{ rows: 2 }}
            >
              {reply.content}
            </Paragraph>
          </div>
        ))}
        {replies.length > 3 && (
          <Text type="secondary" style={{ fontSize: '11px' }}>
            还有 {replies.length - 3} 条回复...
          </Text>
        )}
      </div>
    );
  };

  return (
    <div style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
      <Card>
        <Title level={2} style={{ marginBottom: 24 }}>
          <CommentOutlined /> 我的评论
        </Title>
        
        {loading ? (
          <List loading={true} />
        ) : comments.length === 0 ? (
          <Empty 
            description="暂无评论" 
            style={{ margin: '40px 0' }}
          />
        ) : (
          <>
            <List
              itemLayout="vertical"
              dataSource={comments}
              renderItem={(comment) => (
                <List.Item
                  actions={renderActions(comment)}
                  style={{ 
                    padding: '16px 0',
                    borderBottom: '1px solid #f0f0f0'
                  }}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        size={40}
                        src={currentUser.avatar_url ? `http://localhost:5000${currentUser.avatar_url}` : undefined}
                        icon={!currentUser.avatar_url ? <UserOutlined /> : undefined}
                      />
                    }
                    title={
                      <Space>
                        <Text strong>{currentUser.username}</Text>
                        {currentUser.role === 'admin' && (
                          <Tag color="orange">管理员</Tag>
                        )}
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          <CalendarOutlined /> {moment(comment.created_at).format('YYYY-MM-DD HH:mm')}
                        </Text>
                      </Space>
                    }
                    description={
                      <Space>
                        <BookOutlined />
                        <Text type="secondary">
                          评论于《{comment.Book?.title || '未知图书'}》
                        </Text>
                      </Space>
                    }
                  />
                  <div style={{ marginTop: 8 }}>
                    <Paragraph style={{ fontSize: '14px', lineHeight: 1.6 }}>
                      {comment.content}
                    </Paragraph>
                    {renderReplies(comment.Replies)}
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
                  showTotal={(total) => `共 ${total} 条评论`}
                />
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
};

export default MyComments;