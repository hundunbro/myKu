import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Space, Modal, Form, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import bookService from '../../services/bookService';

const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [form] = Form.useForm();

  // 获取分类列表
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await bookService.getAllCategories();
      setCategories(data);
    } catch (error) {
      message.error(error.message || '获取分类列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  
  // 打开新增/编辑模态框
  const showModal = (category = null) => {
    setCurrentCategory(category);
    setIsModalVisible(true);
    if (category) {
      form.setFieldsValue({ name: category.name });
    } else {
      form.resetFields();
    }
  };

  // 添加handleEdit函数
  const handleEdit = (category) => {
    showModal(category);
  };

  // 关闭模态框
  const handleCancel = () => {
    setIsModalVisible(false);
    setCurrentCategory(null);
  };

  // 处理表单提交
  const handleFormSubmit = async (values) => {
    try {
      // 直接使用表单中的name字段
      const data = { name: values.name };
      
      if (currentCategory) {
        // 编辑分类
        await bookService.updateCategory(currentCategory.category_id, data);
        message.success('分类更新成功');
      } else {
        // 新增分类
        await bookService.createCategory(data);
        message.success('分类创建成功');
      }
      setIsModalVisible(false);
      fetchCategories();
    } catch (error) {
      message.error(error.message || '操作失败');
    }
  };

  // 处理删除分类
  const handleDelete = (categoryId) => {
    console.log('准备删除分类，ID:', categoryId);
    
    // 使用更简单的方式实现确认对话框
    if (window.confirm('确定要删除这个分类吗？如果有图书使用此分类，将无法删除。')) {
      console.log('用户确认删除，准备发送请求');
      bookService.deleteCategory(categoryId)
        .then(() => {
          console.log('删除请求成功返回');
          message.success('分类删除成功');
          fetchCategories();
        })
        .catch((error) => {
          console.error('删除分类失败:', error);
          console.error('错误详情:', error.response?.data);
          message.error(error.message || '删除失败');
        });
    }
  };

  // 表格列定义
  const columns = [
    {
      title: 'ID',
      dataIndex: 'category_id',
      key: 'category_id',
      width: 80,
    },
    {
      title: '分类名称',
      dataIndex: 'name', 
      key: 'name',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="primary" 
            icon={<EditOutlined />} 
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button 
            type="primary" 
            danger 
            icon={<DeleteOutlined />} 
            onClick={() => handleDelete(record.category_id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, padding: '16px', backgroundColor: '#f0f2f5', overflow: 'visible', position: 'relative', zIndex: 1 }}>
        <Button 
          type="primary" 
          size="large"
          icon={<PlusOutlined />}
          onClick={() => showModal()}
        >
          新增分类
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={categories}
        rowKey="category_id"
        loading={loading}
      />

      <Modal
        title={currentCategory ? '编辑分类' : '新增分类'}
        open={isModalVisible}  // 将visible改为open
        onCancel={handleCancel}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFormSubmit}
        >
          <Form.Item
            name="name"
            label="分类名称"
            rules={[{ required: true, message: '请输入分类名称' }]}
          >
            <Input placeholder="请输入分类名称" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {currentCategory ? '更新' : '创建'}
              </Button>
              <Button onClick={handleCancel}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CategoryManagement;