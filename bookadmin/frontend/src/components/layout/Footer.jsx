import React from 'react';

const Footer = () => {
  return (
    <footer className="footer mt-auto py-3 bg-light">
      <div className="container text-center">
        <span className="text-muted">© {new Date().getFullYear()} 图书管理系统 - 版权所有</span>
      </div>
    </footer>
  );
};

export default Footer;