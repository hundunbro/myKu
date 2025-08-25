import React from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Typography, Space } from 'antd';
import { BookOutlined, UserOutlined, HeartOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

const { Title, Paragraph } = Typography;

const Home = () => {
  const { currentUser } = useAuth();

  return (
    <div style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
      {/* 欢迎区域 */}
      <div style={{ 
        textAlign: 'center', 
        padding: '60px 24px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '12px',
        color: 'white',
        marginBottom: '48px'
      }}>
        <Title level={1} style={{ color: 'white', marginBottom: 16 }}>
          📚 欢迎使用图书管理系统
        </Title>
        <Paragraph style={{ fontSize: '18px', color: 'rgba(255,255,255,0.9)', marginBottom: 32 }}>
          这是一个功能完善的图书管理平台，您可以浏览图书、借阅图书、评论图书等。
        </Paragraph>
        
        {!currentUser ? (
          <Space size="large">
            <Button type="primary" size="large" ghost>
              <Link to="/login" style={{ color: 'inherit' }}>登录</Link>
            </Button>
            <Button size="large" ghost>
              <Link to="/register" style={{ color: 'inherit' }}>注册</Link>
            </Button>
          </Space>
        ) : (
          <div>
            <Paragraph style={{ fontSize: '20px', color: 'white', marginBottom: 24 }}>
              欢迎回来，{currentUser.username}！
            </Paragraph>
            <Button type="primary" size="large" ghost>
              <Link 
                to={currentUser.role === 'admin' ? '/admin/books' : '/books'} 
                style={{ color: 'inherit' }}
              >
                浏览图书
              </Link>
            </Button>
          </div>
        )}
      </div>
      
      {/* 功能特色区域 */}
      <Row gutter={[24, 24]}>
        <Col xs={24} md={8}>
          <Card
            hoverable
            style={{ height: '100%', textAlign: 'center' }}
            cover={
              <div style={{ padding: '40px 0', backgroundColor: '#f0f9ff' }}>
                <BookOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
              </div>
            }
          >
            <Card.Meta
              title="丰富的图书资源"
              description="我们拥有各类图书资源，包括文学、科技、历史、艺术等多个领域，满足不同读者的需求。"
            />
          </Card>
        </Col>
        
        <Col xs={24} md={8}>
          <Card
            hoverable
            style={{ height: '100%', textAlign: 'center' }}
            cover={
              <div style={{ padding: '40px 0', backgroundColor: '#f6ffed' }}>
                <UserOutlined style={{ fontSize: '48px', color: '#52c41a' }} />
              </div>
            }
          >
            <Card.Meta
              title="便捷的借阅服务"
              description="在线预约借阅，到馆取书，方便快捷。支持续借、预约等多种服务功能。"
            />
          </Card>
        </Col>
        
        <Col xs={24} md={8}>
          <Card
            hoverable
            style={{ height: '100%', textAlign: 'center' }}
            cover={
              <div style={{ padding: '40px 0', backgroundColor: '#fff2e8' }}>
                <HeartOutlined style={{ fontSize: '48px', color: '#fa8c16' }} />
              </div>
            }
          >
            <Card.Meta
              title="个性化推荐"
              description="根据您的阅读历史和兴趣偏好，为您智能推荐合适的图书，发现更多精彩内容。"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Home;