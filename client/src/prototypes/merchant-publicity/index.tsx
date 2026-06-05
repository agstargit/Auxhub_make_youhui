/**
 * @name 商户公示管理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, ChevronLeft, ChevronRight, X, CheckCircle2, AlertCircle,
  RefreshCw, Clock, Store, Calendar, UserCheck,
  Eye, AlertTriangle, Shield,
} from 'lucide-react';
import './style.css';

type PublicityStatus = 'in_progress' | 'extended' | 'admitted';

interface PublicityRecord {
  id: string;
  merchantName: string;
  creditCode: string;
  legalPerson: string;
  phone: string;
  industry: string;
  district: string;
  publicityStart: string;
  publicityEnd: string;
  status: PublicityStatus;
  extendedDays: number;
  remark: string;
  approvedAt: string;
  admittedAt: string;
}

const STATUS_OPTIONS: { value: PublicityStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'in_progress', label: '公示中' },
  { value: 'extended', label: '已延长' },
  { value: 'admitted', label: '已纳入名录' },
];

const STATUS_LABEL: Record<PublicityStatus, string> = {
  in_progress: '公示中',
  extended: '已延长',
  admitted: '已纳入名录',
};

const DISTRICT_OPTIONS = [
  '大泉街道', '老矿街道', '大吴街道', '潘安湖街道',
  '茱萸山街道', '青山泉镇', '紫庄镇', '塔山镇',
  '汴塘镇', '江庄镇',
];

const INDUSTRY_OPTIONS = [
  '餐饮服务', '零售百货', '住宿旅游', '教育培训', '医疗健康',
  '科技服务', '文化娱乐', '交通运输', '金融服务', '房地产',
];

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function daysBetween(endDate: string): number {
  const end = new Date(endDate).getTime();
  const now = new Date().getTime();
  return Math.max(0, Math.ceil((end - now) / (1000 * 60 * 60 * 24)));
}

function createRecord(
  id: string,
  name: string,
  creditCode: string,
  legalPerson: string,
  industry: string,
  district: string,
  startDaysAgo: number,
  status: PublicityStatus,
  extendedDays = 0,
): PublicityRecord {
  const start = generateDate(-startDaysAgo);
  const baseDays = 5;
  const end = generateDate(-startDaysAgo + baseDays + extendedDays);
  const approvedAt = generateDate(-startDaysAgo - 1);
  const admittedAt = status === 'admitted' ? generateDate(-startDaysAgo + baseDays + extendedDays) : '';
  return {
    id,
    merchantName: name,
    creditCode,
    legalPerson,
    phone: `0516-8771${String(Math.floor(Math.random() * 9000) + 1000)}`,
    industry,
    district,
    publicityStart: start,
    publicityEnd: end,
    status,
    extendedDays,
    remark: '',
    approvedAt,
    admittedAt,
  };
}

const INITIAL_RECORDS: PublicityRecord[] = [
  createRecord('PB20260001', '贾汪区鼎盛餐饮管理有限公司', '91320305MA1XXXXX31', '陈立军', '餐饮服务', '大泉街道', 2, 'in_progress'),
  createRecord('PB20260002', '徐州瑞丰商贸有限公司', '91320305MA1XXXXX32', '赵晓峰', '零售百货', '老矿街道', 5, 'admitted'),
  createRecord('PB20260003', '贾汪绿水环保科技有限公司', '91320305MA1XXXXX33', '林志远', '科技服务', '青山泉镇', 1, 'in_progress'),
  createRecord('PB20260004', '徐州康健医疗诊所有限公司', '91320305MA1XXXXX34', '孙玉珍', '医疗健康', '大吴街道', 3, 'in_progress'),
  createRecord('PB20260005', '贾汪潘安湖生态民宿管理有限公司', '91320305MA1XXXXX36', '吴晓东', '住宿旅游', '潘安湖街道', 0, 'in_progress'),
  createRecord('PB20260006', '徐州雅居装饰工程有限公司', '91320305MA1XXXXX39', '黄志强', '房地产', '茱萸山街道', 6, 'admitted'),
  createRecord('PB20260007', '贾汪塔山惠农超市', '91320305MA1XXXXX42', '高德福', '零售百货', '塔山镇', 4, 'in_progress'),
  createRecord('PB20260008', '徐州锦程国际旅行社贾汪分社', '91320305MA1XXXXX43', '胡丽萍', '文化娱乐', '老矿街道', 0, 'in_progress'),
  createRecord('PB20260009', '贾汪区江庄养老服务中心', '91320305MA1XXXXX40', '徐桂芳', '医疗健康', '江庄镇', 2, 'extended', 3),
  createRecord('PB20260010', '徐州创源信息技术有限公司', '91320305MA1XXXXX41', '范志远', '科技服务', '大泉街道', 4, 'in_progress'),
  createRecord('PB20260011', '贾汪区汴塘镇电商服务中心', '91320305MA1XXXXX44', '董文明', '科技服务', '汴塘镇', 3, 'extended', 5),
  createRecord('PB20260012', '华润万家徐州贾汪店', '91320305MA1XXXXX01', '陈建国', '零售百货', '大泉街道', 7, 'admitted'),
  createRecord('PB20260013', '徐州贾汪新东方职业技能培训学校', '91320305MA1XXXXX09', '俞敏', '教育培训', '老矿街道', 1, 'in_progress'),
  createRecord('PB20260014', '永辉超市徐州贾汪店', '91320305MA1XXXXX07', '林永辉', '零售百货', '大泉街道', 5, 'admitted'),
  createRecord('PB20260015', '徐州贾汪潘安湖旅游发展有限公司', '91320305MA1XXXXX03', '刘洋', '住宿旅游', '潘安湖街道', 2, 'extended', 7),
];

function StatusBadge({ status }: { status: PublicityStatus }) {
  return (
    <span className={`publicity-status-badge publicity-status-badge--${status}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function DaysBadge({ days }: { days: number }) {
  let colorClass = 'publicity-days-green';
  if (days <= 1) colorClass = 'publicity-days-red';
  else if (days <= 2) colorClass = 'publicity-days-amber';
  return (
    <span className={`publicity-days-badge ${colorClass}`}>
      {days === 0 ? '已到期' : `${days}天`}
    </span>
  );
}

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div className={`publicity-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function ExtendModal({
  record,
  onConfirm,
  onClose,
}: {
  record: PublicityRecord;
  onConfirm: (id: string, days: number) => void;
  onClose: () => void;
}) {
  const [days, setDays] = useState(5);

  return (
    <div className="publicity-modal-overlay" onClick={onClose}>
      <div className="publicity-modal-content bg-white rounded-xl shadow-2xl w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">延长公示期</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded-lg border border-indigo-100">
            <Store size={20} className="text-indigo-500 shrink-0" />
            <div>
              <p className="text-sm font-medium text-gray-800">{record.merchantName}</p>
              <p className="text-xs text-gray-400">当前公示至：{record.publicityEnd}</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">延长天数</label>
            <div className="flex items-center gap-2">
              {[3, 5, 7, 10].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`publicity-day-option ${days === n ? 'publicity-day-option--active' : ''}`}
                  onClick={() => setDays(n)}
                >
                  {n}天
                </button>
              ))}
              <div className="flex items-center gap-1 ml-2">
                <span className="text-sm text-gray-400">自定义</span>
                <input
                  className="publicity-form-input w-16 text-center"
                  type="number"
                  min={1}
                  max={30}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Math.min(30, parseInt(e.target.value) || 1)))}
                />
                <span className="text-sm text-gray-400">天</span>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500">
              延长后公示结束时间：<span className="font-medium text-gray-800">
                {(() => {
                  const d = new Date(record.publicityEnd);
                  d.setDate(d.getDate() + days);
                  return d.toISOString().slice(0, 10);
                })()}
              </span>
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="publicity-action-btn" onClick={onClose}>取消</button>
          <button type="button" className="publicity-action-btn publicity-action-btn--primary" onClick={() => onConfirm(record.id, days)}>
            <Calendar size={14} />
            确认延长
          </button>
        </div>
      </div>
    </div>
  );
}

function AdmitModal({
  record,
  onConfirm,
  onClose,
}: {
  record: PublicityRecord;
  onConfirm: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="publicity-modal-overlay" onClick={onClose}>
      <div className="publicity-modal-content bg-white rounded-xl shadow-2xl w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">纳入商户名录</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
            <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
            <div>
              <p className="text-sm font-medium text-gray-800">{record.merchantName}</p>
              <p className="text-xs text-gray-400">公示期：{record.publicityStart} ~ {record.publicityEnd}</p>
            </div>
          </div>
          <div className="bg-amber-50 rounded-lg p-3 border border-amber-100">
            <div className="flex items-start gap-2">
              <AlertTriangle size={14} className="text-amber-500 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-700">
                确认将该商户纳入正式名录。纳入后商户将在「商户管理」中激活，享受人才补贴政策相关权益。
              </p>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="publicity-action-btn" onClick={onClose}>取消</button>
          <button type="button" className="publicity-action-btn publicity-action-btn--primary" onClick={() => onConfirm(record.id)}>
            <UserCheck size={14} />
            确认纳入
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailModal({
  record,
  onClose,
}: {
  record: PublicityRecord;
  onClose: () => void;
}) {
  const days = daysBetween(record.publicityEnd);

  return (
    <div className="publicity-modal-overlay" onClick={onClose}>
      <div className="publicity-modal-content bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Store size={16} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{record.merchantName}</h2>
              <p className="text-xs text-gray-400">编号：{record.id}</p>
            </div>
          </div>
          <StatusBadge status={record.status} />
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-400">统一社会信用代码</span><p className="font-mono text-xs text-gray-800 mt-1">{record.creditCode}</p></div>
            <div><span className="text-gray-400">法定代表人</span><p className="font-medium text-gray-800 mt-1">{record.legalPerson}</p></div>
            <div><span className="text-gray-400">联系电话</span><p className="font-mono text-xs text-gray-800 mt-1">{record.phone}</p></div>
            <div><span className="text-gray-400">行业类别</span><p className="font-medium text-gray-800 mt-1">{record.industry}</p></div>
            <div><span className="text-gray-400">所在地</span><p className="font-medium text-gray-800 mt-1">{record.district}</p></div>
            <div><span className="text-gray-400">审核通过时间</span><p className="text-gray-800 mt-1">{record.approvedAt}</p></div>
          </div>
          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">公示信息</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-400">公示开始</span><p className="font-medium text-gray-800 mt-1">{record.publicityStart}</p></div>
              <div><span className="text-gray-400">公示结束</span><p className="font-medium text-gray-800 mt-1">{record.publicityEnd}</p></div>
              <div><span className="text-gray-400">剩余天数</span><p className="mt-1"><DaysBadge days={days} /></p></div>
              {record.extendedDays > 0 && (
                <div><span className="text-gray-400">已延长天数</span><p className="font-medium text-amber-600 mt-1">+{record.extendedDays}天</p></div>
              )}
              {record.status === 'admitted' && (
                <div><span className="text-gray-400">纳入名录时间</span><p className="font-medium text-emerald-600 mt-1">{record.admittedAt}</p></div>
              )}
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="publicity-action-btn" onClick={onClose}>关闭</button>
        </div>
      </div>
    </div>
  );
}

function MerchantPublicityShell() {
  const [records, setRecords] = useState<PublicityRecord[]>(INITIAL_RECORDS);
  const [filterStatus, setFilterStatus] = useState<PublicityStatus | ''>('');
  const [filterIndustry, setFilterIndustry] = useState<string>('');
  const [filterDistrict, setFilterDistrict] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [extendTarget, setExtendTarget] = useState<PublicityRecord | null>(null);
  const [admitTarget, setAdmitTarget] = useState<PublicityRecord | null>(null);
  const [detailTarget, setDetailTarget] = useState<PublicityRecord | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (filterStatus && r.status !== filterStatus) return false;
      if (filterIndustry && r.industry !== filterIndustry) return false;
      if (filterDistrict && r.district !== filterDistrict) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!r.merchantName.toLowerCase().includes(q) && !r.creditCode.includes(q) && !r.legalPerson.toLowerCase().includes(q) && !r.id.includes(q)) return false;
      }
      return true;
    });
  }, [records, filterStatus, filterIndustry, filterDistrict, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const handleRefresh = () => {
    showToast('数据已刷新', 'success');
  };

  const handleExtend = (id: string, days: number) => {
    setRecords((prev) => prev.map((r) => {
      if (r.id !== id) return r;
      const end = new Date(r.publicityEnd);
      end.setDate(end.getDate() + days);
      return {
        ...r,
        publicityEnd: end.toISOString().slice(0, 10),
        status: 'extended' as PublicityStatus,
        extendedDays: r.extendedDays + days,
      };
    }));
    setExtendTarget(null);
    showToast(`公示期已延长 ${days} 天`, 'success');
  };

  const handleAdmit = (id: string) => {
    setRecords((prev) => prev.map((r) => {
      if (r.id !== id) return r;
      return {
        ...r,
        status: 'admitted' as PublicityStatus,
        admittedAt: generateDate(0),
      };
    }));
    setAdmitTarget(null);
    showToast('已纳入商户名录', 'success');
  };

  const stats = useMemo(() => {
    const total = records.length;
    const inProgress = records.filter((r) => r.status === 'in_progress').length;
    const extended = records.filter((r) => r.status === 'extended').length;
    const admitted = records.filter((r) => r.status === 'admitted').length;
    const dueSoon = records.filter((r) => r.status === 'in_progress' && daysBetween(r.publicityEnd) <= 1).length;
    return { total, inProgress, extended, admitted, dueSoon };
  }, [records]);

  return (
    <div className="publicity-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {extendTarget && (
        <ExtendModal record={extendTarget} onConfirm={handleExtend} onClose={() => setExtendTarget(null)} />
      )}

      {admitTarget && (
        <AdmitModal record={admitTarget} onConfirm={handleAdmit} onClose={() => setAdmitTarget(null)} />
      )}

      {detailTarget && (
        <DetailModal record={detailTarget} onClose={() => setDetailTarget(null)} />
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center">
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">商户公示管理</h1>
              <p className="text-xs text-gray-400">商户入驻管理 / 商户公示管理</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            自动公示 · 5 天后纳入名录
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: '公示总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Shield },
            { label: '公示中', value: stats.inProgress, color: 'text-blue-600', bg: 'bg-blue-50', icon: Clock },
            { label: '即将到期', value: stats.dueSoon, color: 'text-amber-600', bg: 'bg-amber-50', icon: AlertTriangle },
            { label: '已延长', value: stats.extended, color: 'text-indigo-600', bg: 'bg-indigo-50', icon: Calendar },
            { label: '已纳入名录', value: stats.admitted, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: UserCheck },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`publicity-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`publicity-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="publicity-filter-input" placeholder="搜索商户名称 / 信用代码 / 法人" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <select className="publicity-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as PublicityStatus | ''); resetPage(); }}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="publicity-form-select w-auto text-sm" value={filterIndustry} onChange={(e) => { setFilterIndustry(e.target.value); resetPage(); }}>
                <option value="">全部行业</option>
                {INDUSTRY_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select className="publicity-form-select w-auto text-sm" value={filterDistrict} onChange={(e) => { setFilterDistrict(e.target.value); resetPage(); }}>
                <option value="">全部区域</option>
                {DISTRICT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="publicity-action-btn" onClick={handleRefresh}>
              <RefreshCw size={14} />
              刷新
            </button>
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="publicity-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>编号</th>
                  <th>商户名称</th>
                  <th>统一社会信用代码</th>
                  <th>法定代表人</th>
                  <th>行业类别</th>
                  <th>公示开始</th>
                  <th>公示结束</th>
                  <th>剩余</th>
                  <th>状态</th>
                  <th style={{ width: 180 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无公示记录</p>
                      <p className="text-xs mt-1">试试调整筛选条件</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((rec) => {
                    const days = daysBetween(rec.publicityEnd);
                    return (
                      <tr key={rec.id}>
                        <td className="font-mono text-xs text-gray-500">{rec.id}</td>
                        <td className="font-medium text-sm max-w-[160px] truncate" title={rec.merchantName}>{rec.merchantName}</td>
                        <td className="font-mono text-xs text-gray-500">{rec.creditCode}</td>
                        <td className="text-sm">{rec.legalPerson}</td>
                        <td className="text-sm text-gray-500">
                          <span className="publicity-industry-badge">{rec.industry}</span>
                        </td>
                        <td className="text-xs text-gray-500 whitespace-nowrap">{rec.publicityStart}</td>
                        <td className="text-xs text-gray-500 whitespace-nowrap">{rec.publicityEnd}</td>
                        <td><DaysBadge days={days} /></td>
                        <td><StatusBadge status={rec.status} /></td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button type="button" className="publicity-action-btn" title="查看详情" onClick={() => setDetailTarget(rec)}>
                              <Eye size={13} />
                            </button>
                            {rec.status === 'in_progress' && (
                              <>
                                <button type="button" className="publicity-action-btn publicity-action-btn--outline" title="延长公示" onClick={() => setExtendTarget(rec)}>
                                  <Calendar size={13} />
                                  延长
                                </button>
                                <button type="button" className="publicity-action-btn publicity-action-btn--primary" title="纳入名录" onClick={() => setAdmitTarget(rec)}>
                                  <UserCheck size={13} />
                                  纳入
                                </button>
                              </>
                            )}
                            {rec.status === 'extended' && (
                              <button type="button" className="publicity-action-btn publicity-action-btn--primary" title="纳入名录" onClick={() => setAdmitTarget(rec)}>
                                <UserCheck size={13} />
                                纳入
                              </button>
                            )}
                            {rec.status === 'admitted' && (
                              <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                                <CheckCircle2 size={13} />
                                已纳入
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filtered.length > 0 && (
            <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/50">
              <p className="text-sm text-gray-400">共 {filtered.length} 条，第 {safePage}/{totalPages} 页</p>
              <div className="flex items-center gap-1.5">
                <button type="button" className="publicity-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 7) {
                    pageNum = i + 1;
                  } else if (safePage <= 4) {
                    pageNum = i + 1;
                  } else if (safePage >= totalPages - 3) {
                    pageNum = totalPages - 6 + i;
                  } else {
                    pageNum = safePage - 3 + i;
                  }
                  return (
                    <button key={pageNum} type="button" className={`publicity-pagination-btn ${safePage === pageNum ? 'publicity-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="publicity-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default MerchantPublicityShell;
