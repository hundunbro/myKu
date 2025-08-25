import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Layout, Menu, Dropdown, Avatar, Button, Space, Badge } from 'antd';
import { 
  UserOutlined, 
  LogoutOutlined, 
  HomeOutlined, 
  BookOutlined, 
  TeamOutlined,
  SearchOutlined,
  StarOutlined,
  FileTextOutlined,
  BarChartOutlined,
  NotificationOutlined,
  TagsOutlined,
  ShoppingCartOutlined,
  CommentOutlined,
  DeleteOutlined,
  EyeOutlined,
  FilterOutlined,
  TrophyOutlined,
  LineChartOutlined,
  ReadOutlined,
  MessageOutlined  // 添加缺失的图标导入
} from '@ant-design/icons';

const { Header: AntHeader } = Layout;

const Header = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('登出失败', error);
    }
  };

  // 管理员 - 图书管理菜单
  const adminBookMenuItems = [
    {
      key: 'admin-books-list',
      icon: <EyeOutlined />,
      label: <Link to="/admin/books">查看图书</Link>,
    },
   
    {
      key: 'admin-books-categories',
      icon: <TagsOutlined />,
      label: <Link to="/admin/categories">分类管理</Link>,
    },
  ];

  // 管理员 - 用户管理菜单
  const adminUserMenuItems = [
    {
      key: 'admin-users-list',
      icon: <EyeOutlined />,
      label: <Link to="/admin/users">查看用户</Link>,
    },
    {
      key: 'admin-users-search',
      icon: <SearchOutlined />,
      label: <Link to="/admin/users/search">搜索用户</Link>,
    },
  ];

  // 管理员 - 借阅管理菜单
  const adminBorrowMenuItems = [
    {
      key: 'admin-borrows-all',
      icon: <EyeOutlined />,
      label: <Link to="/admin/borrows">所有借阅记录</Link>,
    },
    {
      key: 'admin-borrows-search',
      icon: <FilterOutlined />,
      label: <Link to="/admin/borrows/search">筛选借阅</Link>,
    },
  ];

  // 管理员 - 评论管理菜单
  const adminCommentMenuItems = [
    {
      key: 'admin-comments-all',
      icon: <EyeOutlined />,
      label: <Link to="/admin/comments">查看评论</Link>,
    },
    {
      key: 'admin-comments-manage',
      icon: <DeleteOutlined />,
      label: <Link to="/admin/comments/manage">管理评论</Link>,
    },
  ];

  // 管理员 - 统计报表菜单
  const adminReportMenuItems = [
    {
      key: 'admin-reports-borrow',
      icon: <TrophyOutlined />,
      label: <Link to="/admin/reports/borrow-ranking">借阅量排行</Link>,
    },
    {
      key: 'admin-reports-popular',
      icon: <StarOutlined />,
      label: <Link to="/admin/reports/popular-books">热门图书</Link>,
    },
    {
      key: 'admin-reports-analytics',
      icon: <LineChartOutlined />,
      label: <Link to="/admin/reports/analytics">统计分析</Link>,
    },
  ];

  // 普通用户 - 图书相关菜单
  const userBookMenuItems = [
    {
      key: 'books-list',
      icon: <BookOutlined />,
      label: <Link to="/books">图书列表</Link>,
    },
    {
      key: 'books-search',
      icon: <SearchOutlined />,
      label: <Link to="/books/search">搜索图书</Link>,
    },
    {
      key: 'books-categories',
      icon: <TagsOutlined />,
      label: <Link to="/books/categories">分类筛选</Link>,
    },
  ];

  // 恢复借阅相关菜单项定义
  const userBorrowMenuItems = [
    {
      key: 'my-current-borrows',
      icon: <ShoppingCartOutlined />,
      label: <Link to="/my/borrows/current">当前借阅</Link>,
    },
    {
      key: 'my-borrow-history',
      icon: <FileTextOutlined />,
      label: <Link to="/my/borrows/history">借阅历史</Link>,
    },
  ];

  // 普通用户 - 评论相关菜单
  const userCommentMenuItems = [
    {
      key: 'my-comments',
      icon: <CommentOutlined />,
      label: <Link to="/my-comments">我的评论</Link>,
    },
    {
      key: 'my-replies',
      icon: <FileTextOutlined />,
      label: <Link to="/my-replies">我的回复</Link>,
    },
  ];

  // 用户个人下拉菜单
  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: <Link to="/profile">个人信息</Link>,
    },
    {
      key: 'notifications',
      icon: <NotificationOutlined />,
      label: (
        <Link to="/notifications">
          <Badge count={0} size="small">
            消息通知
          </Badge>
        </Link>
      ),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  // 主导航菜单项
  const navItems = [
    {
      key: 'home',
      icon: <HomeOutlined />,
      label: <Link to="/">首页</Link>,
    },
    
    // 普通用户导航
    ...(currentUser && currentUser.role !== 'admin' ? [
      {
        key: 'books',
        icon: <BookOutlined />,
        label: '图书模块',
        children: userBookMenuItems,
      },
      // 恢复借阅模块菜单项
      {
        key: 'borrows',
        icon: <ReadOutlined />,
        label: '借阅模块',
        children: userBorrowMenuItems,
      },
      {
        key: 'comments',
        icon: <CommentOutlined />,
        label: '评论模块',
        children: userCommentMenuItems,
      },
    ] : []),
    
    // 管理员导航
    ...(currentUser && currentUser.role === 'admin' ? [
      {
        key: 'admin-books',
        icon: <BookOutlined />,
        label: '图书管理',
        children: adminBookMenuItems,
      },
      {
        key: 'admin-users',
        icon: <TeamOutlined />,
        label: '用户管理',
        children: adminUserMenuItems,
      },
      {
        key: 'admin-borrows',
        icon: <ShoppingCartOutlined />,
        label: '借阅管理',
        children: adminBorrowMenuItems,
      },
      {
        key: 'admin-comments',
        icon: <CommentOutlined />,
        label: '评论管理',
        children: adminCommentMenuItems,
      },
      {
        key: 'admin-reports',
        icon: <BarChartOutlined />,
        label: '统计报表',
        children: adminReportMenuItems,
      },
    ] : []),
  ];

  return (
    <AntHeader style={{ 
      position: 'fixed', 
      zIndex: 1, 
      width: '100%', 
      display: 'flex', 
      alignItems: 'center',
      padding: '0 24px',
      backgroundColor: '#fff',
      borderBottom: '1px solid #f0f0f0',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    }}>
      {/* Logo */}
      <div style={{ 
        fontSize: '20px', 
        fontWeight: 'bold', 
        marginRight: '40px',
        color: '#1890ff'
      }}>
        <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>
          📚 图书管理系统
        </Link>
      </div>

      {/* 主导航菜单 */}
      <Menu
        theme="light"
        mode="horizontal"
        items={navItems}
        style={{ 
          flex: 1, 
          minWidth: 0,
          border: 'none'
        }}
      />

      {/* 用户区域 */}
      <div style={{ marginLeft: 'auto' }}>
        {currentUser ? (
          <Space>
            {/* 快捷搜索按钮 */}
            <Button type="text" icon={<SearchOutlined />} title="快速搜索">
              <Link to="/search">搜索</Link>
            </Button>
            
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              arrow
            >
              <Space style={{ cursor: 'pointer' }}>
                <Avatar 
                  size="small" 
                  icon={<UserOutlined />}
                  src={currentUser.avatar_url ? `http://localhost:5000${currentUser.avatar_url}` : undefined}
                />
                <span>{currentUser.username}</span>
              </Space>
            </Dropdown>
          </Space>
        ) : (
          <Space>
            <Button type="text">
              <Link to="/login">登录</Link>
            </Button>
            <Button type="primary">
              <Link to="/register" style={{ color: 'white' }}>注册</Link>
            </Button>
          </Space>
        )}
      </div>
    </AntHeader>
  );
};

export default Header;


  // 管理员菜单项
  const adminMenuItems = [
    {
      key: 'admin-users',
      icon: <UserOutlined />,
      label: <Link to="/admin/users">用户管理</Link>,
    },
    {
      key: 'admin-books',
      icon: <BookOutlined />,
      label: <Link to="/admin/books">图书管理</Link>,
    },
    {
      key: 'admin-categories',
      icon: <TagsOutlined />,
      label: <Link to="/admin/categories">分类管理</Link>,
    },
    {
      key: 'admin-comments',
      icon: <MessageOutlined />,
      label: <Link to="/admin/comments">评论管理</Link>,
    },
    {
      key: 'admin-borrows',
      icon: <ShoppingCartOutlined />,
      label: <Link to="/admin/borrows">借阅管理</Link>,
    },
  ];