import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Space, Modal, Form, Select, Popconfirm, Typography, Card, message, Alert } from 'antd';
import { SearchOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import * as Yup from 'yup';
import { Formik } from 'formik';
import adminService from '../../services/adminService';

const { Title } = Typography;
const { Option } = Select;

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false); 
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // 加载用户列表
  const loadUsers = async (page = 1) => {
    try {
      setLoading(true);
      setError(''); // 清除错误消息
      const data = await adminService.getAllUsers(page);
      setUsers(data.users);
      setTotalItems(data.totalItems || data.users.length * data.totalPages);
      setCurrentPage(data.page);
    } catch (err) {
      setError(err.message || '获取用户列表失败');
      message.error(err.message || '获取用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 搜索用户
  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      return loadUsers();
    }
    
    try {
      setLoading(true);
      setError(''); // 清除错误消息
      const data = await adminService.searchUsers(searchKeyword);
      setUsers(data.users);
      setTotalItems(data.totalItems || data.users.length * data.totalPages);
      setCurrentPage(data.page);
    } catch (err) {
      setError(err.message || '搜索用户失败');
      message.error(err.message || '搜索用户失败');
    } finally {
      setLoading(false);
    }
  };

  // 处理页面变化
  const handlePageChange = (page, size) => {
    setPageSize(size);
    if (searchKeyword.trim()) {
      handleSearchWithPage(page);
    } else {
      loadUsers(page);
    }
  };

  // 带页码的搜索
  const handleSearchWithPage = async (page) => {
    try {
      setLoading(true);
      setError(''); // 清除错误消息
      const data = await adminService.searchUsers(searchKeyword, page);
      setUsers(data.users);
      setTotalItems(data.totalItems || data.users.length * data.totalPages);
      setCurrentPage(data.page);
    } catch (err) {
      setError(err.message || '搜索用户失败');
      message.error(err.message || '搜索用户失败');
    } finally {
      setLoading(false);
    }
  };

  // 编辑用户
  const handleEdit = (user) => {
    setEditingUser(user);
    setShowEditModal(true);
    // 清除之前的消息
    setSuccess('');
    setError('');
  };

  // 删除用户
  const handleDelete = async (userId) => {
    try {
      await adminService.deleteUser(userId);
      setSuccess('用户删除成功'); // 设置成功消息
      message.success('用户删除成功');
      loadUsers(currentPage); // 重新加载当前页
      
      // 3秒后自动清除成功消息
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      setError(err.message || '删除用户失败'); // 设置错误消息
      message.error(err.message || '删除用户失败');
      
      // 3秒后自动清除错误消息
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  };

  // 表单验证规则
  const validationSchema = Yup.object({
    username: Yup.string().required('用户名是必填项'),
    phone: Yup.string().required('手机号是必填项'),
    role: Yup.string().required('角色是必填项'),
    password: Yup.string().min(6, '密码至少6位字符'),
    confirmPassword: Yup.string().when('password', {
      is: (password) => password && password.length > 0,
      then: () => Yup.string().oneOf([Yup.ref('password')], '两次输入的密码不一致').required('请确认密码'),
      otherwise: () => Yup.string()
    })
  });
  
  // 新增用户表单验证规则
  const addUserValidationSchema = Yup.object({
    username: Yup.string().required('用户名是必填项'),
    phone: Yup.string().required('手机号是必填项'),
    role: Yup.string().required('角色是必填项'),
    password: Yup.string().min(6, '密码至少6位字符').required('密码是必填项'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password')], '两次输入的密码不一致')
      .required('请确认密码')
  });

  // 添加用户
  const handleAddUser = async (values, { setSubmitting, resetForm }) => {
    try {
      await adminService.createUser(values);
      
      // 设置成功消息
      setSuccess('用户创建成功');
      message.success('用户创建成功');
      
      // 关闭模态框并重新加载数据
      setShowAddModal(false);
      resetForm();
      loadUsers(currentPage);
      
      // 3秒后自动清除成功消息
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      // 设置错误消息
      setError(err.message || '创建用户失败');
      message.error(err.message || '创建用户失败');
      
      // 3秒后自动清除错误消息
      setTimeout(() => {
        setError('');
      }, 3000);
    } finally {
      setSubmitting(false);
    }
  };

  // 提交编辑表单
  const handleSubmitEdit = async (values, { setSubmitting }) => {
    try {
      // 构建提交数据，只包含有值的字段
      const submitData = {
        username: values.username,
        phone: values.phone,
        role: values.role
      };
      
      // 如果密码有值，则添加到提交数据中
      if (values.password && values.password.trim()) {
        submitData.password = values.password;
      }
      
      await adminService.updateUser(editingUser.user_id, submitData);
      
      // 设置成功消息
      setSuccess('用户信息更新成功');
      message.success('用户信息更新成功');
      
      // 关闭模态框并重新加载数据
      setShowEditModal(false);
      loadUsers(currentPage);
      
      // 3秒后自动清除成功消息
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      // 设置错误消息
      setError(err.message || '更新用户信息失败');
      message.error(err.message || '更新用户信息失败');
      
      // 3秒后自动清除错误消息
      setTimeout(() => {
        setError('');
      }, 3000);
    } finally {
      setSubmitting(false);
    }
  };

  // 初始加载
  useEffect(() => {
    loadUsers();
  }, []);

  // 表格列定义
  const columns = [
    {
      title: 'ID',
      dataIndex: 'user_id',
      key: 'user_id',
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (role === 'admin' ? '管理员' : '普通用户'),
    },
    {
      title: '注册时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="primary" 
            icon={<EditOutlined />} 
            size="small" 
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除此用户吗？"
            description="此操作不可撤销。"
            onConfirm={() => handleDelete(record.user_id)}
            okText="确定"
            cancelText="取消"
            disabled={record.role === 'admin'}
          >
            <Button 
              type="primary" 
              danger 
              icon={<DeleteOutlined />} 
              size="small"
              disabled={record.role === 'admin'} // 禁止删除管理员
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card className="user-management">
      <Title level={2} style={{ marginBottom: 20 }}>用户管理</Title>
      
      {/* 成功和错误消息提示 */}
      {success && (
        <Alert
          message={success}
          type="success"
          showIcon
          closable
          onClose={() => setSuccess('')}
          style={{ marginBottom: 16 }}
        />
      )}
      
      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          closable
          onClose={() => setError('')}
          style={{ marginBottom: 16 }}
        />
      )}
      
      {/* 搜索栏和添加用户按钮 */}
      <Space style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Space>
          <Input
            placeholder="搜索用户名或手机号"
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
        <Button type="primary" onClick={() => setShowAddModal(true)}>
          添加用户
        </Button>
      </Space>
      
      {/* 用户列表 */}
      <Table
        columns={columns}
        dataSource={users}
        rowKey="user_id"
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
      
      {/* 编辑用户模态框 */}
      {showEditModal && editingUser && (
        <Modal
          title="编辑用户"
          open={showEditModal}
          onCancel={() => setShowEditModal(false)}
          footer={null}
        >
          <Formik
            initialValues={{
              username: editingUser.username,
              phone: editingUser.phone,
              role: editingUser.role,
              password: '',
              confirmPassword: ''
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmitEdit}
          >
            {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting }) => (
              <Form layout="vertical" onFinish={handleSubmit}>
                <Form.Item 
                  label="用户名" 
                  validateStatus={errors.username && touched.username ? 'error' : ''}
                  help={errors.username && touched.username ? errors.username : ''}
                >
                  <Input
                    name="username"
                    value={values.username}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Form.Item>
                
                <Form.Item 
                  label="手机号" 
                  validateStatus={errors.phone && touched.phone ? 'error' : ''}
                  help={errors.phone && touched.phone ? errors.phone : ''}
                >
                  <Input
                    name="phone"
                    value={values.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Form.Item>
                
                <Form.Item 
                  label="角色" 
                  validateStatus={errors.role && touched.role ? 'error' : ''}
                  help={errors.role && touched.role ? errors.role : ''}
                >
                  <Select
                    name="role"
                    value={values.role}
                    onChange={(value) => handleChange({ target: { name: 'role', value } })}
                    onBlur={() => handleBlur({ target: { name: 'role' } })}
                  >
                    <Option value="user">普通用户</Option>
                    <Option value="admin">管理员</Option>
                  </Select>
                </Form.Item>
                
                <Form.Item 
                  label="新密码" 
                  extra="留空表示不修改密码"
                  validateStatus={errors.password && touched.password ? 'error' : ''}
                  help={errors.password && touched.password ? errors.password : ''}
                >
                  <Input.Password
                    name="password"
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="留空表示不修改密码"
                  />
                </Form.Item>
                
                <Form.Item 
                  label="确认新密码" 
                  validateStatus={errors.confirmPassword && touched.confirmPassword ? 'error' : ''}
                  help={errors.confirmPassword && touched.confirmPassword ? errors.confirmPassword : ''}
                >
                  <Input.Password
                    name="confirmPassword"
                    value={values.confirmPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="请再次输入新密码"
                  />
                </Form.Item>
                
                <Form.Item>
                  <Space>
                    <Button onClick={() => setShowEditModal(false)}>取消</Button>
                    <Button type="primary" htmlType="submit" loading={isSubmitting}>
                      保存
                    </Button>
                  </Space>
                </Form.Item>
              </Form>
            )}
          </Formik>
        </Modal>
      )}
      
      {/* 添加用户模态框 */}
      <Modal
        title="添加用户"
        open={showAddModal}
        onCancel={() => setShowAddModal(false)}
        footer={null}
      >
        <Formik
          initialValues={{
            username: '',
            phone: '',
            role: 'user',
            password: '',
            confirmPassword: ''
          }}
          validationSchema={addUserValidationSchema}
          onSubmit={handleAddUser}
        >
          {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting }) => (
            <Form layout="vertical" onFinish={handleSubmit}>
              <Form.Item 
                label="用户名" 
                validateStatus={errors.username && touched.username ? 'error' : ''}
                help={errors.username && touched.username ? errors.username : ''}
              >
                <Input
                  name="username"
                  value={values.username}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </Form.Item>
              
              <Form.Item 
                label="手机号" 
                validateStatus={errors.phone && touched.phone ? 'error' : ''}
                help={errors.phone && touched.phone ? errors.phone : ''}
              >
                <Input
                  name="phone"
                  value={values.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </Form.Item>
              
              <Form.Item 
                label="角色" 
                validateStatus={errors.role && touched.role ? 'error' : ''}
                help={errors.role && touched.role ? errors.role : ''}
              >
                <Select
                  name="role"
                  value={values.role}
                  onChange={(value) => handleChange({ target: { name: 'role', value } })}
                  onBlur={() => handleBlur({ target: { name: 'role' } })}
                >
                  <Option value="user">普通用户</Option>
                  <Option value="admin">管理员</Option>
                </Select>
              </Form.Item>
              
              <Form.Item 
                label="密码" 
                validateStatus={errors.password && touched.password ? 'error' : ''}
                help={errors.password && touched.password ? errors.password : ''}
              >
                <Input.Password
                  name="password"
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </Form.Item>
              
              <Form.Item 
                label="确认密码" 
                validateStatus={errors.confirmPassword && touched.confirmPassword ? 'error' : ''}
                help={errors.confirmPassword && touched.confirmPassword ? errors.confirmPassword : ''}
              >
                <Input.Password
                  name="confirmPassword"
                  value={values.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </Form.Item>
              
              <Form.Item>
                <Space>
                  <Button onClick={() => setShowAddModal(false)}>取消</Button>
                  <Button type="primary" htmlType="submit" loading={isSubmitting}>
                    创建
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          )}
        </Formik>
      </Modal>
    </Card>
  );
};

export default UserManagement;