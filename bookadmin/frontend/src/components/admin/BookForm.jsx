import React, { useState } from 'react';
import { Form, Input, InputNumber, Button, Upload, Select, Space, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

const { Option } = Select;
const { TextArea } = Input;

const BookForm = ({ initialValues, categories, onFinish, onCancel }) => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);

  // 处理表单提交
  const handleSubmit = (values) => {
    const formData = new FormData();
    
    // 添加文本字段
    formData.append('title', values.title);
    formData.append('author', values.author);
    formData.append('description', values.description || '');
    formData.append('stock', values.stock || 0);
    
    // 添加分类
    if (values.categories && values.categories.length > 0) {
      formData.append('categories', JSON.stringify(values.categories));
    }
    
    // 添加封面图片
    if (values.cover && values.cover.fileList && values.cover.fileList.length > 0) {
      const file = values.cover.fileList[0].originFileObj;
      if (file) {
        formData.append('cover', file);
      }
    }
    
    onFinish(formData);
  };

  // 处理上传前的文件检查
  const beforeUpload = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('只能上传图片文件!');
    }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error('图片必须小于5MB!');
    }
    return false; // 阻止自动上传
  };

  // 初始化表单值
  React.useEffect(() => {
    if (initialValues) {
      form.setFieldsValue({
        title: initialValues.title,
        author: initialValues.author,
        description: initialValues.description,
        stock: initialValues.stock,
        categories: initialValues.Categories ? initialValues.Categories.map(c => c.category_id) : [],
      });
      
      // 设置封面预览
      if (initialValues.cover_url) {
        setFileList([{
          uid: '-1',
          name: 'cover.jpg',
          status: 'done',
          url: `http://localhost:5000${initialValues.cover_url}`,
        }]);
      }
    } else {
      form.resetFields();
      setFileList([]);
    }
  }, [initialValues, form]);

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      initialValues={{
        stock: 0,
        categories: [],
      }}
    >
      <Form.Item
        name="title"
        label="书名"
        rules={[{ required: true, message: '请输入书名' }]}
      >
        <Input placeholder="请输入书名" />
      </Form.Item>

      <Form.Item
        name="author"
        label="作者"
        rules={[{ required: true, message: '请输入作者' }]}
      >
        <Input placeholder="请输入作者" />
      </Form.Item>

      <Form.Item
        name="description"
        label="简介"
      >
        <TextArea rows={4} placeholder="请输入图书简介" />
      </Form.Item>

      <Form.Item
        name="stock"
        label="库存"
        rules={[{ required: true, message: '请输入库存数量' }]}
      >
        <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入库存数量" />
      </Form.Item>

      <Form.Item
        name="categories"
        label="分类"
      >
        <Select
          mode="multiple"
          placeholder="请选择图书分类"
          style={{ width: '100%' }}
        >
          {categories.map(category => (
            <Option key={category.category_id} value={category.category_id}>
              {category.name}
            </Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item
        name="cover"
        label="封面图片"
      >
        <Upload
          listType="picture"
          fileList={fileList}
          beforeUpload={beforeUpload}
          onChange={({ fileList }) => setFileList(fileList)}
          maxCount={1}
        >
          <Button icon={<UploadOutlined />}>选择图片</Button>
        </Upload>
      </Form.Item>

      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit">
            {initialValues ? '更新' : '创建'}
          </Button>
          <Button onClick={onCancel}>取消</Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default BookForm;