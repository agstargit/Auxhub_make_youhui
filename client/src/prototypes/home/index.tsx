/**
 * @name 首页
 */

import React, { useState } from 'react';
import {
  ChevronDown, AlertCircle, Smartphone,
  Users, BookOpen,
  LayoutDashboard, DollarSign, Store, Menu,
  FileSearch, Wallet, AlertTriangle, Shield, FolderOpen, Building2,
  Gift, Archive, BarChart3, Receipt, FileSpreadsheet, ArrowUpDown,
  Home, TrendingUp, Activity, Award, Key, Lock, FileText,
  Settings, ClipboardList, Tag, GraduationCap, UserCog, Bell, Newspaper,
} from 'lucide-react';
import CouponManageShell from '../coupon-manage/index.tsx';
import MerchantManageShell from '../merchant-manage/index.tsx';
import MerchantReviewShell from '../merchant-review/index.tsx';
import MerchantPublicityShell from '../merchant-publicity/index.tsx';
import TalentBenefitShell from '../talent-benefit/index.tsx';
import TalentPoolShell from '../talent-pool/index.tsx';
import TalentAccountShell from '../talent-account/index.tsx';
import AbnormalAlertShell from '../abnormal-alert/index.tsx';
import MerchantDirectoryShell from '../merchant-directory/index.tsx';
import MerchantSupervisionShell from '../merchant-supervision/index.tsx';
import MerchantEvaluationShell from '../merchant-evaluation/index.tsx';
import RedemptionRecordsShell from '../redemption-records/index.tsx';
import BatchApprovalShell from '../batch-approval/index.tsx';
import BatchReportShell from '../batch-report/index.tsx';
import MonthlyReconciliationShell from '../monthly-reconciliation/index.tsx';
import ReconciliationDiffShell from '../reconciliation-diff/index.tsx';
import MonthlySettlementShell from '../monthly-settlement/index.tsx';
import AnnualSettlementShell from '../annual-settlement/index.tsx';
import { TalentManageShell } from '../talent-manage/index.tsx';
import RolePermissionShell from '../role-permission/index.tsx';
import OperationLogShell from '../operation-log/index.tsx';
import SubsidyTypeShell from '../subsidy-type/index.tsx';
import TalentTypeShell from '../talent-type/index.tsx';
import BackUserShell from '../back-user/index.tsx';
import DepartmentShell from '../department/index.tsx';
import NotificationCenterShell from '../notification-center/index.tsx';
import MediaCenterShell from '../media-center/index.tsx';
import HelpCenterShell from '../help-center/index.tsx';
import './style.css';

type AdminPage = 'home' | 'talent' | 'coupon' | 'merchant' | 'benefit' | 'pool' | 'account' | 'alert' | 'review' | 'publicity' | 'directory' | 'supervision' | 'evaluation' | 'redemption' | 'batch-approval' | 'batch-report' | 'monthly-reconciliation' | 'reconciliation-diff' | 'monthly-settlement' | 'annual-settlement' | 'role-permission' | 'operation-log' | 'subsidy-type' | 'talent-type' | 'back-user' | 'department' | 'notification-center' | 'media-center' | 'help-center';

interface SubMenuItem {
  key: AdminPage;
  label: string;
  icon: typeof Users;
}

const MENU_ITEMS: ({ key: AdminPage; label: string; icon: typeof Users } | { label: string; icon: typeof Users; children: SubMenuItem[] })[] = [
  { key: 'home', label: '首页', icon: Home },
  {
    label: '人才申审',
    icon: FileSearch,
    children: [
      { key: 'account', label: '人才权益账户', icon: Wallet },
      { key: 'alert', label: '异常行为预警与处理', icon: AlertTriangle },
    ],
  },
  {
    label: '人才与权益',
    icon: Users,
    children: [
      { key: 'benefit', label: '人才权益', icon: Gift },
      { key: 'pool', label: '人才库', icon: Archive },
    ],
  },
  {
    label: '商户入驻管理',
    icon: Store,
    children: [
      { key: 'review', label: '商户申报审核', icon: FileSearch },
      { key: 'publicity', label: '商户公示管理', icon: Shield },
      { key: 'directory', label: '商户名录管理', icon: Building2 },
      { key: 'supervision', label: '商户监管与预警', icon: Shield },
      { key: 'evaluation', label: '商户评价', icon: BarChart3 },
    ],
  },
  {
    label: '权益核销',
    icon: Receipt,
    children: [
      { key: 'redemption', label: '核销记录总览', icon: Receipt },
      { key: 'batch-approval', label: '批量核销审核', icon: FileSpreadsheet },
      { key: 'batch-report', label: '批量核销汇总报告', icon: BarChart3 },
    ],
  },
  {
    label: '对账结算',
    icon: BarChart3,
    children: [
      { key: 'monthly-reconciliation', label: '月度对账', icon: ArrowUpDown },
      { key: 'reconciliation-diff', label: '对账差异处理', icon: AlertCircle },
      { key: 'monthly-settlement', label: '月度结算报表生成', icon: FileSpreadsheet },
      { key: 'annual-settlement', label: '年度清算汇总', icon: BarChart3 },
    ],
  },
  {
    label: '移动端管理',
    icon: Smartphone,
    children: [
      { key: 'notification-center', label: '通知中心', icon: Bell },
      { key: 'media-center', label: '媒体中心', icon: Newspaper },
      { key: 'help-center', label: '帮助中心', icon: BookOpen },
    ],
  },
  {
    label: '系统管理',
    icon: Settings,
    children: [
      { key: 'role-permission', label: '角色与权限管理', icon: Key },
      { key: 'operation-log', label: '操作日志审计', icon: ClipboardList },
      { key: 'subsidy-type', label: '补贴类型管理', icon: Tag },
      { key: 'talent-type', label: '人才类型管理', icon: GraduationCap },
      { key: 'back-user', label: '后台用户管理', icon: UserCog },
      { key: 'department', label: '部门管理', icon: Building2 },
    ],
  },
  {
    label: '冗余页面',
    icon: FolderOpen,
    children: [
      { key: 'talent', label: '人才管理', icon: Users },
      { key: 'merchant', label: '商户管理', icon: Store },
      { key: 'coupon', label: '人才优惠券管理', icon: DollarSign },
    ],
  },
];

function HomeDashboard() {
  const stats = [
    { label: '人才总数', value: '1,286', icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50', change: '+12.5%' },
    { label: '入驻商户', value: '328', icon: Store, color: 'text-emerald-600', bg: 'bg-emerald-50', change: '+8.3%' },
    { label: '待审核', value: '47', icon: FileSearch, color: 'text-amber-600', bg: 'bg-amber-50', change: '-3.1%' },
    { label: '本月核销', value: '¥156.8万', icon: Receipt, color: 'text-blue-600', bg: 'bg-blue-50', change: '+23.7%' },
    { label: '对账差异', value: '12', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', change: '-8.2%' },
  ];

  const recentActivity = [
    { time: '10:32', content: '张明（T20260001）人才类型变更为高层次人才', type: 'edit' },
    { time: '10:15', content: '徐州贾汪生物科技有限公司 完成商户入驻审核', type: 'approve' },
    { time: '09:48', content: '新导入 25 条人才数据等待认定', type: 'import' },
    { time: '09:30', content: '月度对账报告（2026年5月）已生成', type: 'report' },
    { time: '09:12', content: '批量核销申请 #B20260503 审核通过', type: 'approve' },
    { time: '08:55', content: '系统自动完成与财政专户数据同步', type: 'sync' },
  ];

  const quickLinks = [
    { label: '新增人才', icon: Users, color: 'bg-indigo-500', link: 'talent' },
    { label: '商户审核', icon: FileSearch, color: 'bg-amber-500', link: 'review' },
    { label: '核销管理', icon: Receipt, color: 'bg-emerald-500', link: 'redemption' },
    { label: '月度对账', icon: ArrowUpDown, color: 'bg-blue-500', link: 'monthly-reconciliation' },
  ];

  return (
    <div className="home-dashboard">
      <div className="home-welcome bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-xl p-6 mb-6">
        <h2 className="text-xl font-bold text-white mb-2">欢迎回来，管理员</h2>
        <p className="text-indigo-200 text-sm">人才补贴系统运行正常 · 上次登录：2026-06-04 09:15</p>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={`home-stat-card rounded-xl p-5 ${stat.bg} border border-gray-100`}>
              <div className="flex items-center justify-between mb-3">
                <Icon size={22} className={stat.color} />
                <span className={`text-xs font-semibold ${stat.change.startsWith('+') ? 'text-emerald-600' : 'text-red-500'}`}>
                  {stat.change}
                </span>
              </div>
              <p className={`home-stat-value ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <section className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Activity size={16} className="text-indigo-500" />
            系统动态
          </h3>
          <div className="space-y-0">
            {recentActivity.map((item, i) => (
              <div key={i} className="home-activity-item flex items-start gap-3 py-3 border-b border-gray-50 last:border-b-0">
                <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700">{item.content}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Award size={16} className="text-amber-500" />
            快捷入口
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.label}
                  type="button"
                  className="home-quick-link flex flex-col items-center gap-2 p-4 rounded-lg border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all"
                >
                  <div className={`w-10 h-10 rounded-lg ${link.color} flex items-center justify-center`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <span className="text-xs font-medium text-gray-600">{link.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">系统状态</h4>
            <div className="space-y-2">
              {[
                { label: '数据库连接', status: '正常', color: 'text-emerald-600' },
                { label: 'API 服务', status: '正常', color: 'text-emerald-600' },
                { label: '缓存服务', status: '正常', color: 'text-emerald-600' },
                { label: '消息队列', status: '正常', color: 'text-emerald-600' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">{item.label}</span>
                  <span className={`flex items-center gap-1.5 ${item.color}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <TrendingUp size={16} className="text-indigo-500" />
            平台概览
          </h3>
          <span className="text-xs text-gray-400">数据更新时间：2026-06-04 11:00</span>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            <div className="home-overview-item">
              <p className="text-sm text-gray-400 mb-1">高层次人才</p>
              <p className="text-2xl font-bold text-gray-900">86</p>
              <p className="text-xs text-emerald-600 mt-1">↑ 较上月 +6</p>
            </div>
            <div className="home-overview-item">
              <p className="text-sm text-gray-400 mb-1">急需紧缺人才</p>
              <p className="text-2xl font-bold text-gray-900">42</p>
              <p className="text-xs text-emerald-600 mt-1">↑ 较上月 +3</p>
            </div>
            <div className="home-overview-item">
              <p className="text-sm text-gray-400 mb-1">已合作商户</p>
              <p className="text-2xl font-bold text-gray-900">285</p>
              <p className="text-xs text-emerald-600 mt-1">↑ 较上月 +12</p>
            </div>
            <div className="home-overview-item">
              <p className="text-sm text-gray-400 mb-1">累计发放补贴</p>
              <p className="text-2xl font-bold text-gray-900">¥2,580万</p>
              <p className="text-xs text-emerald-600 mt-1">↑ 较上月 +156万</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <BookOpen size={16} className="text-indigo-500" />
            操作指引
          </h3>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { step: '1', title: '人才管理', desc: '新增/导入人才信息，管理人才类型与状态，查看人才详细档案', icon: Users },
              { step: '2', title: '商户入驻', desc: '审核商户入驻申请，管理商户名录，监督商户运营行为', icon: Store },
              { step: '3', title: '权益发放与核销', desc: '配置人才权益，管理核销流程，生成对账结算报告', icon: Receipt },
            ].map((guide) => {
              const Icon = guide.icon;
              return (
                <div key={guide.step} className="home-guide-card flex gap-4 p-4 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-indigo-600">{guide.step}</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800 mb-1 flex items-center gap-1.5">
                      <Icon size={14} className="text-indigo-500" />
                      {guide.title}
                    </h4>
                    <p className="text-xs text-gray-500 leading-relaxed">{guide.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

function AdminLayout() {
  const [current, setCurrent] = useState<AdminPage>('home');
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set());

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label); else next.add(label);
      return next;
    });
  };

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${collapsed ? 'admin-sidebar--collapsed' : ''}`}>
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-logo">
            <LayoutDashboard size={20} className="admin-sidebar-logo-icon" />
            {!collapsed && <span className="admin-sidebar-title">人才补贴系统</span>}
          </div>
          <button type="button" className="admin-collapse-btn" onClick={() => setCollapsed((v) => !v)}>
            <Menu size={16} />
          </button>
        </div>
        <nav className="admin-sidebar-nav">
          {MENU_ITEMS.map((item) => {
            if ('children' in item) {
              const Icon = item.icon;
              const isGroupActive = item.children.some((c) => current === c.key);
              const isOpen = openGroups.has(item.label);
              return (
                <div key={item.label}>
                  <button
                    type="button"
                    className={`admin-menu-item ${isGroupActive ? 'admin-menu-item--active' : ''}`}
                    onClick={() => toggleGroup(item.label)}
                  >
                    <Icon size={18} />
                    {!collapsed && <span>{item.label}</span>}
                    {!collapsed && <ChevronDown size={14} className={`ml-auto transition-transform ${isOpen ? '' : '-rotate-90'}`} />}
                  </button>
                  {!collapsed && isOpen && (
                    <div className="admin-submenu">
                      {item.children.map((child) => {
                        const ChildIcon = child.icon;
                        const active = current === child.key;
                        return (
                          <button
                            key={child.key}
                            type="button"
                            className={`admin-submenu-item ${active ? 'admin-submenu-item--active' : ''}`}
                            onClick={() => setCurrent(child.key)}
                          >
                            <ChildIcon size={16} />
                            <span>{child.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }
            const Icon = item.icon;
            const active = current === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`admin-menu-item ${active ? 'admin-menu-item--active' : ''}`}
                onClick={() => setCurrent(item.key)}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>
      <div className="admin-main">
        {current === 'home' ? (
          <main className="max-w-7xl mx-auto px-6 py-6">
            <HomeDashboard />
          </main>
        ) : current === 'account' ? <TalentAccountShell /> : current === 'alert' ? <AbnormalAlertShell /> : current === 'benefit' ? <TalentBenefitShell /> : current === 'pool' ? <TalentPoolShell /> : current === 'redemption' ? <RedemptionRecordsShell /> : current === 'batch-approval' ? <BatchApprovalShell /> : current === 'batch-report' ? <BatchReportShell /> : current === 'monthly-reconciliation' ? <MonthlyReconciliationShell /> : current === 'reconciliation-diff' ? <ReconciliationDiffShell /> : current === 'monthly-settlement' ? <MonthlySettlementShell /> : current === 'annual-settlement' ? <AnnualSettlementShell /> : current === 'talent' ? <TalentManageShell /> : current === 'merchant' ? <MerchantManageShell /> : current === 'review' ? <MerchantReviewShell /> : current === 'publicity' ? <MerchantPublicityShell /> : current === 'directory' ? <MerchantDirectoryShell /> : current === 'supervision' ? <MerchantSupervisionShell /> : current === 'evaluation' ? <MerchantEvaluationShell /> : current === 'role-permission' ? <RolePermissionShell /> : current === 'operation-log' ? <OperationLogShell /> : current === 'subsidy-type' ? <SubsidyTypeShell /> : current === 'talent-type' ? <TalentTypeShell /> : current === 'back-user' ? <BackUserShell /> : current === 'department' ? <DepartmentShell /> : current === 'notification-center' ? <NotificationCenterShell /> : current === 'media-center' ? <MediaCenterShell /> : current === 'help-center' ? <HelpCenterShell /> : <CouponManageShell />}
      </div>
    </div>
  );
}

export default AdminLayout;
