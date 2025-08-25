import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Upload, Avatar, Card, message, Row, Col } from 'antd';
import { UserOutlined, UploadOutlined } from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const { currentUser, updateUserProfile } = useAuth();

  useEffect(() => {
    if (currentUser) {
      form.setFieldsValue({
        username: currentUser.username || '',
        phone: currentUser.phone || ''
      });
      
      if (currentUser.avatar_url) {
        setAvatarPreview(`http://localhost:5000${currentUser.avatar_url}`);
      }
    }
  }, [currentUser, form]);

  // 处理头像上传前的验证
  const beforeUpload = (file) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
      message.error('只能上传 JPG/PNG 格式的图片!');
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('图片大小不能超过 2MB!');
      return false;
    }
    
    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
    return false; // 阻止自动上传
  };

  // 处理表单提交
  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      
      // 创建FormData对象用于文件上传
      const formData = new FormData();
      
      // 只添加有值的字段
      if (values.username && values.username.trim()) {
        formData.append('username', values.username.trim());
      }
      
      if (values.phone && values.phone.trim()) {
        formData.append('phone', values.phone.trim());
      }
      
      if (values.password && values.password.trim()) {
        formData.append('password', values.password.trim());
      }
      
      if (avatar) {
        formData.append('avatar', avatar);
      }
      
      // 检查是否有任何更新内容
      const hasUpdates = formData.entries().next().done === false;
      
      if (!hasUpdates) {
        message.warning('请至少修改一项信息或上传头像');
        return;
      }
      
      // 调用更新个人信息API
      const result = await updateUserProfile(formData);
      
      // 重置头像状态
      setAvatar(null);
      
      // 更新头像预览（如果有新头像）
      if (result.user.avatar_url) {
        if (result.user.avatar_url.startsWith('/uploads')) {
          setAvatarPreview(`http://localhost:5000${result.user.avatar_url}`);
        } else {
          setAvatarPreview(`http://localhost:5000/uploads/${result.user.avatar_url}`);
        }
      }
      
      message.success('个人信息更新成功！');
      
      // 清空密码字段
      form.setFieldsValue({
        password: '',
        confirmPassword: ''
      });
      
    } catch (err) {
      message.error(err.response?.data?.message || '更新失败，请稍后再试');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <div>加载中...</div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '24px' }}>
      <Card title="个人信息" bordered={false}>
        {/* 头像区域 */}
        <Row justify="center" style={{ marginBottom: 24 }}>
          <Col>
            <div style={{ textAlign: 'center' }}>
              <Avatar
                size={120}
                icon={<UserOutlined />}
                src={avatarPreview}
                style={{ marginBottom: 16 }}
              />
              <div>
                <Upload
                  beforeUpload={beforeUpload}
                  showUploadList={false}
                  accept="image/*"
                >
                  <Button icon={<UploadOutlined />}>更换头像</Button>
                </Upload>
              </div>
            </div>
          </Col>
        </Row>

        {/* 表单区域 */}
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
        >
          <Form.Item
            label="用户名 (留空表示不修改)"
            name="username"
            rules={[
              { min: 3, message: '用户名至少需要3个字符' },
              { max: 20, message: '用户名不能超过20个字符' }
            ]}
          >
            <Input placeholder="请输入用户名" />
          </Form.Item>

          <Form.Item
            label="手机号 (留空表示不修改)"
            name="phone"
            rules={[
              { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码' }
            ]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>

          <Form.Item
            label="新密码 (留空表示不修改)"
            name="password"
            rules={[
              { min: 6, message: '如果要修改密码，新密码至少需要6个字符' },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{6,}$/,
                message: '密码需要包含至少一个大写字母、一个小写字母和一个数字'
              }
            ]}
          >
            <Input.Password placeholder="请输入新密码" />
          </Form.Item>

          <Form.Item
            label="确认新密码"
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const password = getFieldValue('password');
                  if (!password && !value) {
                    return Promise.resolve();
                  }
                  if (!value || password === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="请再次输入新密码" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              保存修改
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Profile;