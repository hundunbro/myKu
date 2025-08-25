import React, { useState } from 'react';
import { Modal, Button, Typography, Space, message, Spin } from 'antd';
import { BookOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import borrowService from '../../services/borrowService';

const { Title, Paragraph, Text } = Typography;

const BorrowModal = ({ visible, book, onCancel, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  // 处理借阅确认
  const handleBorrow = async () => {
    if (!book) return;
    
    setLoading(true);
    try {
      await borrowService.borrowBook(book.book_id);
      message.success('借阅成功！');
      onSuccess(); // 刷新图书列表
      onCancel(); // 关闭模态框
    } catch (error) {
      message.error(error.message || '借阅失败');
    } finally {
      setLoading(false);
    }
  };

  if (!book) return null;

  const isOutOfStock = book.stock <= 0;

  return (
    <Modal
      title="借阅确认"
      visible={visible}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          取消
        </Button>,
        <Button 
          key="confirm" 
          type="primary" 
          loading={loading}
          disabled={isOutOfStock}
          onClick={handleBorrow}
        >
          确认借阅
        </Button>
      ]}
      width={600}
    >
      <div style={{ padding: '20px 0' }}>
        {/* 图书信息 */}
        <div style={{ display: 'flex', marginBottom: '24px' }}>
          <div style={{ marginRight: '20px' }}>
            <img
              src={book.cover_url ? `http://localhost:5000${book.cover_url}` : '/placeholder.png'}
              alt="封面"
              style={{ width: '120px', height: '160px', objectFit: 'cover', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <Title level={4} style={{ marginBottom: '12px' }}>
              <BookOutlined /> {book.title}
            </Title>
            <Space direction="vertical" size="small">
              <Text><strong>作者：</strong>{book.author}</Text>
              <Text><strong>分类：</strong>{book.Categories && book.Categories.map(cat => cat.name).join(', ')}</Text>
              <Text>
                <strong>库存：</strong>
                <span style={{ color: isOutOfStock ? '#ff4d4f' : '#52c41a', fontWeight: 'bold' }}>
                  {book.stock} 本
                </span>
              </Text>
            </Space>
          </div>
        </div>

        {/* 库存状态提示 */}
        {isOutOfStock ? (
          <div style={{ 
            padding: '16px', 
            backgroundColor: '#fff2f0', 
            border: '1px solid #ffccc7', 
            borderRadius: '6px',
            marginBottom: '16px'
          }}>
            <Space>
              <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
              <Text type="danger">抱歉，该图书暂时缺货，无法借阅</Text>
            </Space>
          </div>
        ) : (
          <div style={{ 
            padding: '16px', 
            backgroundColor: '#f6ffed', 
            border: '1px solid #b7eb8f', 
            borderRadius: '6px',
            marginBottom: '16px'
          }}>
            <Space>
              <BookOutlined style={{ color: '#52c41a' }} />
              <Text style={{ color: '#52c41a' }}>该图书有库存，可以借阅</Text>
            </Space>
          </div>
        )}

        {/* 借阅须知 */}
        <div style={{ 
          padding: '16px', 
          backgroundColor: '#fafafa', 
          borderRadius: '6px'
        }}>
          <Title level={5} style={{ marginBottom: '12px' }}>借阅须知：</Title>
          <ul style={{ marginBottom: 0, paddingLeft: '20px' }}>
            <li>借阅期限为30天，到期前请及时归还</li>
            <li>逾期归还将产生滞纳金，请按时归还</li>
            <li>请爱护图书，如有损坏需要赔偿</li>
            <li>借阅期间如有问题，请及时联系管理员</li>
          </ul>
        </div>
      </div>
    </Modal>
  );
};

export default BorrowModal;