/**
 * @name 移动端首页
 */

import React, { useState } from 'react';
import {
  Bell, Search, Store, GraduationCap, LogIn, Newspaper, HelpCircle,
  ChevronRight, Megaphone, FileText, Home, Grid3X3, User, ArrowRight,
  MapPin, BookOpen, Users, Building2, Shield, Star,
} from 'lucide-react';
import './style.css';

type Tab = 'home' | 'services' | 'profile';

type RoleType = 'merchant' | 'talent' | 'login';

interface Announcement {
  id: string;
  title: string;
  date: string;
  tag: string;
  tagColor: string;
}

interface PolicyItem {
  label: string;
  icon: typeof FileText;
}

interface ServiceItem {
  label: string;
  icon: typeof Newspaper;
  desc: string;
}

const ANNOUNCEMENTS: Announcement[] = [
  { id: '1', title: '关于2026年度徐州市贾汪区人才补贴申报工作的通知', date: '2026-06-03', tag: '重要', tagColor: 'bg-red-500' },
  { id: '2', title: '2026年第二批人才认定结果公示', date: '2026-06-01', tag: '公示', tagColor: 'bg-amber-500' },
  { id: '3', title: '商户入驻系统升级维护公告', date: '2026-05-28', tag: '通知', tagColor: 'bg-blue-500' },
  { id: '4', title: '人才补贴政策解读：高层次人才引进措施', date: '2026-05-25', tag: '解读', tagColor: 'bg-emerald-500' },
];

const POLICIES: PolicyItem[] = [
  { label: '高层次人才引进', icon: Star },
  { label: '商户优惠补贴', icon: Store },
  { label: '人才认定标准', icon: Shield },
  { label: '补贴申报流程', icon: FileText },
];

const SERVICES: ServiceItem[] = [
  { label: '通知中心', icon: Bell, desc: '公告与政策通知' },
  { label: '媒体中心', icon: Newspaper, desc: '新闻与公示信息' },
  { label: '帮助中心', icon: HelpCircle, desc: '常见问题与指南' },
  { label: '商户名录', icon: Building2, desc: '合作商户查询' },
  { label: '人才库', icon: Users, desc: '人才信息查询' },
  { label: '政策解读', icon: BookOpen, desc: '政策原文与解读' },
];

const QUICK_TIPS = [
  { step: '1', title: '注册账号', desc: '选择商户或人才身份注册' },
  { step: '2', title: '提交资料', desc: '填写基本信息与资质材料' },
  { step: '3', title: '审核通过', desc: '审核通过后享受对应服务' },
];

function HomeTab() {
  const handleRoleClick = (role: RoleType) => {
    const urls: Record<RoleType, string> = {
      merchant: '/prototypes/login/',
      talent: '/prototypes/login/',
      login: '/prototypes/login/',
    };
    window.location.href = urls[role];
  };

  const handleNavigate = (path: string) => {
    window.location.href = path;
  };

  return (
    <div className="mh-home-tab">
      {/* Banner */}
      <section className="mh-banner">
        <div className="mh-banner-bg" />
        <div className="mh-banner-content">
          <h2 className="mh-banner-title">人才补贴平台</h2>
          <p className="mh-banner-desc">徐州市贾汪区 · 人才服务一站式平台</p>
          <div className="mh-banner-search">
            <Search size={16} className="text-gray-400 shrink-0" />
            <span className="text-sm text-gray-400">搜索政策、服务、帮助...</span>
          </div>
        </div>
        <div className="mh-banner-stats">
          <div className="mh-stat-item">
            <span className="mh-stat-value">1,286</span>
            <span className="mh-stat-label">认定人才</span>
          </div>
          <div className="mh-stat-divider" />
          <div className="mh-stat-item">
            <span className="mh-stat-value">328</span>
            <span className="mh-stat-label">入驻商户</span>
          </div>
          <div className="mh-stat-divider" />
          <div className="mh-stat-item">
            <span className="mh-stat-value">¥2,580万</span>
            <span className="mh-stat-label">累计补贴</span>
          </div>
        </div>
      </section>

      {/* Role Entry Cards */}
      <section className="mh-section">
        <h3 className="mh-section-title">快速入口</h3>
        <div className="mh-role-grid">
          <button type="button" className="mh-role-card mh-role-card--merchant" onClick={() => handleRoleClick('merchant')}>
            <div className="mh-role-icon-wrap mh-role-icon-wrap--merchant">
              <Store size={24} className="text-white" />
            </div>
            <div className="mh-role-info">
              <span className="mh-role-label">商家入驻</span>
              <span className="mh-role-desc">注册 / 登录商户端</span>
            </div>
            <ChevronRight size={18} className="mh-role-arrow" />
          </button>
          <button type="button" className="mh-role-card mh-role-card--talent" onClick={() => handleRoleClick('talent')}>
            <div className="mh-role-icon-wrap mh-role-icon-wrap--talent">
              <GraduationCap size={24} className="text-white" />
            </div>
            <div className="mh-role-info">
              <span className="mh-role-label">人才补贴</span>
              <span className="mh-role-desc">注册 / 登录人才端</span>
            </div>
            <ChevronRight size={18} className="mh-role-arrow" />
          </button>
          <button type="button" className="mh-role-card mh-role-card--login" onClick={() => handleRoleClick('login')}>
            <div className="mh-role-icon-wrap mh-role-icon-wrap--login">
              <LogIn size={24} className="text-white" />
            </div>
            <div className="mh-role-info">
              <span className="mh-role-label">用户登录</span>
              <span className="mh-role-desc">已有账号快速登录</span>
            </div>
            <ChevronRight size={18} className="mh-role-arrow" />
          </button>
        </div>
      </section>

      {/* Quick Services */}
      <section className="mh-section">
        <div className="mh-section-header">
          <h3 className="mh-section-title">平台服务</h3>
          <button type="button" className="mh-section-more" onClick={() => handleNavigate('/prototypes/mobile-home/')}>
            全部
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="mh-service-grid">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <button key={svc.label} type="button" className="mh-service-item" onClick={() => handleNavigate('/prototypes/login/')}>
                <div className="mh-service-icon-wrap">
                  <Icon size={22} className="text-indigo-600" />
                </div>
                <span className="mh-service-label">{svc.label}</span>
                <span className="mh-service-desc">{svc.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Announcements */}
      <section className="mh-section">
        <div className="mh-section-header">
          <h3 className="mh-section-title">
            <Megaphone size={16} className="text-red-500" />
            最新公告
          </h3>
          <button type="button" className="mh-section-more" onClick={() => handleNavigate('/prototypes/notification-center/')}>
            查看全部
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="mh-announce-list">
          {ANNOUNCEMENTS.map((item) => (
            <button key={item.id} type="button" className="mh-announce-item" onClick={() => handleNavigate('/prototypes/notification-center/')}>
              <div className="mh-announce-tag">
                <span className={`mh-announce-dot ${item.tagColor}`} />
                <span className="mh-announce-tag-text">{item.tag}</span>
              </div>
              <div className="mh-announce-content">
                <p className="mh-announce-title">{item.title}</p>
                <span className="mh-announce-date">{item.date}</span>
              </div>
              <ChevronRight size={14} className="mh-announce-arrow" />
            </button>
          ))}
        </div>
      </section>

      {/* Policy Tags */}
      <section className="mh-section">
        <h3 className="mh-section-title">
          <BookOpen size={16} className="text-emerald-500" />
          政策解读
        </h3>
        <div className="mh-policy-tags">
          {POLICIES.map((p) => {
            const Icon = p.icon;
            return (
              <button key={p.label} type="button" className="mh-policy-tag" onClick={() => handleNavigate('/prototypes/help-center/')}>
                <Icon size={14} />
                {p.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Getting Started Guide */}
      <section className="mh-section mh-section--last">
        <h3 className="mh-section-title">
          <BookOpen size={16} className="text-indigo-500" />
          新手指引
        </h3>
        <div className="mh-guide-steps">
          {QUICK_TIPS.map((tip) => (
            <div key={tip.step} className="mh-guide-step">
              <div className="mh-guide-step-num">{tip.step}</div>
              <div className="mh-guide-step-info">
                <p className="mh-guide-step-title">{tip.title}</p>
                <p className="mh-guide-step-desc">{tip.desc}</p>
              </div>
              {tip.step !== '3' && <ArrowRight size={14} className="text-gray-300 shrink-0" />}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ServicesTab() {
  const handleNavigate = (path: string) => {
    window.location.href = path;
  };

  const allServices = [
    { section: '角色服务', items: [
      { label: '商家入驻', icon: Store, desc: '商户注册 / 登录入口', color: 'bg-amber-500' },
      { label: '人才补贴', icon: GraduationCap, desc: '人才注册 / 登录入口', color: 'bg-emerald-500' },
      { label: '用户登录', icon: LogIn, desc: '个人账号登录入口', color: 'bg-indigo-500' },
    ]},
    { section: '信息服务', items: [
      { label: '通知中心', icon: Bell, desc: '公告与政策通知', color: 'bg-red-500' },
      { label: '媒体中心', icon: Newspaper, desc: '新闻与公示信息', color: 'bg-blue-500' },
      { label: '帮助中心', icon: HelpCircle, desc: '常见问题与指南', color: 'bg-cyan-500' },
    ]},
    { section: '查询服务', items: [
      { label: '商户名录', icon: Building2, desc: '合作商户信息查询', color: 'bg-purple-500' },
      { label: '人才库', icon: Users, desc: '认定人才信息查询', color: 'bg-pink-500' },
      { label: '政策解读', icon: BookOpen, desc: '政策原文与官方解读', color: 'bg-emerald-500' },
    ]},
  ];

  return (
    <div className="mh-services-tab">
      <div className="mh-services-header">
        <h2 className="mh-services-title">全部服务</h2>
        <p className="mh-services-subtitle">平台移动端功能总览</p>
      </div>
      {allServices.map((group) => (
        <section key={group.section} className="mh-section">
          <h3 className="mh-section-title">{group.section}</h3>
          <div className="mh-services-list">
            {group.items.map((svc) => {
              const Icon = svc.icon;
              return (
                <button
                  key={svc.label}
                  type="button"
                  className="mh-services-card"
                  onClick={() => {
                    const map: Record<string, string> = {
                      '商家入驻': '/prototypes/login/',
                      '人才补贴': '/prototypes/login/',
                      '用户登录': '/prototypes/login/',
                      '通知中心': '/prototypes/notification-center/',
                      '媒体中心': '/prototypes/media-center/',
                      '帮助中心': '/prototypes/help-center/',
                      '商户名录': '/prototypes/merchant-directory/',
                      '人才库': '/prototypes/talent-pool/',
                      '政策解读': '/prototypes/help-center/',
                    };
                    handleNavigate(map[svc.label] || '/prototypes/home/');
                  }}
                >
                  <div className={`mh-services-card-icon ${svc.color}`}>
                    <Icon size={22} className="text-white" />
                  </div>
                  <div className="mh-services-card-info">
                    <span className="mh-services-card-label">{svc.label}</span>
                    <span className="mh-services-card-desc">{svc.desc}</span>
                  </div>
                  <ChevronRight size={16} className="text-gray-300" />
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function ProfileTab() {
  const [loggedIn, setLoggedIn] = useState(false);

  const handleLogin = () => {
    window.location.href = '/prototypes/login/';
  };

  if (!loggedIn) {
    return (
      <div className="mh-profile-tab">
        <div className="mh-profile-guest">
          <div className="mh-profile-avatar-wrap">
            <User size={48} className="text-gray-300" />
          </div>
          <p className="mh-profile-guest-text">登录后享受更多服务</p>
          <button type="button" className="mh-profile-login-btn" onClick={handleLogin}>
            <LogIn size={16} />
            立即登录
          </button>
          <div className="mh-profile-register-hint">
            <span className="text-sm text-gray-400">还没有账号？</span>
            <button type="button" className="mh-profile-register-link" onClick={handleLogin}>立即注册</button>
          </div>
        </div>
        <div className="mh-profile-features">
          <h3 className="mh-section-title">登录后可体验</h3>
          <div className="mh-profile-feature-list">
            {[
              { icon: Store, label: '商户入驻申请', desc: '提交入驻资料，管理商户信息' },
              { icon: GraduationCap, label: '人才补贴申报', desc: '查看政策，提交补贴申请' },
              { icon: Bell, label: '通知消息接收', desc: '实时接收平台公告与政策通知' },
              { icon: FileText, label: '政策在线解读', desc: '查阅政策原文与官方解读' },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.label} className="mh-profile-feature-item">
                  <div className="mh-feature-icon-wrap">
                    <Icon size={20} className="text-indigo-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{feat.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mh-profile-tab">
      <div className="mh-profile-info">
        <div className="mh-profile-avatar-wrap mh-profile-avatar-wrap--active">
          <span className="text-xl font-bold text-white">张</span>
        </div>
        <div className="mh-profile-detail">
          <p className="mh-profile-name">张明</p>
          <p className="mh-profile-role">高层次人才 · T20260001</p>
        </div>
        <button type="button" className="mh-profile-edit-btn">
          编辑
        </button>
      </div>
      <div className="mh-profile-menu">
        {[
          { icon: FileText, label: '我的申报' },
          { icon: Bell, label: '我的消息' },
          { icon: Star, label: '我的收藏' },
          { icon: HelpCircle, label: '帮助中心' },
          { icon: MapPin, label: '关于平台' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.label} type="button" className="mh-profile-menu-item">
              <div className="flex items-center gap-3">
                <Icon size={18} className="text-gray-500" />
                <span className="text-sm text-gray-700">{item.label}</span>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
            </button>
          );
        })}
      </div>
      <button type="button" className="mh-profile-logout-btn" onClick={() => setLoggedIn(false)}>
        退出登录
      </button>
    </div>
  );
}

function MobileHomeShell() {
  const [activeTab, setActiveTab] = useState<Tab>('home');

  const tabs: { key: Tab; label: string; icon: typeof Home }[] = [
    { key: 'home', label: '首页', icon: Home },
    { key: 'services', label: '服务', icon: Grid3X3 },
    { key: 'profile', label: '我的', icon: User },
  ];

  return (
    <div className="mh-shell">
      {/* Top App Bar */}
      <header className="mh-header">
        <div className="mh-header-left">
          <MapPin size={14} className="text-indigo-300" />
          <span className="mh-header-location">徐州市贾汪区</span>
        </div>
        <div className="mh-header-center">
          <span className="mh-header-title">人才补贴平台</span>
        </div>
        <button type="button" className="mh-header-notif" onClick={() => { window.location.href = '/prototypes/notification-center/'; }}>
          <Bell size={18} />
          <span className="mh-header-badge">2</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="mh-main">
        {activeTab === 'home' && <HomeTab />}
        {activeTab === 'services' && <ServicesTab />}
        {activeTab === 'profile' && <ProfileTab />}
      </main>

      {/* Bottom Tab Bar */}
      <nav className="mh-tab-bar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              className={`mh-tab-item ${isActive ? 'mh-tab-item--active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <Icon size={20} />
              <span className="mh-tab-label">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default MobileHomeShell;
