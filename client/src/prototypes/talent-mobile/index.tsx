/**
 * @name 人才移动端
 */

import React, { useState } from 'react';
import {
  Home, Wallet, QrCode, User, Bell, ChevronRight, Search,
  Store, ShoppingBag, Building2, GraduationCap, Clock,
  CheckCircle, AlertCircle, Shield, BookOpen, HelpCircle,
  Settings, LogOut, ChevronLeft, RefreshCw, FileText,
  MapPin, Tag, Star, CreditCard, Award, Zap,
  CalendarDays, Filter, Download, CircleAlert,
  ChevronDown, X, Megaphone, BadgeCheck, Landmark,
  UtensilsCrossed, Car, Home as HomeIcon, Hotel,
  HeartPulse, type LucideIcon,
} from 'lucide-react';
import './style.css';

type MainTab = 'home' | 'benefits' | 'verify' | 'profile';
type HomeView = 'main' | 'records' | 'scenes' | 'notifications' | 'help' | 'info';
type VerifyView = 'qr' | 'history' | 'result' | 'batch-confirm' | 'batch-records';

interface RecordItem {
  id: string;
  merchant: string;
  amount: number;
  date: string;
  type: '线下消费' | '批量扣减' | '退款';
  status: 'success' | 'pending' | 'fail';
}

interface BatchItem {
  id: string;
  title: string;
  date: string;
  amount: number;
  merchant: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface Announcement {
  id: string;
  title: string;
  date: string;
  dotColor: string;
}

interface UsageScene {
  id: string;
  name: string;
  type: string;
  category: string;
  tags: string[];
  distance: string;
}

interface Notification {
  id: string;
  icon: typeof Bell;
  iconBg: string;
  iconColor: string;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}

interface HelpCategory {
  id: string;
  icon: typeof FileText;
  iconBg: string;
  iconColor: string;
  label: string;
}

const NOTIF_COUNT = 3;

const RECORDS: RecordItem[] = [
  { id: '1', merchant: '贾汪区惠民超市', amount: 150, date: '2026-06-04 14:30', type: '线下消费', status: 'success' },
  { id: '2', merchant: '徐州新华书店', amount: 80, date: '2026-06-04 11:20', type: '线下消费', status: 'success' },
  { id: '3', merchant: '人才公寓（批量）', amount: 1200, date: '2026-06-03', type: '批量扣减', status: 'pending' },
  { id: '4', merchant: '贾汪区第一人民医院', amount: 200, date: '2026-06-02 09:15', type: '线下消费', status: 'success' },
  { id: '5', merchant: '惠民超市（退款）', amount: 50, date: '2026-06-01 16:00', type: '退款', status: 'success' },
  { id: '6', merchant: '贾汪区图书馆', amount: 30, date: '2026-05-30 10:00', type: '线下消费', status: 'fail' },
];

const BATCH_ITEMS: BatchItem[] = [
  { id: 'b1', title: '6月人才公寓租金批量扣减', date: '2026-06-03', amount: 1200, merchant: '人才公寓管理中心', status: 'pending' },
  { id: 'b2', title: '5月人才公寓租金批量扣减', date: '2026-05-28', amount: 1200, merchant: '人才公寓管理中心', status: 'approved' },
  { id: 'b3', title: '4月人才公寓水电费批量扣减', date: '2026-04-25', amount: 350, merchant: '人才公寓管理中心', status: 'approved' },
  { id: 'b4', title: '季度人才体检费用批量扣减', date: '2026-03-20', amount: 800, merchant: '贾汪区人民医院', status: 'rejected' },
];

const ANNOUNCEMENTS: Announcement[] = [
  { id: '1', title: '2026年度人才补贴额度已到账，请登录查看', date: '2026-06-01', dotColor: 'bg-red-500' },
  { id: '2', title: '人才公寓6月租金即将批量扣减，请及时确认', date: '2026-06-03', dotColor: 'bg-amber-500' },
  { id: '3', title: '新增市场化合作商家：徐州新华书店', date: '2026-05-28', dotColor: 'bg-blue-500' },
  { id: '4', title: '部分人才补贴权益将于本月到期，请及时使用', date: '2026-05-25', dotColor: 'bg-emerald-500' },
];

const SCENES: UsageScene[] = [
  { id: 's1', name: '贾汪区惠民超市', type: '国企运营', category: '生活购物', tags: ['日用百货', '食品生鲜'], distance: '1.2km' },
  { id: 's2', name: '徐州新华书店（贾汪店）', type: '市场化', category: '文化教育', tags: ['图书', '文具'], distance: '2.5km' },
  { id: 's3', name: '贾汪区第一人民医院', type: '国企运营', category: '医疗健康', tags: ['体检', '门诊'], distance: '3.0km' },
  { id: 's4', name: '人才公寓管理中心', type: '国企运营', category: '住房保障', tags: ['租金', '物业'], distance: '1.8km' },
  { id: 's5', name: '贾汪区体育馆', type: '国企运营', category: '文体娱乐', tags: ['健身', '游泳'], distance: '2.0km' },
  { id: 's6', name: '徐州公交（贾汪线）', type: '市场化', category: '交通出行', tags: ['公交', '充值'], distance: '—' },
  { id: 's7', name: '贾汪区图书馆', type: '国企运营', category: '文化教育', tags: ['借阅', '自习'], distance: '2.2km' },
  { id: 's8', name: '悦来酒店（贾汪店）', type: '市场化', category: '住宿餐饮', tags: ['住宿', '餐饮'], distance: '3.5km' },
];

const NOTIFICATIONS: Notification[] = [
  { id: 'n1', icon: Wallet, iconBg: '#d1fae5', iconColor: '#059669', title: '权益到账通知', desc: '2026年度人才补贴权益已发放，总额度 ¥8,000.00', time: '2026-06-01 09:00', unread: true },
  { id: 'n2', icon: Bell, iconBg: '#fef3c7', iconColor: '#d97706', title: '批量扣减待确认', desc: '人才公寓6月租金 ¥1,200.00 待确认，请及时处理', time: '2026-06-03 10:30', unread: true },
  { id: 'n3', icon: CheckCircle, iconBg: '#dbeafe', iconColor: '#2563eb', title: '核销成功通知', desc: '您在贾汪区惠民超市消费 ¥150.00，剩余额度 ¥2,850.00', time: '2026-06-04 14:30', unread: true },
  { id: 'n4', icon: AlertCircle, iconBg: '#fee2e2', iconColor: '#dc2626', title: '权益即将过期提醒', desc: '您的高层次人才引进补贴（住房部分）将于2026-06-30到期', time: '2026-06-04 08:00', unread: false },
  { id: 'n5', icon: Shield, iconBg: '#e0e7ff', iconColor: '#6366f1', title: '账户安全提醒', desc: '您的账户在新设备上登录，如非本人操作请及时修改密码', time: '2026-06-03 22:15', unread: false },
  { id: 'n6', icon: Megaphone, iconBg: '#fce7f3', iconColor: '#ec4899', title: '平台公告', desc: '关于2026年度人才补贴额度调整的通知', time: '2026-06-01 12:00', unread: false },
];

const HELP_CATEGORIES: HelpCategory[] = [
  { id: 'h1', icon: Wallet, iconBg: '#d1fae5', iconColor: '#059669', label: '权益使用指南' },
  { id: 'h2', icon: Store, iconBg: '#dbeafe', iconColor: '#2563eb', label: '商户核销流程' },
  { id: 'h3', icon: FileText, iconBg: '#fef3c7', iconColor: '#d97706', label: '政策原文' },
  { id: 'h4', icon: Shield, iconBg: '#ede9fe', iconColor: '#7c3aed', label: '常见问题' },
];

const FAQ_ITEMS = [
  '如何查看我的年度补贴额度？',
  '线下消费时如何出示核销码？',
  '批量扣减如何确认？',
  '人才补贴有哪些使用范围？',
  '补贴额度每年什么时候更新？',
  '忘记支付密码怎么办？',
  '如何查看核销记录？',
  '商户不支持核销怎么办？',
];

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

/* ── Home Tab ── */

function HomeMain({ onNavigate }: { onNavigate: (view: HomeView) => void }) {
  const pendingConfirm = BATCH_ITEMS.filter((b) => b.status === 'pending').length;
  const expiringSoon = true;

  return (
    <div className="tm-tab-content">
      {/* Balance Card */}
      <div className="tm-balance-card">
        <div className="tm-balance-label">年度权益总额度</div>
        <div className="tm-balance-amount">¥8,000</div>
        <div className="tm-balance-sub">有效期至 2026-12-31</div>
        <div className="tm-balance-stats">
          <div className="tm-balance-stat">
            <div className="tm-balance-stat-value">¥5,650</div>
            <div className="tm-balance-stat-label">已使用</div>
          </div>
          <div className="tm-balance-stat">
            <div className="tm-balance-stat-value">¥2,350</div>
            <div className="tm-balance-stat-label">剩余额度</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <section className="tm-section">
        <h3 className="tm-section-title">
          <Zap size={16} className="text-indigo-500" />
          快捷操作
        </h3>
        <div className="tm-actions-grid">
          <button type="button" className="tm-action-card" onClick={() => onNavigate('records')}>
            <div className="tm-action-icon tm-action-icon--indigo">
              <Clock size={22} />
            </div>
            <span className="tm-action-label">核销记录</span>
          </button>
          <button type="button" className="tm-action-card" onClick={() => onNavigate('scenes')}>
            <div className="tm-action-icon tm-action-icon--emerald">
              <Store size={22} />
            </div>
            <span className="tm-action-label">可用商家</span>
          </button>
          <button type="button" className="tm-action-card" onClick={() => onNavigate('notifications')}>
            <div className="tm-action-icon tm-action-icon--amber">
              <Bell size={22} />
              {NOTIF_COUNT > 0 && <span className="tm-tab-badge" style={{ position: 'static', marginTop: -28, marginRight: -28 }}>{NOTIF_COUNT}</span>}
            </div>
            <span className="tm-action-label">消息通知</span>
          </button>
          <button type="button" className="tm-action-card" onClick={() => onNavigate('help')}>
            <div className="tm-action-icon tm-action-icon--rose">
              <HelpCircle size={22} />
            </div>
            <span className="tm-action-label">帮助中心</span>
          </button>
        </div>
      </section>

      {/* Alerts */}
      {pendingConfirm > 0 && (
        <div className="tm-pending-card" style={{ margin: '0 16px 8px' }}>
          <div className="tm-pending-icon">
            <CircleAlert size={20} className="text-amber-500" />
          </div>
          <div className="tm-pending-content">
            <div className="tm-pending-title">批量扣减待确认</div>
            <div className="tm-pending-desc">人才公寓6月租金 ¥1,200.00 待确认，共 {pendingConfirm} 笔</div>
          </div>
          <button type="button" className="tm-pending-action" onClick={() => onNavigate('records')}>去确认</button>
        </div>
      )}

      {expiringSoon && (
        <div className="tm-pending-card" style={{ margin: '0 16px 16px', background: '#fef2f2', borderColor: '#fca5a5' }}>
          <div className="tm-pending-icon">
            <CircleAlert size={20} className="text-red-500" />
          </div>
          <div className="tm-pending-content">
            <div className="tm-pending-title" style={{ color: '#991b1b' }}>权益即将过期</div>
            <div className="tm-pending-desc" style={{ color: '#b91c1c' }}>高层次人才引进补贴（住房部分）将于 2026-06-30 到期</div>
          </div>
          <button type="button" className="tm-pending-action" style={{ background: '#ef4444' }}>查看</button>
        </div>
      )}

      {/* Recent Records */}
      <section className="tm-section">
        <div className="tm-section-header">
          <h3 className="tm-section-title">最近核销</h3>
          <button type="button" className="tm-section-more" onClick={() => onNavigate('records')}>
            查看全部
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="tm-record-list">
          {RECORDS.slice(0, 3).map((r) => (
            <button key={r.id} type="button" className="tm-record-item">
              <div className={`tm-record-icon tm-record-icon--${r.status}`}>
                {r.status === 'success' && <CheckCircle size={16} />}
                {r.status === 'pending' && <Clock size={16} />}
                {r.status === 'fail' && <AlertCircle size={16} />}
              </div>
              <div className="tm-record-content">
                <div className="tm-record-title">{r.merchant}</div>
                <div className="tm-record-meta">{r.date} · {r.type}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="tm-record-amount">{r.type === '退款' ? '+' : '-'}¥{r.amount}</div>
                <span className={`tm-record-status tm-record-status--${r.status}`}>
                  {r.status === 'success' && '已完成'}
                  {r.status === 'pending' && '待确认'}
                  {r.status === 'fail' && '失败'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Announcements */}
      <section className="tm-section">
        <div className="tm-section-header">
          <h3 className="tm-section-title">
            <Megaphone size={16} className="text-red-500" />
            消息提醒
          </h3>
          <button type="button" className="tm-section-more" onClick={() => onNavigate('notifications')}>
            查看全部
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="tm-announce-list">
          {ANNOUNCEMENTS.map((item) => (
            <button key={item.id} type="button" className="tm-announce-item" onClick={() => onNavigate('notifications')}>
              <div className={`tm-announce-dot ${item.dotColor}`} />
              <div className="tm-announce-content">
                <div className="tm-announce-title">{item.title}</div>
                <span className="tm-announce-date">{item.date}</span>
              </div>
              <ChevronRight size={14} className="text-gray-300 shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ── Record List View ── */

function RecordListView({ onBack }: { onBack: () => void }) {
  const [filterMonth, setFilterMonth] = useState('');
  const [filterType, setFilterType] = useState('');

  return (
    <div>
      <div className="tm-sub-header">
        <button type="button" className="tm-sub-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="tm-sub-title">核销记录</span>
        <div className="tm-sub-right">
          <button type="button" className="tm-sub-back" style={{ fontSize: 12, color: '#6366f1' }}>
            <Download size={14} />
            导出
          </button>
        </div>
      </div>
      <div className="tm-filter-dropdown">
        <select className="tm-filter-select" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}>
          <option value="">全部月份</option>
          {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select className="tm-filter-select" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">全部类型</option>
          <option value="线下消费">线下消费</option>
          <option value="批量扣减">批量扣减</option>
          <option value="退款">退款</option>
        </select>
      </div>
      <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Filter size={14} className="text-gray-400" />
        <span className="text-xs text-gray-500">
          筛选条件：{filterMonth || '全部月份'} · {filterType || '全部类型'}
        </span>
      </div>
      <div className="tm-record-list" style={{ margin: '0 16px' }}>
        {RECORDS.map((r) => (
          <button key={r.id} type="button" className="tm-record-item">
            <div className={`tm-record-icon tm-record-icon--${r.status}`}>
              {r.status === 'success' && <CheckCircle size={16} />}
              {r.status === 'pending' && <Clock size={16} />}
              {r.status === 'fail' && <AlertCircle size={16} />}
            </div>
            <div className="tm-record-content">
              <div className="tm-record-title">{r.merchant}</div>
              <div className="tm-record-meta">{r.date} · {r.type}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="tm-record-amount">{r.type === '退款' ? '+' : '-'}¥{r.amount}</div>
              <span className={`tm-record-status tm-record-status--${r.status}`}>
                {r.status === 'success' && '已完成'}
                {r.status === 'pending' && '待确认'}
                {r.status === 'fail' && '失败'}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Scene List View ── */

function SceneListView({ onBack }: { onBack: () => void }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const categories = ['all', '生活购物', '文化教育', '医疗健康', '住房保障', '文体娱乐', '交通出行', '住宿餐饮'];
  const filtered = SCENES.filter((s) => {
    if (category !== 'all' && s.category !== category) return false;
    if (search && !s.name.includes(search) && !s.tags.some((t) => t.includes(search))) return false;
    return true;
  });

  return (
    <div>
      <div className="tm-sub-header">
        <button type="button" className="tm-sub-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="tm-sub-title">可用商家</span>
      </div>
      <div className="tm-search-bar">
        <Search size={16} className="text-gray-400 shrink-0" />
        <input placeholder="搜索商家名称或标签" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="tm-category-tabs">
        <button
          type="button"
          className={`tm-category-tab ${category === 'all' ? 'tm-category-tab--active' : ''}`}
          onClick={() => setCategory('all')}
        >
          全部
        </button>
        {categories.slice(1).map((c) => (
          <button
            key={c}
            type="button"
            className={`tm-category-tab ${category === c ? 'tm-category-tab--active' : ''}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="tm-scene-list">
        {filtered.map((s) => (
          <button key={s.id} type="button" className="tm-scene-card">
            <div className="tm-scene-icon" style={{ background: s.type === '国企运营' ? '#eef2ff' : '#f0fdf4' }}>
              {s.category === '生活购物' && <ShoppingBag size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '文化教育' && <BookOpen size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '医疗健康' && <HeartPulse size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '住房保障' && <HomeIcon size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '文体娱乐' && <Star size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '交通出行' && <Car size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '住宿餐饮' && <UtensilsCrossed size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
            </div>
            <div className="tm-scene-info">
              <div className="tm-scene-name">{s.name}</div>
              <div className="tm-scene-tags">
                <span className="tm-scene-tag">{s.type}</span>
                {s.tags.map((t) => (
                  <span key={t} className="tm-scene-tag" style={{ background: '#f3f4f6', color: '#6b7280' }}>{t}</span>
                ))}
              </div>
            </div>
            <div className="tm-scene-distance">{s.distance}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Notifications View ── */

function NotificationsView({ onBack }: { onBack: () => void }) {
  const [showAll, setShowAll] = useState(false);
  const items = showAll ? NOTIFICATIONS : NOTIFICATIONS.filter((n) => n.unread);

  return (
    <div>
      <div className="tm-sub-header">
        <button type="button" className="tm-sub-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="tm-sub-title">消息通知</span>
        <div className="tm-sub-right">
          <button
            type="button"
            className="tm-sub-back"
            style={{ fontSize: 12, color: '#6366f1' }}
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll ? '仅未读' : '全部'}
          </button>
        </div>
      </div>
      <div className="tm-notif-list">
        {items.length === 0 ? (
          <div className="tm-empty">
            <Bell size={40} className="text-gray-200" />
            <div className="tm-empty-text">暂无未读消息</div>
          </div>
        ) : (
          items.map((n) => {
            const Icon = n.icon;
            return (
              <button key={n.id} type="button" className="tm-notif-card">
                {n.unread && <div className="tm-notif-dot" />}
                <div className="tm-notif-icon" style={{ background: n.iconBg, color: n.iconColor }}>
                  <Icon size={20} />
                </div>
                <div className="tm-notif-content">
                  <div className="tm-notif-title">{n.title}</div>
                  <div className="tm-notif-desc">{n.desc}</div>
                  <div className="tm-notif-time">{n.time}</div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

/* ── Help Center View ── */

function HelpCenterView({ onBack }: { onBack: () => void }) {
  const [search, setSearch] = useState('');
  const [activeFaq, setActiveFaq] = useState<string | null>(null);

  const faqFiltered = FAQ_ITEMS.filter((q) => !search || q.includes(search));

  return (
    <div>
      <div className="tm-sub-header">
        <button type="button" className="tm-sub-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="tm-sub-title">帮助中心</span>
      </div>
      <div className="tm-help-search">
        <Search size={16} className="text-gray-400 shrink-0" />
        <input placeholder="搜索问题关键字" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <section className="tm-section">
        <h3 className="tm-section-title">分类指南</h3>
      </section>
      <div className="tm-help-categories">
        {HELP_CATEGORIES.map((c) => {
          const Icon = c.icon;
          return (
            <button key={c.id} type="button" className="tm-help-category">
              <div className="tm-help-category-icon" style={{ background: c.iconBg, color: c.iconColor }}>
                <Icon size={24} />
              </div>
              <span className="tm-help-category-label">{c.label}</span>
            </button>
          );
        })}
      </div>
      <section className="tm-section">
        <h3 className="tm-section-title">常见问题</h3>
      </section>
      <div className="tm-help-faq-list">
        {faqFiltered.length === 0 ? (
          <div className="tm-empty">
            <BookOpen size={40} className="text-gray-200" />
            <div className="tm-empty-text">未找到相关问题</div>
          </div>
        ) : (
          faqFiltered.map((q) => (
            <button key={q} type="button" className="tm-help-faq-item" onClick={() => setActiveFaq(activeFaq === q ? null : q)}>
              <div className="tm-help-faq-q">{q}</div>
              <ChevronDown size={14} className={`text-gray-300 shrink-0 transition-transform ${activeFaq === q ? 'rotate-180' : ''}`} />
            </button>
          ))
        )}
      </div>
    </div>
  );
}

/* ── Personal Info View ── */

function PersonalInfoView({ onBack }: { onBack: () => void }) {
  return (
    <div>
      <div className="tm-sub-header">
        <button type="button" className="tm-sub-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="tm-sub-title">个人资料</span>
      </div>
      <div className="tm-info-list">
        <div className="tm-info-row">
          <span className="tm-info-label">真实姓名</span>
          <span className="tm-info-value">张明</span>
        </div>
        <div className="tm-info-row">
          <span className="tm-info-label">绑定手机</span>
          <span className="tm-info-value">138****5678</span>
        </div>
        <div className="tm-info-row">
          <span className="tm-info-label">身份证号</span>
          <span className="tm-info-value">3203************12</span>
        </div>
        <div className="tm-info-row">
          <span className="tm-info-label">人才等级</span>
          <span className="tm-info-value">
            <span style={{ color: '#6366f1', fontWeight: 700 }}>E类 · 高层次人才</span>
          </span>
        </div>
        <div className="tm-info-row">
          <span className="tm-info-label">人才编号</span>
          <span className="tm-info-value">T20260001</span>
        </div>
        <div className="tm-info-row">
          <span className="tm-info-label">引进时间</span>
          <span className="tm-info-value">2026-01-15</span>
        </div>
        <div className="tm-info-row" style={{ borderBottom: 'none' }}>
          <span className="tm-info-label">认证状态</span>
          <span className="tm-info-value">
            <span style={{ color: '#059669', display: 'flex', alignItems: 'center', gap: 4 }}>
              <BadgeCheck size={14} />
              已实名认证
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Benefits Tab ── */

function BenefitsTab() {
  const [period, setPeriod] = useState<'year' | 'month'>('year');
  const [sceneSearch, setSceneSearch] = useState('');
  const [sceneCat, setSceneCat] = useState('all');

  const sceneCategories = ['all', '生活购物', '文化教育', '医疗健康', '住房保障', '文体娱乐', '交通出行', '住宿餐饮'];
  const filteredScenes = SCENES.filter((s) => {
    if (sceneCat !== 'all' && s.category !== sceneCat) return false;
    if (sceneSearch && !s.name.includes(sceneSearch)) return false;
    return true;
  });

  return (
    <div className="tm-tab-content">
      {/* Period Toggle */}
      <div className="tm-benefits-period">
        <button
          type="button"
          className={`tm-benefits-period-btn ${period === 'year' ? 'tm-benefits-period-btn--active' : ''}`}
          onClick={() => setPeriod('year')}
        >
          年度
        </button>
        <button
          type="button"
          className={`tm-benefits-period-btn ${period === 'month' ? 'tm-benefits-period-btn--active' : ''}`}
          onClick={() => setPeriod('month')}
        >
          月度
        </button>
      </div>

      {/* Account Detail */}
      <div className="tm-benefit-detail-card">
        <div className="tm-benefit-detail-row">
          <span className="tm-benefit-detail-label">年度总额度</span>
          <span className="tm-benefit-detail-value tm-benefit-detail-value--highlight">¥8,000.00</span>
        </div>
        <div className="tm-progress-bar-wrap">
          <div className="tm-progress-bar">
            <div className="tm-progress-fill" style={{ width: '71%' }} />
          </div>
          <div className="tm-progress-labels">
            <span>已使用 ¥5,650 (71%)</span>
            <span>剩余 ¥2,350</span>
          </div>
        </div>
        <div className="tm-benefit-detail-row">
          <span className="tm-benefit-detail-label">本月已用</span>
          <span className="tm-benefit-detail-value">¥850.00</span>
        </div>
        <div className="tm-benefit-detail-row">
          <span className="tm-benefit-detail-label">有效期至</span>
          <span className="tm-benefit-detail-value">2026-12-31</span>
        </div>
        <div className="tm-benefit-detail-row" style={{ borderBottom: 'none' }}>
          <span className="tm-benefit-detail-label">剩余天数</span>
          <span className="tm-benefit-detail-value" style={{ color: '#d97706' }}>210 天</span>
        </div>
      </div>

      {/* Usage Scene / Merchant List */}
      <section className="tm-section">
        <div className="tm-section-header">
          <h3 className="tm-section-title">
            <Store size={16} className="text-emerald-500" />
            可用商家
          </h3>
          <span className="text-xs text-gray-400">共 {SCENES.length} 家</span>
        </div>
      </section>
      <div className="tm-search-bar" style={{ marginTop: 0 }}>
        <Search size={16} className="text-gray-400 shrink-0" />
        <input placeholder="搜索商家名称" value={sceneSearch} onChange={(e) => setSceneSearch(e.target.value)} />
      </div>
      <div className="tm-category-tabs">
        {sceneCategories.map((c) => (
          <button
            key={c}
            type="button"
            className={`tm-category-tab ${sceneCat === c ? 'tm-category-tab--active' : ''}`}
            onClick={() => setSceneCat(c)}
          >
            {c === 'all' ? '全部' : c}
          </button>
        ))}
      </div>
      <div className="tm-scene-list">
        {filteredScenes.map((s) => (
          <button key={s.id} type="button" className="tm-scene-card">
            <div className="tm-scene-icon" style={{ background: s.type === '国企运营' ? '#eef2ff' : '#f0fdf4' }}>
              {s.category === '生活购物' && <ShoppingBag size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '文化教育' && <BookOpen size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '医疗健康' && <HeartPulse size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '住房保障' && <HomeIcon size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '文体娱乐' && <Star size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '交通出行' && <Car size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
              {s.category === '住宿餐饮' && <UtensilsCrossed size={22} className={s.type === '国企运营' ? 'text-indigo-600' : 'text-emerald-600'} />}
            </div>
            <div className="tm-scene-info">
              <div className="tm-scene-name">{s.name}</div>
              <div className="tm-scene-tags">
                <span className="tm-scene-tag">{s.type}</span>
                {s.tags.map((t) => (
                  <span key={t} className="tm-scene-tag" style={{ background: '#f3f4f6', color: '#6b7280' }}>{t}</span>
                ))}
              </div>
            </div>
            <div className="tm-scene-distance">{s.distance}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Verify Tab ── */

function VerifyQRView({ onBack, onResult }: { onBack: () => void; onResult: () => void }) {
  const [timer, setTimer] = useState(58);

  return (
    <div>
      <div className="tm-sub-header">
        <button type="button" className="tm-sub-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="tm-sub-title">我的核销码</span>
        <div className="tm-sub-right">
          <button type="button" className="tm-sub-back" style={{ fontSize: 12, color: '#6366f1' }}>
            <RefreshCw size={14} />
            刷新
          </button>
        </div>
      </div>
      <div className="tm-qr-wrap">
        <div className="tm-qr-card">
          <div className="tm-qr-box">
            <QrCode size={140} className="text-indigo-600" />
          </div>
          <div className="tm-qr-timer">
            <Clock size={14} />
            二维码有效期：<span className="tm-qr-timer-value">00:{timer.toString().padStart(2, '0')}</span>
          </div>
          <button type="button" className="tm-qr-refresh" onClick={() => setTimer(60)}>
            <RefreshCw size={16} />
            刷新二维码
          </button>
          <div className="tm-qr-hint">
            向商户出示此二维码进行扫描核销<br />
            二维码每分钟自动刷新，保障账户安全
          </div>
        </div>
        <div className="tm-qr-info">
          <div className="tm-qr-info-row">
            <span className="tm-qr-info-label">人才姓名</span>
            <span className="tm-qr-info-value">张明</span>
          </div>
          <div className="tm-qr-info-row">
            <span className="tm-qr-info-label">剩余额度</span>
            <span className="tm-qr-info-value" style={{ color: '#6366f1', fontSize: 18 }}>¥2,350.00</span>
          </div>
          <div className="tm-qr-info-row">
            <span className="tm-qr-info-label">今日已用</span>
            <span className="tm-qr-info-value">¥230.00</span>
          </div>
          <div className="tm-qr-info-row" style={{ borderBottom: 'none' }}>
            <span className="tm-qr-info-label">已认证商户</span>
            <span className="tm-qr-info-value" style={{ color: '#059669', display: 'flex', alignItems: 'center', gap: 4 }}>
              <BadgeCheck size={14} />
              有效
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function VerifyResultView({ onBack }: { onBack: () => void }) {
  return (
    <div>
      <div className="tm-sub-header">
        <button type="button" className="tm-sub-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="tm-sub-title">核销结果</span>
      </div>
      <div className="tm-result-wrap">
        <div className="tm-result-icon-wrap tm-result-icon-wrap--success">
          <CheckCircle size={36} className="text-emerald-500" />
        </div>
        <div className="tm-result-status tm-result-status--success">核销成功</div>
        <div className="tm-result-sub">已在贾汪区惠民超市完成核销扣减</div>
        <div className="tm-result-card">
          <div className="tm-result-row">
            <span className="tm-result-label">商户名称</span>
            <span className="tm-result-value">贾汪区惠民超市</span>
          </div>
          <div className="tm-result-row">
            <span className="tm-result-label">消费金额</span>
            <span className="tm-result-value tm-result-value--highlight">¥150.00</span>
          </div>
          <div className="tm-result-row">
            <span className="tm-result-label">剩余额度</span>
            <span className="tm-result-value">¥2,200.00</span>
          </div>
          <div className="tm-result-row">
            <span className="tm-result-label">核销时间</span>
            <span className="tm-result-value">2026-06-04 15:20:18</span>
          </div>
          <div className="tm-result-row" style={{ borderBottom: 'none' }}>
            <span className="tm-result-label">核销方式</span>
            <span className="tm-result-value">扫码核销</span>
          </div>
        </div>
        <div className="tm-result-actions">
          <button type="button" className="tm-result-btn tm-result-btn--secondary" onClick={onBack}>
            返回首页
          </button>
          <button type="button" className="tm-result-btn tm-result-btn--primary">
            评价商家
          </button>
        </div>
      </div>
    </div>
  );
}

function VerifyHistoryView({ onBack, onShowBatch }: { onBack: () => void; onShowBatch: () => void }) {
  const [filterType, setFilterType] = useState('all');

  return (
    <div>
      <div className="tm-sub-header">
        <button type="button" className="tm-sub-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="tm-sub-title">核销记录</span>
        <div className="tm-sub-right">
          <button type="button" className="tm-sub-back" style={{ fontSize: 12, color: '#6366f1' }} onClick={onShowBatch}>
            批量记录
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
      <div className="tm-filter-bar">
        <button
          type="button"
          className={`tm-filter-chip ${filterType === 'all' ? 'tm-filter-chip--active' : ''}`}
          onClick={() => setFilterType('all')}
        >
          全部
        </button>
        <button
          type="button"
          className={`tm-filter-chip ${filterType === '线下消费' ? 'tm-filter-chip--active' : ''}`}
          onClick={() => setFilterType('线下消费')}
        >
          线下消费
        </button>
        <button
          type="button"
          className={`tm-filter-chip ${filterType === '批量扣减' ? 'tm-filter-chip--active' : ''}`}
          onClick={() => setFilterType('批量扣减')}
        >
          批量扣减
        </button>
        <button
          type="button"
          className={`tm-filter-chip ${filterType === '退款' ? 'tm-filter-chip--active' : ''}`}
          onClick={() => setFilterType('退款')}
        >
          退款
        </button>
        <button type="button" className="tm-filter-chip">
          <CalendarDays size={12} />
          日期
        </button>
      </div>
      <div className="tm-verify-history">
        {RECORDS.filter((r) => filterType === 'all' || r.type === filterType).map((r) => (
          <button key={r.id} type="button" className="tm-verify-history-item">
            <div className={`tm-record-icon tm-record-icon--${r.status}`}>
              {r.status === 'success' && <CheckCircle size={16} />}
              {r.status === 'pending' && <Clock size={16} />}
              {r.status === 'fail' && <AlertCircle size={16} />}
            </div>
            <div className="tm-record-content">
              <div className="tm-record-title">{r.merchant}</div>
              <div className="tm-record-meta">{r.date} · {r.type}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="tm-record-amount">{r.type === '退款' ? '+' : '-'}¥{r.amount}</div>
              <span className={`tm-record-status tm-record-status--${r.status}`}>
                {r.status === 'success' && '已完成'}
                {r.status === 'pending' && '待确认'}
                {r.status === 'fail' && '失败'}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function BatchConfirmView({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const [confirmed, setConfirmed] = useState(false);
  const batch = BATCH_ITEMS[0];

  if (confirmed) {
    return (
      <div>
        <div className="tm-sub-header">
          <button type="button" className="tm-sub-back" onClick={onBack}>
            <ChevronLeft size={18} />
            返回
          </button>
          <span className="tm-sub-title">操作结果</span>
        </div>
        <div className="tm-result-wrap">
          <div className="tm-result-icon-wrap tm-result-icon-wrap--success">
            <CheckCircle size={36} className="text-emerald-500" />
          </div>
          <div className="tm-result-status tm-result-status--success">已确认</div>
          <div className="tm-result-sub">批量扣减已确认，等待商户执行</div>
          <div className="tm-result-card">
            <div className="tm-result-row">
              <span className="tm-result-label">申请单号</span>
              <span className="tm-result-value">PL20260603001</span>
            </div>
            <div className="tm-result-row">
              <span className="tm-result-label">扣减金额</span>
              <span className="tm-result-value tm-result-value--highlight">¥1,200.00</span>
            </div>
            <div className="tm-result-row">
              <span className="tm-result-label">状态</span>
              <span className="tm-result-value" style={{ color: '#d97706' }}>待执行</span>
            </div>
          </div>
          <div className="tm-result-actions" style={{ flexDirection: 'column', gap: 10 }}>
            <button type="button" className="tm-result-btn tm-result-btn--primary" onClick={onDone}>
              完成
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="tm-sub-header">
        <button type="button" className="tm-sub-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="tm-sub-title">批量扣减确认</span>
      </div>
      <div className="tm-batch-confirm">
        <div className="tm-batch-confirm-card">
          <div className="tm-batch-confirm-title">{batch.title}</div>
          <div className="tm-batch-confirm-row">
            <span className="tm-batch-confirm-label">发起商户</span>
            <span className="tm-batch-confirm-value">{batch.merchant}</span>
          </div>
          <div className="tm-batch-confirm-row">
            <span className="tm-batch-confirm-label">扣减金额</span>
            <span className="tm-batch-confirm-value tm-batch-confirm-value--highlight">¥{batch.amount.toLocaleString()}</span>
          </div>
          <div className="tm-batch-confirm-row">
            <span className="tm-batch-confirm-label">扣减项目</span>
            <span className="tm-batch-confirm-value">人才公寓租金 · 6月</span>
          </div>
          <div className="tm-batch-confirm-row">
            <span className="tm-batch-confirm-label">扣减周期</span>
            <span className="tm-batch-confirm-value">2026-06-01 ~ 2026-06-30</span>
          </div>
          <div className="tm-batch-confirm-row">
            <span className="tm-batch-confirm-label">确认截止</span>
            <span className="tm-batch-confirm-value">2026-06-10</span>
          </div>
          <div className="tm-batch-confirm-row" style={{ borderBottom: 'none' }}>
            <span className="tm-batch-confirm-label">当前额度</span>
            <span className="tm-batch-confirm-value" style={{ color: '#6366f1' }}>¥2,350.00</span>
          </div>
        </div>

        <div className="tm-batch-confirm-card">
          <div className="tm-batch-confirm-title">温馨提示</div>
          <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.6 }}>
            · 确认后将从您的年度补贴额度中自动扣减相应金额<br />
            · 若不同意扣减，可选择拒绝，商户将另行协商<br />
            · 确认后如需撤销，请及时联系人才公寓管理中心
          </div>
        </div>

        <div className="tm-batch-confirm-actions">
          <button type="button" className="tm-batch-confirm-btn tm-batch-confirm-btn--reject">
            <X size={16} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
            拒绝
          </button>
          <button type="button" className="tm-batch-confirm-btn tm-batch-confirm-btn--accept" onClick={() => setConfirmed(true)}>
            <CheckCircle size={16} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
            确认同意
          </button>
        </div>
      </div>
    </div>
  );
}

function BatchRecordsView({ onBack }: { onBack: () => void }) {
  return (
    <div>
      <div className="tm-sub-header">
        <button type="button" className="tm-sub-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="tm-sub-title">批量核销记录</span>
      </div>
      <div className="tm-progress-list" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {BATCH_ITEMS.map((item) => (
          <div key={item.id} className="tm-scene-card" style={{ cursor: 'default' }}>
            <div className={`tm-record-icon ${
              item.status === 'approved' ? 'tm-record-icon--success' :
              item.status === 'pending' ? 'tm-record-icon--pending' : 'tm-record-icon--fail'
            }`}>
              {item.status === 'approved' && <CheckCircle size={16} />}
              {item.status === 'pending' && <Clock size={16} />}
              {item.status === 'rejected' && <AlertCircle size={16} />}
            </div>
            <div className="tm-scene-info">
              <div className="tm-scene-name">{item.title}</div>
              <div className="tm-record-meta">{item.date} · {item.merchant}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="tm-record-amount">¥{item.amount.toLocaleString()}</div>
              <span className={`tm-record-status tm-record-status--${item.status === 'approved' ? 'success' : item.status === 'pending' ? 'pending' : 'fail'}`}>
                {item.status === 'approved' && '已通过'}
                {item.status === 'pending' && '待确认'}
                {item.status === 'rejected' && '已驳回'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VerifyTab() {
  const [verifyView, setVerifyView] = useState<VerifyView>('qr');

  switch (verifyView) {
    case 'qr':
      return <VerifyQRView onBack={() => {}} onResult={() => setVerifyView('result')} />;
    case 'result':
      return <VerifyResultView onBack={() => setVerifyView('qr')} />;
    case 'history':
      return <VerifyHistoryView onBack={() => setVerifyView('qr')} onShowBatch={() => setVerifyView('batch-records')} />;
    case 'batch-confirm':
      return <BatchConfirmView onBack={() => setVerifyView('history')} onDone={() => setVerifyView('history')} />;
    case 'batch-records':
      return <BatchRecordsView onBack={() => setVerifyView('history')} />;
    default:
      return <VerifyQRView onBack={() => {}} onResult={() => setVerifyView('result')} />;
  }
}

/* ── Verify Tab with nested navigation ── */

function VerifyTabShell() {
  const [verifyView, setVerifyView] = useState<VerifyView>('qr');

  const renderView = () => {
    switch (verifyView) {
      case 'qr':
        return <VerifyQRView onBack={() => {}} onResult={() => setVerifyView('result')} />;
      case 'result':
        return <VerifyResultView onBack={() => setVerifyView('qr')} />;
      case 'history':
        return <VerifyHistoryView onBack={() => setVerifyView('qr')} onShowBatch={() => setVerifyView('batch-records')} />;
      case 'batch-confirm':
        return <BatchConfirmView onBack={() => setVerifyView('history')} onDone={() => setVerifyView('history')} />;
      case 'batch-records':
        return <BatchRecordsView onBack={() => setVerifyView('history')} />;
      default:
        return null;
    }
  };

  return (
    <div className="tm-tab-content" style={{ animation: 'none' }}>
      {renderView()}
    </div>
  );
}

/* ── Profile Tab ── */

function ProfileTab({ onNavigate }: { onNavigate: (view: HomeView) => void }) {
  return (
    <div className="tm-profile-tab">
      <div className="tm-profile-header-card">
        <div className="tm-profile-avatar">张</div>
        <div className="tm-profile-info">
          <div className="tm-profile-name">张明</div>
          <div className="tm-profile-role">E类 · 高层次人才</div>
          <div className="tm-profile-id">人才编号：T20260001 · 已认证</div>
          <div className="tm-profile-tags">
            <span className="tm-profile-tag">
              <Award size={10} style={{ display: 'inline', marginRight: 3, verticalAlign: 'middle' }} />
              引进人才
            </span>
            <span className="tm-profile-tag">¥8,000</span>
          </div>
        </div>
      </div>

      <div className="tm-profile-menu-group">
        <button type="button" className="tm-profile-menu-item" onClick={() => onNavigate('info')}>
          <div className="tm-profile-menu-left">
            <div className="tm-profile-menu-icon" style={{ background: '#eef2ff' }}>
              <User size={16} className="text-indigo-600" />
            </div>
            <span className="tm-profile-menu-label">个人资料</span>
          </div>
          <div className="tm-profile-menu-right">
            <ChevronRight size={16} className="tm-profile-menu-arrow" />
          </div>
        </button>
        <button type="button" className="tm-profile-menu-item" onClick={() => onNavigate('notifications')}>
          <div className="tm-profile-menu-left">
            <div className="tm-profile-menu-icon" style={{ background: '#d1fae5' }}>
              <Bell size={16} className="text-emerald-600" />
            </div>
            <span className="tm-profile-menu-label">通知中心</span>
          </div>
          <div className="tm-profile-menu-right">
            <span className="tm-profile-menu-tag">{NOTIF_COUNT}</span>
            <ChevronRight size={16} className="tm-profile-menu-arrow" />
          </div>
        </button>
        <button type="button" className="tm-profile-menu-item">
          <div className="tm-profile-menu-left">
            <div className="tm-profile-menu-icon" style={{ background: '#fef3c7' }}>
              <CreditCard size={16} className="text-amber-600" />
            </div>
            <span className="tm-profile-menu-label">账户安全</span>
          </div>
          <div className="tm-profile-menu-right">
            <ChevronRight size={16} className="tm-profile-menu-arrow" />
          </div>
        </button>
      </div>

      <div className="tm-profile-menu-group">
        <button type="button" className="tm-profile-menu-item" onClick={() => onNavigate('help')}>
          <div className="tm-profile-menu-left">
            <div className="tm-profile-menu-icon" style={{ background: '#ede9fe' }}>
              <HelpCircle size={16} className="text-violet-600" />
            </div>
            <span className="tm-profile-menu-label">帮助中心</span>
          </div>
          <div className="tm-profile-menu-right">
            <ChevronRight size={16} className="tm-profile-menu-arrow" />
          </div>
        </button>
        <button type="button" className="tm-profile-menu-item">
          <div className="tm-profile-menu-left">
            <div className="tm-profile-menu-icon" style={{ background: '#e0e7ff' }}>
              <BookOpen size={16} className="text-indigo-600" />
            </div>
            <span className="tm-profile-menu-label">政策说明</span>
          </div>
          <div className="tm-profile-menu-right">
            <ChevronRight size={16} className="tm-profile-menu-arrow" />
          </div>
        </button>
        <button type="button" className="tm-profile-menu-item">
          <div className="tm-profile-menu-left">
            <div className="tm-profile-menu-icon" style={{ background: '#f3f4f6' }}>
              <Settings size={16} className="text-gray-600" />
            </div>
            <span className="tm-profile-menu-label">设置</span>
          </div>
          <div className="tm-profile-menu-right">
            <ChevronRight size={16} className="tm-profile-menu-arrow" />
          </div>
        </button>
      </div>

      <button type="button" className="tm-profile-logout">
        <LogOut size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
        退出登录
      </button>
    </div>
  );
}

/* ── Main Shell ── */

function TalentMobileShell() {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [homeView, setHomeView] = useState<HomeView>('main');

  const tabs: { key: MainTab; label: string; icon: LucideIcon }[] = [
    { key: 'home', label: '首页', icon: Home },
    { key: 'benefits', label: '权益', icon: Wallet },
    { key: 'verify', label: '核销', icon: QrCode },
    { key: 'profile', label: '我的', icon: User },
  ];

  const handleNavigate = (view: HomeView) => {
    setHomeView(view);
  };

  const handleBack = () => {
    setHomeView('main');
  };

  const renderHomeContent = () => {
    switch (homeView) {
      case 'main':
        return <HomeMain onNavigate={handleNavigate} />;
      case 'records':
        return <RecordListView onBack={handleBack} />;
      case 'scenes':
        return <SceneListView onBack={handleBack} />;
      case 'notifications':
        return <NotificationsView onBack={handleBack} />;
      case 'help':
        return <HelpCenterView onBack={handleBack} />;
      case 'info':
        return <PersonalInfoView onBack={handleBack} />;
      default:
        return <HomeMain onNavigate={handleNavigate} />;
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return renderHomeContent();
      case 'benefits':
        return <BenefitsTab />;
      case 'verify':
        return <VerifyTabShell />;
      case 'profile':
        return <ProfileTab onNavigate={handleNavigate} />;
      default:
        return null;
    }
  };

  return (
    <div className="tm-shell">
      {/* Header */}
      <header className="tm-header">
        <div className="tm-header-left">
          <GraduationCap size={18} className="text-indigo-600 shrink-0" />
          <span className="tm-header-title">人才服务</span>
        </div>
        <div className="tm-header-right">
          <button
            type="button"
            className="tm-header-btn"
            onClick={() => {
              setActiveTab('home');
              setHomeView('notifications');
            }}
          >
            <Bell size={18} />
            {NOTIF_COUNT > 0 && <span className="tm-header-badge">{NOTIF_COUNT}</span>}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="tm-main">
        {renderContent()}
      </main>

      {/* Bottom Tab Bar */}
      <nav className="tm-tab-bar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              className={`tm-tab-item ${isActive ? 'tm-tab-item--active' : ''}`}
              onClick={() => {
                setActiveTab(tab.key);
                if (tab.key === 'home') setHomeView('main');
              }}
            >
              <div style={{ position: 'relative' }}>
                <Icon size={20} />
                {tab.key === 'home' && NOTIF_COUNT > 0 && (
                  <span className="tm-tab-badge">{NOTIF_COUNT}</span>
                )}
              </div>
              <span className="tm-tab-label">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default TalentMobileShell;
