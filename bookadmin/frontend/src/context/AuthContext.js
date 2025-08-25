import React, { createContext, useState, useEffect, useContext } from 'react';
import authService from '../services/authService';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 初始化 - 检查本地存储中的用户信息
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (authService.isAuthenticated()) {
          const storedUser = authService.getStoredUser();
          if (storedUser) {
            setUser(storedUser);
            // 可选：验证token有效性
            try {
              const { user: freshUserData } = await authService.getCurrentUser();
              setUser(freshUserData);
            } catch (err) {
              // Token可能已过期，清除登录状态
              authService.logout();
              setUser(null);
            }
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // 注册
  const register = async (username, password, phone) => {
    try {
      setLoading(true);
      setError(null);
      const userData = { username, password, phone };
      const data = await authService.register(userData);
      setUser(data.user);
      toast.success('注册成功！');
      return data;
    } catch (err) {
      setError(err.message);
      toast.error(err.message || '注册失败');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 登录
  const login = async (username, password) => {
    try {
      setLoading(true);
      setError(null);
      const credentials = { username, password };
      const data = await authService.login(credentials);
      setUser(data.user);
      toast.success('登录成功！');
      return data;
    } catch (err) {
      setError(err.message);
      toast.error(err.message || '登录失败');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 退出登录
  const logout = () => {
    authService.logout();
    setUser(null);
    toast.info('已退出登录');
  };

  // 更新用户信息
  const updateProfile = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      const data = await authService.updateUserProfile(userData);
      setUser(data.user);
      // 更新本地存储的用户信息
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success('个人信息更新成功！');
      return data;
    } catch (err) {
      setError(err.message);
      toast.error(err.message || '更新个人信息失败');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    currentUser: user,  // 将user映射为currentUser
    loading,
    error,
    register,
    login,
    logout,
    updateUserProfile: updateProfile,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;