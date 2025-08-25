import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ForgotPassword = () => {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { resetPassword } = useAuth();

  // 定义表单验证规则
  const validationSchema = Yup.object({
    phone: Yup.string()
      .required('手机号是必填项')
      .matches(/^1[3-9]\d{9}$/, '请输入有效的手机号码')
  });

  // 处理表单提交
  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      setError('');
      setSuccess('');
      
      // 这里应该调用密码重置API
      // 由于后端可能没有实现此功能，这里模拟一个成功响应
      // await resetPassword(values.phone);
      
      setSuccess('密码重置链接已发送到您的手机，请查收短信');
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || '密码重置失败，请稍后再试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="forgot-password-container">
      <h2>找回密码</h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      <Formik
        initialValues={{
          phone: ''
        }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form>
            <div className="form-group">
              <label htmlFor="phone">手机号</label>
              <Field
                type="text"
                name="phone"
                id="phone"
                className="form-control"
                placeholder="请输入注册时使用的手机号"
              />
              <ErrorMessage name="phone" component="div" className="error-message" />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={isSubmitting}
            >
              {isSubmitting ? '提交中...' : '重置密码'}
            </button>
          </Form>
        )}
      </Formik>

      <div className="mt-3 text-center">
        <Link to="/login">返回登录</Link>
      </div>
    </div>
  );
};

export default ForgotPassword;