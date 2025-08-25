import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import 'antd/dist/reset.css'; // antd样式

// 导入认证相关组件
import Register from './components/auth/Register';
import Login from './components/auth/Login';
import ForgotPassword from './components/auth/ForgotPassword';
import Profile from './components/auth/Profile';

// 导入布局组件
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';

// 导入其他页面组件
import Home from './components/Home';
import Unauthorized from './components/common/Unauthorized';

// 导入管理员组件
import UserManagement from './components/admin/UserManagement';
import BookManagement from './components/admin/BookManagement';
import CategoryManagement from './components/admin/CategoryManagement';
import CommentManagement from './components/admin/CommentManagement';
import BorrowManagement from './components/admin/BorrowManagement';

// 导入普通用户组件
import BookList from './components/user/BookList';
import BookSearch from './components/user/BookSearch';
import BookCategories from './components/user/BookCategories';
import MyComments from './components/user/MyComments';
import MyReplies from './components/user/MyReplies';

// 导入借阅相关组件
import CurrentBorrows from './components/user/CurrentBorrows';
import BorrowHistory from './components/user/BorrowHistory';

import './App.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <AuthProvider>
        <Router>
          <div className="app-container">
            <Header />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/unauthorized" element={<Unauthorized />} />
                <Route 
                  path="/profile" 
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } 
                />
                
                {/* 普通用户路由 */}
                <Route 
                  path="/books" 
                  element={
                    <ProtectedRoute>
                      <BookList />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/books/search" 
                  element={
                    <ProtectedRoute>
                      <BookSearch />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/books/categories" 
                  element={
                    <ProtectedRoute>
                      <BookCategories />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/my-comments" 
                  element={
                    <ProtectedRoute>
                      <MyComments />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/my-replies" 
                  element={
                    <ProtectedRoute>
                      <MyReplies />
                    </ProtectedRoute>
                  } 
                />
                
                {/* 借阅相关路由 */}
                <Route 
                  path="/my/borrows/current" 
                  element={
                    <ProtectedRoute>
                      <CurrentBorrows />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/my/borrows/history" 
                  element={
                    <ProtectedRoute>
                      <BorrowHistory />
                    </ProtectedRoute>
                  } 
                />
                
                {/* 管理员路由 */}
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <Navigate to="/admin/users" replace />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin/users" 
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <UserManagement />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin/books" 
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <BookManagement />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin/categories" 
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <CategoryManagement />
                    </ProtectedRoute>
                  } 
                />
                {/* 添加评论管理路由 */}
                <Route 
                  path="/admin/comments" 
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <CommentManagement />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin/borrows" 
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <BorrowManagement />
                    </ProtectedRoute>
                  } 
                />
              </Routes>
            </main>
            <Footer />
          </div>
          <ToastContainer />
        </Router>
      </AuthProvider>
    </ConfigProvider>
  );
}

export default App;
