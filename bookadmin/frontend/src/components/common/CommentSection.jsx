import React, { useState, useEffect } from 'react';
import { List, Avatar, Form, Button, Input, Divider, message, Popconfirm, Space, Typography, Card } from 'antd';
import { UserOutlined, DeleteOutlined, CommentOutlined, LikeOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import commentService from '../../services/commentService';

const { TextArea } = Input;
const { Text } = Typography;

const CommentSection = ({ bookId }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const { currentUser, isAuthenticated } = useAuth();

  // 格式化时间显示
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // 获取评论
  const fetchComments = async () => {
    if (!bookId) return;
    
    setLoading(true);
    try {
      const data = await commentService.getBookComments(bookId, page, 10);
      setComments(data.comments);
      setTotal(data.total);
    } catch (error) {
      message.error(error.message || '获取评论失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [bookId, page]);

  const handleSubmit = async () => {
    if (!content.trim()) {
      message.warning('评论内容不能为空');
      return;
    }

    setSubmitting(true);
    try {
      await commentService.addComment(bookId, content, replyTo?.comment_id);
      setContent('');
      setReplyTo(null);
      fetchComments();
      message.success('评论发布成功');
    } catch (error) {
      message.error(error.message || '评论发布失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await commentService.deleteComment(commentId);
      fetchComments();
      message.success('评论删除成功');
    } catch (error) {
      message.error(error.message || '删除评论失败');
    }
  };

  const handleReply = (comment) => {
    setReplyTo(comment);
    document.getElementById('comment-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  // 渲染评论操作
  const renderActions = (comment) => {
    const actions = [
      <Space key="reply" style={{ cursor: 'pointer', color: '#1890ff' }} onClick={() => handleReply(comment)}>
        <CommentOutlined />
        <span>回复</span>
      </Space>
    ];

    if (isAuthenticated && (currentUser.id === comment.user_id || currentUser.role === 'admin')) {
      actions.push(
        <Popconfirm
          key="delete"
          title="确定要删除此评论吗？"
          onConfirm={() => handleDelete(comment.comment_id)}
          okText="确定"
          cancelText="取消"
        >
          <Space style={{ cursor: 'pointer', color: '#ff4d4f' }}>
            <DeleteOutlined />
            <span>删除</span>
          </Space>
        </Popconfirm>
      );
    }

    return actions;
  };

  // 渲染回复列表
  const renderReplies = (replies) => {
    if (!replies || replies.length === 0) return null;

    return (
      <div style={{ 
        marginTop: 16, 
        paddingLeft: 24, 
        borderLeft: '3px solid #f0f0f0',
        backgroundColor: '#fafafa',
        borderRadius: '0 8px 8px 0',
        padding: '12px 16px 12px 24px'
      }}>
        <List
          itemLayout="horizontal"
          dataSource={replies}
          renderItem={(reply) => (
            <List.Item
              actions={renderActions(reply)}
              style={{ padding: '8px 0', borderBottom: 'none' }}
            >
              <List.Item.Meta
                avatar={
                  <Avatar 
                    size={32}
                    src={reply.User.avatar_url ? `http://localhost:5000${reply.User.avatar_url}` : undefined}
                    icon={!reply.User.avatar_url ? <UserOutlined /> : undefined}
                  />
                }
                title={
                  <Space>
                    <Text strong style={{ fontSize: '14px' }}>
                      {reply.User.username}
                    </Text>
                    {reply.User.role === 'admin' && (
                      <Text type="warning" style={{ fontSize: '12px' }}>(管理员)</Text>
                    )}
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      <ClockCircleOutlined style={{ marginRight: 4 }} />
                      {formatTime(reply.created_at)}
                    </Text>
                  </Space>
                }
                description={
                  <div style={{ marginTop: 4 }}>
                    <Text style={{ fontSize: '14px', lineHeight: '1.6' }}>{reply.content}</Text>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </div>
    );
  };

  return (
    <div className="comment-section" style={{ padding: '0 8px' }}>
      <Divider orientation="left">
        <Space>
          <CommentOutlined />
          <span>评论区 ({total})</span>
        </Space>
      </Divider>
      
      {/* 评论列表 */}
      <List
        loading={loading}
        itemLayout="horizontal"
        dataSource={comments}
        pagination={{
          onChange: setPage,
          pageSize: 10,
          total: total,
          showTotal: (total) => `共 ${total} 条评论`,
          style: { textAlign: 'center', marginTop: 24 }
        }}
        renderItem={(comment) => (
          <Card
            style={{ 
              marginBottom: 16,
              borderRadius: 12,
              boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
              border: '1px solid #f0f0f0'
            }}
          >
            <List.Item
              actions={renderActions(comment)}
              style={{ padding: 0, border: 'none' }}
            >
              <List.Item.Meta
                avatar={
                  <Avatar 
                    size={44}
                    src={comment.User.avatar_url ? `http://localhost:5000${comment.User.avatar_url}` : undefined}
                    icon={!comment.User.avatar_url ? <UserOutlined /> : undefined}
                  />
                }
                title={
                  <Space>
                    <Text strong style={{ fontSize: '15px' }}>
                      {comment.User.username}
                    </Text>
                    {comment.User.role === 'admin' && (
                      <Text type="warning" style={{ fontSize: '12px' }}>(管理员)</Text>
                    )}
                    <Text type="secondary" style={{ fontSize: '13px' }}>
                      <ClockCircleOutlined style={{ marginRight: 4 }} />
                      {formatTime(comment.created_at)}
                    </Text>
                  </Space>
                }
                description={
                  <div style={{ marginTop: 8 }}>
                    <Text style={{ 
                      fontSize: '14px', 
                      lineHeight: '1.6',
                      color: '#262626'
                    }}>
                      {comment.content}
                    </Text>
                  </div>
                }
              />
            </List.Item>
            {comment.Replies && comment.Replies.length > 0 && renderReplies(comment.Replies)}
          </Card>
        )}
        locale={{ emptyText: (
          <div style={{ padding: '40px 0', textAlign: 'center' }}>
            <CommentOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: 16 }} />
            <div>
              <Text type="secondary" style={{ fontSize: '16px' }}>暂无评论</Text>
              <br />
              <Text type="secondary" style={{ fontSize: '14px' }}>来发表第一条评论吧！</Text>
            </div>
          </div>
        )}}
      />
      
      {/* 评论表单 - 移到评论列表下面 */}
      {isAuthenticated ? (
        <Card 
          id="comment-form" 
          style={{ 
            marginTop: 24,
            borderRadius: 12,
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <Avatar 
              size={40}
              src={currentUser.avatar_url ? `http://localhost:5000${currentUser.avatar_url}` : undefined}
              icon={!currentUser.avatar_url ? <UserOutlined /> : undefined}
            />
            <div style={{ marginLeft: 16, flex: 1 }}>
              {replyTo && (
                <div style={{ 
                  marginBottom: 12, 
                  padding: '8px 12px',
                  backgroundColor: '#f6f8fa',
                  borderRadius: 6,
                  border: '1px solid #e1e4e8'
                }}>
                  <Text type="secondary" style={{ fontSize: '13px' }}>
                    回复 <Text strong>@{replyTo.User.username}</Text>：
                  </Text>
                  <Button 
                    type="link" 
                    size="small" 
                    onClick={() => setReplyTo(null)}
                    style={{ padding: '0 4px', height: 'auto', fontSize: '12px' }}
                  >
                    取消
                  </Button>
                </div>
              )}
              <Form.Item style={{ marginBottom: 12 }}>
                <TextArea 
                  rows={4} 
                  value={content} 
                  onChange={(e) => setContent(e.target.value)} 
                  placeholder={replyTo ? `回复 @${replyTo.User.username}...` : "写下你的评论..."}
                  style={{ 
                    borderRadius: 8,
                    resize: 'none'
                  }}
                />
              </Form.Item>
              <Form.Item style={{ marginBottom: 0 }}>
                <Space>
                  <Button 
                    type="primary"
                    loading={submitting} 
                    onClick={handleSubmit}
                    style={{ borderRadius: 6 }}
                    disabled={!content.trim()}
                  >
                    {replyTo ? '发布回复' : '发表评论'}
                  </Button>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    {content.length}/500
                  </Text>
                </Space>
              </Form.Item>
            </div>
          </div>
        </Card>
      ) : (
        <Card style={{ 
          textAlign: 'center', 
          marginTop: 24,
          borderRadius: 12,
          backgroundColor: '#fafafa'
        }}>
          <Text type="secondary">
            请 <a href="/login" style={{ fontWeight: 500 }}>登录</a> 后发表评论
          </Text>
        </Card>
      )}
    </div>
  );
};

export default CommentSection;