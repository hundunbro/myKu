import React, { useState } from 'react';
import { Form, Input, Button, Card, Checkbox, Alert, Row, Col } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [form] = Form.useForm();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // 获取重定向URL，如果存在的话
  const from = location.state?.from?.pathname || '/';

  // 处理表单提交
  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      setError('');
      
      // 调用登录API
      await login(values.username, values.password);
      
      // 登录成功后重定向到之前尝试访问的页面或首页
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Row justify="center" align="middle" style={{ minHeight: '80vh' }}>
      <Col xs={22} sm={16} md={12} lg={8} xl={6}>
        <Card title="用户登录" bordered={false} style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          {error && (
            <Alert
              message={error}
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}
          
          <Form
            form={form}
            name="login"
            onFinish={handleSubmit}
            autoComplete="off"
            size="large"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名!' }]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="用户名"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码!' }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="密码"
              />
            </Form.Item>

            <Form.Item name="rememberMe" valuePropName="checked">
              <Checkbox>记住我</Checkbox>
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block>
                登录
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center' }}>
            <Link to="/forgot-password" style={{ marginRight: 16 }}>忘记密码？</Link>
            <span>还没有账号？</span>
            <Link to="/register" style={{ marginLeft: 4 }}>立即注册</Link>
          </div>
        </Card>
      </Col>
    </Row>
  );
};

export default Login;