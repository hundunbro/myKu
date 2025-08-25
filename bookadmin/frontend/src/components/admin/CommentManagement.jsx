import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Space, Popconfirm, Typography, Card, message, Tag } from 'antd';
import { SearchOutlined, DeleteOutlined } from '@ant-design/icons';
import commentService from '../../services/commentService';

const { Title } = Typography;

const CommentManagement = () => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');

  // 加载评论列表
  const loadComments = async (page = 1, limit = 10, keyword = '') => {
    setLoading(true);
    try {
      const data = await commentService.getAllComments(page, limit, keyword);
      setComments(data.comments);
      setTotalItems(data.total);
      setCurrentPage(data.page);
    } catch (error) {
      message.error(error.message || '获取评论列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    loadComments(currentPage, pageSize, searchKeyword);
  }, []);

  // 处理搜索
  const handleSearch = () => {
    loadComments(1, pageSize, searchKeyword);
  };

  // 处理分页变化
  const handlePageChange = (page, pageSize) => {
    setCurrentPage(page);
    setPageSize(pageSize);
    loadComments(page, pageSize, searchKeyword);
  };

  // 处理删除评论
  const handleDelete = async (commentId) => {
    try {
      await commentService.deleteComment(commentId);
      message.success('评论删除成功');
      loadComments(currentPage, pageSize, searchKeyword);
    } catch (error) {
      message.error(error.message || '删除评论失败');
    }
  };

  // 表格列定义
  const columns = [
    {
      title: 'ID',
      dataIndex: 'comment_id',
      key: 'comment_id',
      width: 80,
    },
    {
      title: '内容',
      dataIndex: 'content',
      key: 'content',
      ellipsis: true,
    },
    {
      title: '用户',
      key: 'user',
      render: (_, record) => (
        <span>
          {record.User.username}
          {record.User.role === 'admin' && (
            <Tag color="blue" style={{ marginLeft: 8 }}>管理员</Tag>
          )}
        </span>
      ),
    },
    {
      title: '图书',
      key: 'book',
      render: (_, record) => record.Book?.title || '未知图书',
    },
    {
      title: '发布时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Popconfirm
            title="确定要删除此评论吗？"
            onConfirm={() => handleDelete(record.comment_id)}
            okText="确定"
            cancelText="取消"
          >
            <Button 
              type="primary" 
              danger 
              icon={<DeleteOutlined />} 
              size="small"
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card className="comment-management">
      <Title level={2} style={{ marginBottom: 20 }}>评论管理</Title>
      
      {/* 搜索栏 */}
      <Space style={{ marginBottom: 16 }}>
        <Input
          placeholder="搜索评论内容"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          onPressEnter={handleSearch}
          style={{ width: 300 }}
          prefix={<SearchOutlined />}
        />
        <Button type="primary" onClick={handleSearch}>
          搜索
        </Button>
      </Space>
      
      {/* 评论列表 */}
      <Table
        columns={columns}
        dataSource={comments}
        rowKey="comment_id"
        loading={loading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: totalItems,
          onChange: handlePageChange,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条记录`,
        }}
      />
    </Card>
  );
};

export default CommentManagement;