import React, { useState, useEffect, useCallback } from 'react';
import { 
  Card, 
  Table, 
  Space, 
  Typography, 
  Button, 
  Popconfirm, 
  message, 
  Tag, 
  Select, 
  // Input, // 移除未使用的 Input 导入
  Row,
  Col,
  Statistic,
  Avatar
} from 'antd';
import { 
  BookOutlined, 
  UserOutlined, 
  CalendarOutlined, 
  ReloadOutlined,
  // SearchOutlined, // 移除未使用的导入
  ExclamationCircleOutlined
} from '@ant-design/icons';
import borrowService from '../../services/borrowService';
import moment from 'moment';

const { Title, Text } = Typography;
const { Option } = Select;
// const { Search } = Input; // 移除未使用的解构

const BorrowManagement = () => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('');
  // const [searchText, setSearchText] = useState(''); // 移除未使用的状态
  const [stats, setStats] = useState({});
  const [forceReturnLoading, setForceReturnLoading] = useState({});
  const [deleteLoading, setDeleteLoading] = useState({});

  // 加载借阅记录
  const loadBorrows = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: pageSize,
        status: statusFilter || undefined
      };
      
      const data = await borrowService.getAllBorrows(params);
      setBorrows(data.borrows);
      setTotalItems(data.total);
      setCurrentPage(data.page);
    } catch (error) {
      message.error(error.message || '获取借阅记录失败');
    } finally {
      setLoading(false);
    }
  }, [pageSize, statusFilter]);

  // 加载统计数据
  const loadStats = useCallback(async () => {
    try {
      const data = await borrowService.getBorrowStats();
      setStats(data);
    } catch (error) {
      console.error('获取统计数据失败:', error);
    }
  }, []);

  useEffect(() => {
    loadBorrows();
    loadStats();
  }, [loadBorrows, loadStats]);

  // 处理分页变化
  const handlePageChange = (page) => {
    loadBorrows(page);
  };

  // 处理状态筛选变化
  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // 强制还书
  const handleForceReturn = async (recordId) => {
    setForceReturnLoading(prev => ({ ...prev, [recordId]: true }));
    try {
      await borrowService.forceReturn(recordId);
      message.success('强制还书成功');
      loadBorrows(currentPage);
      loadStats(); // 刷新统计数据
    } catch (error) {
      message.error(error.message || '强制还书失败');
    } finally {
      setForceReturnLoading(prev => ({ ...prev, [recordId]: false }));
    }
  };

  // 删除借阅记录
  const handleDelete = async (recordId) => {
    setDeleteLoading(prev => ({ ...prev, [recordId]: true }));
    try {
      // 先检查记录是否还存在于当前列表中
      const recordExists = borrows.find(borrow => borrow.record_id === recordId);
      if (!recordExists) {
        message.warning('记录可能已被删除，请刷新页面');
        loadBorrows(currentPage);
        return;
      }
      
      await borrowService.deleteBorrowRecord(recordId);
      message.success('借阅记录删除成功');
      loadBorrows(currentPage); // 重新加载数据
      loadStats(); // 刷新统计数据
    } catch (error) {
      console.error('删除借阅记录失败:', error);
      if (error.message.includes('404')) {
        message.warning('记录不存在，可能已被删除');
        loadBorrows(currentPage); // 刷新列表
      } else {
        message.error('删除借阅记录失败');
      }
    } finally {
      setDeleteLoading(prev => ({ ...prev, [recordId]: false }));
    }
  };

  // 刷新数据
  const handleRefresh = () => {
    loadBorrows(currentPage);
    loadStats();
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

  // 表格列定义
  const columns = [
    {
      title: '图书信息',
      key: 'book',
      width: 300,
      render: (_, record) => (
        <Space>
          <Avatar 
            size={64}
            shape="square"
            src={record.Book?.cover_url ? `http://localhost:5000${record.Book.cover_url}` : null}
            icon={<BookOutlined />}
          />
          <div>
            <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
              {record.Book?.title}
            </div>
            <div style={{ color: '#666', fontSize: '12px' }}>
              作者：{record.Book?.author}
            </div>
            <div style={{ color: '#666', fontSize: '12px' }}>
              分类：{record.Book?.Categories?.map(cat => cat.name).join(', ')}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: '借阅用户',
      key: 'user',
      width: 150,
      render: (_, record) => (
        <Space direction="vertical" size="small">
          <Space>
            <UserOutlined />
            <Text strong>{record.User?.username}</Text>
          </Space>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.User?.email}
          </Text>
        </Space>
      ),
    },
    {
      title: '借阅时间',
      dataIndex: 'borrow_date',
      key: 'borrow_date',
      width: 120,
      render: (date) => (
        <Space direction="vertical" size="small">
          <Text>{moment(date).format('YYYY-MM-DD')}</Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {moment(date).format('HH:mm')}
          </Text>
        </Space>
      ),
    },
    {
      title: '到期时间',
      dataIndex: 'due_date',
      key: 'due_date',
      width: 120,
      render: (date, record) => {
        const isOverdue = record.status === 'borrowed' && moment().isAfter(moment(date));
        return (
          <Space direction="vertical" size="small">
            <Text type={isOverdue ? 'danger' : 'default'}>
              {moment(date).format('YYYY-MM-DD')}
            </Text>
            {isOverdue && (
              <Text type="danger" style={{ fontSize: '12px' }}>
                已逾期 {moment().diff(moment(date), 'days')} 天
              </Text>
            )}
          </Space>
        );
      },
    },
    {
      title: '归还时间',
      dataIndex: 'return_date',
      key: 'return_date',
      width: 120,
      render: (date) => date ? (
        <Space direction="vertical" size="small">
          <Text>{moment(date).format('YYYY-MM-DD')}</Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {moment(date).format('HH:mm')}
          </Text>
        </Space>
      ) : <Text type="secondary">未归还</Text>,
    },
    {
      title: '状态',
      key: 'status',
      width: 120,
      render: (_, record) => getStatusTag(record.status, record.due_date, record.return_date),
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_, record) => (
        <Space>
          {record.status === 'borrowed' && (
            <Popconfirm
              title="确认强制还书"
              description="确定要强制归还这本图书吗？"
              onConfirm={() => handleForceReturn(record.record_id)}
              okText="确认"
              cancelText="取消"
              icon={<ExclamationCircleOutlined style={{ color: 'red' }} />}
            >
              <Button 
                type="primary" 
                danger 
                size="small"
                loading={forceReturnLoading[record.record_id]}
              >
                强制还书
              </Button>
            </Popconfirm>
          )}
          <Popconfirm
            title="确认删除"
            description="确定要删除这条借阅记录吗？此操作不可恢复。"
            onConfirm={() => handleDelete(record.record_id)}
            okText="确认"
            cancelText="取消"
            icon={<ExclamationCircleOutlined style={{ color: 'red' }} />}
          >
            <Button 
              type="primary" 
              danger 
              size="small"
              loading={deleteLoading[record.record_id]}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总借阅量"
              value={stats.totalBorrows || 0}
              prefix={<BookOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="当前借阅"
              value={stats.currentBorrows || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="逾期借阅"
              value={stats.overdueBorrows || 0}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="本月借阅"
              value={stats.monthlyBorrows || 0}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 主要内容 */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={2} style={{ margin: 0 }}>
            <BookOutlined /> 借阅记录管理
          </Title>
          
          <Space>
            <Select 
              value={statusFilter} 
              onChange={handleStatusFilterChange}
              style={{ width: 120 }}
              placeholder="状态筛选"
              allowClear
            >
              <Option value="borrowed">借阅中</Option>
              <Option value="returned">已归还</Option>
            </Select>
            
            <Button 
              icon={<ReloadOutlined />} 
              onClick={handleRefresh}
            >
              刷新
            </Button>
          </Space>
        </div>
        
        <Table
          columns={columns}
          dataSource={borrows}
          rowKey="record_id"
          loading={loading}
          pagination={{
            current: currentPage,
            total: totalItems,
            pageSize: pageSize,
            onChange: handlePageChange,
            showSizeChanger: false,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条记录`,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  );
};

export default BorrowManagement;