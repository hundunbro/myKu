import React from 'react';
import { Link } from 'react-router-dom';

const Unauthorized = () => {
  return (
    <div className="container text-center mt-5">
      <div className="alert alert-danger">
        <h2>访问被拒绝</h2>
        <p>您没有权限访问此页面。</p>
      </div>
      <Link to="/" className="btn btn-primary">
        返回首页
      </Link>
    </div>
  );
};

export default Unauthorized;