/**
 * @name 登录
 */

import React, { useState } from 'react';
import {
  Eye, EyeOff, Loader2, ChevronLeft, LayoutDashboard, Users,
} from 'lucide-react';
import './style.css';

type Page = 'login' | 'forgot' | 'register';

function LoginPage() {
  const [page, setPage] = useState<Page>('login');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!account.trim()) { setError('请输入账号'); return; }
    if (!password) { setError('请输入密码'); return; }
    setError('');
    setLoading(true);
    setTimeout(() => {
      if (account.trim() === 'admin' && password === '123456') {
        window.location.href = '/prototypes/home/';
      } else {
        setLoading(false);
        setError('账号或密码错误，请重新输入');
      }
    }, 1200);
  };

  if (page !== 'login') {
    return (
      <div className="login-shell">
        <div className="login-container">
          <div className="login-card">
            <button type="button" className="login-back-btn" onClick={() => setPage('login')}>
              <ChevronLeft size={16} />
              返回登录
            </button>
            <div className="login-form-section" style={{ maxWidth: 400, margin: '0 auto' }}>
              {page === 'forgot' ? (
                <>
                  <h2 className="login-title-centered">找回密码</h2>
                  <p className="login-desc-centered">请输入注册时填写的邮箱或手机号</p>
                  <form className="login-form" onSubmit={(e) => e.preventDefault()}>
                    <div className="login-field">
                      <label className="login-label">邮箱 / 手机号</label>
                      <input className="login-input" placeholder="请输入注册时绑定的信息" />
                    </div>
                    <button type="submit" className="login-submit-btn">
                      发送重置链接
                    </button>
                  </form>
                  <p className="login-footer-text">
                    想起密码了？<button type="button" className="login-link-btn" onClick={() => setPage('login')}>立即登录</button>
                  </p>
                </>
              ) : (
                <>
                  <h2 className="login-title-centered">注册账号</h2>
                  <p className="login-desc-centered">创建人才补贴系统账号</p>
                  <form className="login-form" onSubmit={(e) => e.preventDefault()}>
                    <div className="login-field">
                      <label className="login-label">姓名</label>
                      <input className="login-input" placeholder="请输入真实姓名" />
                    </div>
                    <div className="login-field">
                      <label className="login-label">手机号</label>
                      <input className="login-input" placeholder="请输入手机号" type="tel" />
                    </div>
                    <div className="login-field">
                      <label className="login-label">设置密码</label>
                      <div className="login-pwd-wrap">
                        <input className="login-input" placeholder="至少 6 位密码" type="password" />
                      </div>
                    </div>
                    <button type="submit" className="login-submit-btn">
                      注册
                    </button>
                  </form>
                  <p className="login-footer-text">
                    已有账号？<button type="button" className="login-link-btn" onClick={() => setPage('login')}>立即登录</button>
                  </p>
                </>
              )}
            </div>
          </div>
          <div className="login-footer">&copy; 2026 人才补贴系统</div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-shell">
      <div className="login-container">
        <div className="login-card">
          {/* Left: Brand Panel (desktop only) */}
          <div className="login-brand-panel">
            <div className="login-brand-content">
              <div className="login-brand-logo">
                <LayoutDashboard size={32} />
              </div>
              <h1 className="login-brand-title">人才补贴系统</h1>
              <p className="login-brand-desc">
                徐州市贾汪区人才补贴管理平台，提供人才认定、补贴发放、商户管理一站式服务。
              </p>
              <div className="login-brand-features">
                <div className="login-brand-feature">
                  <div className="login-feature-dot" />
                  <span>人才认定与分类管理</span>
                </div>
                <div className="login-brand-feature">
                  <div className="login-feature-dot" />
                  <span>补贴申请与发放追踪</span>
                </div>
                <div className="login-brand-feature">
                  <div className="login-feature-dot" />
                  <span>商户入驻与优惠券管理</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="login-form-section">
            <div className="login-form-inner">
              <div className="login-mobile-brand">
                <div className="login-brand-logo login-mobile-logo">
                  <LayoutDashboard size={24} />
                </div>
                <h2 className="login-mobile-title">人才补贴系统</h2>
              </div>

              <h2 className="login-form-title">欢迎登录</h2>
              <p className="login-form-desc">使用个人账号登录系统</p>

              <form className="login-form" onSubmit={handleLogin}>
                {error && <div className="login-error-msg">{error}</div>}

                <div className="login-field">
                  <label className="login-label">账号</label>
                  <input
                    className={`login-input ${error && !account.trim() ? 'login-input--error' : ''}`}
                    placeholder="请输入手机号或用户名"
                    value={account}
                    onChange={(e) => { setAccount(e.target.value); setError(''); }}
                    autoFocus
                  />
                </div>

                <div className="login-field">
                  <label className="login-label">密码</label>
                  <div className={`login-pwd-wrap ${error && !password ? 'login-pwd-wrap--error' : ''}`}>
                    <input
                      className="login-input login-input--pwd"
                      type={showPwd ? 'text' : 'password'}
                      placeholder="请输入密码"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    />
                    <button
                      type="button"
                      className="login-pwd-toggle"
                      onClick={() => setShowPwd((v) => !v)}
                      tabIndex={-1}
                    >
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="login-options">
                  <label className="login-remember">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="login-checkbox"
                    />
                    <span>记住我</span>
                  </label>
                  <button type="button" className="login-link-btn" onClick={() => setPage('forgot')}>
                    忘记密码？
                  </button>
                </div>

                <button type="submit" className="login-submit-btn" disabled={loading}>
                  {loading ? <Loader2 size={18} className="login-spinner" /> : null}
                  {loading ? '登录中...' : '登 录'}
                </button>
              </form>

              <p className="login-register-hint">
                还没有账号？<button type="button" className="login-link-btn" onClick={() => setPage('register')}>立即注册</button>
              </p>
            </div>
          </div>
        </div>
        <div className="login-footer">&copy; 2026 人才补贴系统</div>
      </div>
    </div>
  );
}

export default LoginPage;
