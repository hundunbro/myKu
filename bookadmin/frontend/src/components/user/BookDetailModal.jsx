import React from 'react';
import { Modal, Button, Tabs } from 'antd';
import CommentSection from '../common/CommentSection';

const { TabPane } = Tabs;

const BookDetailModal = ({ visible, book, onCancel }) => {
  return (
    <Modal
      title="图书详情"
      visible={visible}
      onCancel={onCancel}
      footer={[
        <Button key="close" onClick={onCancel}>
          关闭
        </Button>
      ]}
      width={800}
    >
      {book && (
        <div className="book-details">
          <div className="book-details-header" style={{ display: 'flex', marginBottom: '20px' }}>
            <div className="book-cover" style={{ marginRight: '30px' }}>
              {book.cover_url ? (
                <img
                  src={`http://localhost:5000${book.cover_url}`}
                  alt="封面"
                  style={{ width: '200px', height: '280px', objectFit: 'cover', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }}
                />
              ) : (
                <div style={{ width: '200px', height: '280px', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
                  无封面
                </div>
              )}
            </div>
            <div className="book-info" style={{ flex: 1 }}>
              <h2 style={{ marginTop: 0, marginBottom: '16px', fontSize: '24px' }}>{book.title}</h2>
              <p style={{ fontSize: '16px', marginBottom: '12px' }}><strong>作者：</strong>{book.author}</p>
              <p style={{ fontSize: '16px', marginBottom: '12px' }}><strong>分类：</strong>{book.Categories && book.Categories.map(cat => cat.name).join(', ')}</p>
              <p style={{ fontSize: '16px', marginBottom: '12px' }}><strong>库存：</strong>{book.stock}</p>
            </div>
          </div>
          
          <Tabs defaultActiveKey="description">
            <TabPane tab="图书简介" key="description">
              <div className="book-description" style={{ paddingTop: '10px' }}>
                <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{book.description || '暂无简介'}</p>
              </div>
            </TabPane>
            <TabPane tab="评论" key="comments">
              <CommentSection bookId={book.book_id} />
            </TabPane>
          </Tabs>
        </div>
      )}
    </Modal>
  );
};

export default BookDetailModal;