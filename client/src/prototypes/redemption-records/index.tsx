/**
 * @name 核销记录总览
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, Download, RefreshCw, ChevronLeft, ChevronRight,
  X, CheckCircle2, AlertCircle, Receipt, Calendar, Users,
  Store, DollarSign, FileText, Filter, Clock, Ban,
} from 'lucide-react';
import './style.css';

type RedemptionType = 'offline' | 'batch';
type RedemptionStatus = 'completed' | 'pending' | 'failed';

interface RedemptionRecord {
  id: string;
  orderNo: string;
  type: RedemptionType;
  merchantName: string;
  talentName: string;
  benefitName: string;
  amount: number;
  status: RedemptionStatus;
  redeemedAt: string;
  operator: string;
}

const TYPE_OPTIONS: { value: RedemptionType | ''; label: string }[] = [
  { value: '', label: '全部类型' },
  { value: 'offline', label: '线下核销' },
  { value: 'batch', label: '批量核销' },
];

const STATUS_OPTIONS: { value: RedemptionStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'completed', label: '已完成' },
  { value: 'pending', label: '处理中' },
  { value: 'failed', label: '失败' },
];

const TYPE_LABEL: Record<RedemptionType, string> = {
  offline: '线下核销',
  batch: '批量核销',
};

const STATUS_LABEL: Record<RedemptionStatus, string> = {
  completed: '已完成',
  pending: '处理中',
  failed: '失败',
};

const MOCK_RECORDS: RedemptionRecord[] = [
  { id: 'R20260001', orderNo: 'HX20260601001', type: 'offline', merchantName: '徐州明芯半导体科技有限公司', talentName: '张明', benefitName: '租房补贴', amount: 2000, status: 'completed', redeemedAt: '2026-06-01 09:30', operator: '王芳' },
  { id: 'R20260002', orderNo: 'HX20260601002', type: 'offline', merchantName: '贾汪区大泉街道便民服务中心', talentName: '李芳', benefitName: '交通补贴', amount: 500, status: 'completed', redeemedAt: '2026-06-01 10:15', operator: '李伟' },
  { id: 'R20260003', orderNo: 'HX20260531003', type: 'batch', merchantName: '徐州贾汪生物科技有限公司', talentName: '赵雪', benefitName: '人才公寓补贴', amount: 3500, status: 'pending', redeemedAt: '2026-05-31 14:00', operator: '系统' },
  { id: 'R20260004', orderNo: 'HX20260531004', type: 'offline', merchantName: '贾汪区水利规划设计院', talentName: '陈浩', benefitName: '继续教育补贴', amount: 1500, status: 'completed', redeemedAt: '2026-05-31 11:20', operator: '王芳' },
  { id: 'R20260005', orderNo: 'HX20260530005', type: 'batch', merchantName: '徐州贾汪职业技术学院', talentName: '孙莉', benefitName: '技能培训补贴', amount: 2800, status: 'completed', redeemedAt: '2026-05-30 16:00', operator: '系统' },
  { id: 'R20260006', orderNo: 'HX20260530006', type: 'offline', merchantName: '徐州贾汪现代农业发展研究院', talentName: '周涛', benefitName: '科研启动资金', amount: 50000, status: 'completed', redeemedAt: '2026-05-30 09:00', operator: '李伟' },
  { id: 'R20260007', orderNo: 'HX20260529007', type: 'offline', merchantName: '徐州贾汪智能制造有限公司', talentName: '吴迪', benefitName: '租房补贴', amount: 2000, status: 'failed', redeemedAt: '2026-05-29 15:30', operator: '王芳' },
  { id: 'R20260008', orderNo: 'HX20260528008', type: 'batch', merchantName: '贾汪区转型发展引导基金', talentName: '黄丽', benefitName: '金融服务补贴', amount: 1200, status: 'completed', redeemedAt: '2026-05-28 10:00', operator: '系统' },
  { id: 'R20260009', orderNo: 'HX20260528009', type: 'offline', merchantName: '徐州贾汪精密机械制造公司', talentName: '许文', benefitName: '技能培训补贴', amount: 1800, status: 'completed', redeemedAt: '2026-05-28 08:45', operator: '李伟' },
  { id: 'R20260010', orderNo: 'HX20260527010', type: 'batch', merchantName: '贾汪区人才交流服务中心', talentName: '何静', benefitName: '海外人才补贴', amount: 8000, status: 'pending', redeemedAt: '2026-05-27 11:00', operator: '系统' },
  { id: 'R20260011', orderNo: 'HX20260527011', type: 'offline', merchantName: '徐州贾汪芯片设计有限公司', talentName: '马丁', benefitName: '住房补贴', amount: 10000, status: 'completed', redeemedAt: '2026-05-27 14:20', operator: '王芳' },
  { id: 'R20260012', orderNo: 'HX20260526012', type: 'offline', merchantName: '贾汪区环境科学研究所', talentName: '杨柳', benefitName: '交通补贴', amount: 500, status: 'completed', redeemedAt: '2026-05-26 10:30', operator: '李伟' },
  { id: 'R20260013', orderNo: 'HX20260525013', type: 'batch', merchantName: '徐州贾汪汴塘镇文旅发展有限公司', talentName: '唐磊', benefitName: '创业扶持补贴', amount: 15000, status: 'failed', redeemedAt: '2026-05-25 09:00', operator: '系统' },
  { id: 'R20260014', orderNo: 'HX20260524014', type: 'offline', merchantName: '贾汪区人才服务中心', talentName: '沈冰', benefitName: '租房补贴', amount: 2000, status: 'completed', redeemedAt: '2026-05-24 16:00', operator: '王芳' },
  { id: 'R20260015', orderNo: 'HX20260523015', type: 'offline', merchantName: '贾汪区转型发展研究院', talentName: '林峰', benefitName: '科研启动资金', amount: 80000, status: 'completed', redeemedAt: '2026-05-23 09:30', operator: '李伟' },
  { id: 'R20260016', orderNo: 'HX20260522016', type: 'batch', merchantName: '贾汪区云计算科技有限公司', talentName: '陈思雨', benefitName: '高学历人才补贴', amount: 3000, status: 'pending', redeemedAt: '2026-05-22 14:00', operator: '系统' },
];

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function TypeBadge({ type }: { type: RedemptionType }) {
  return (
    <span className={`redemption-type-badge redemption-type-badge--${type}`}>
      {TYPE_LABEL[type]}
    </span>
  );
}

function StatusBadge({ status }: { status: RedemptionStatus }) {
  return (
    <span className={`redemption-status-badge redemption-status-badge--${status}`}>
      {STATUS_LABEL[status]}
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
    <div className={`redemption-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function RedemptionRecordsShell() {
  const [records, setRecords] = useState<RedemptionRecord[]>(MOCK_RECORDS);
  const [filterType, setFilterType] = useState<RedemptionType | ''>('');
  const [filterStatus, setFilterStatus] = useState<RedemptionStatus | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [searchMerchant, setSearchMerchant] = useState('');
  const [searchTalent, setSearchTalent] = useState('');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 10;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const handleExport = () => {
    const headers = ['编号', '核销单号', '类型', '商户名称', '人才姓名', '权益项目', '金额', '状态', '核销时间', '操作人'];
    const rows = filtered.map((r) => [
      r.id, r.orderNo, TYPE_LABEL[r.type], r.merchantName, r.talentName,
      r.benefitName, r.amount, STATUS_LABEL[r.status], r.redeemedAt, r.operator,
    ]);
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `核销记录_${generateDate(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('导出成功', 'success');
  };

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (filterType && r.type !== filterType) return false;
      if (filterStatus && r.status !== filterStatus) return false;
      if (dateFrom && r.redeemedAt.slice(0, 10) < dateFrom) return false;
      if (dateTo && r.redeemedAt.slice(0, 10) > dateTo) return false;
      if (searchMerchant.trim() && !r.merchantName.toLowerCase().includes(searchMerchant.trim().toLowerCase())) return false;
      if (searchTalent.trim() && !r.talentName.includes(searchTalent.trim())) return false;
      if (amountMin && r.amount < parseFloat(amountMin)) return false;
      if (amountMax && r.amount > parseFloat(amountMax)) return false;
      return true;
    });
  }, [records, filterType, filterStatus, dateFrom, dateTo, searchMerchant, searchTalent, amountMin, amountMax]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const handleRefresh = () => {
    showToast('数据已刷新', 'success');
  };

  const stats = useMemo(() => {
    const total = records.length;
    const totalAmount = records.reduce((s, r) => s + r.amount, 0);
    const completed = records.filter((r) => r.status === 'completed').length;
    const pending = records.filter((r) => r.status === 'pending').length;
    const failed = records.filter((r) => r.status === 'failed').length;
    return { total, totalAmount, completed, pending, failed };
  }, [records]);

  const formatAmount = (n: number) => `¥${n.toLocaleString()}`;

  return (
    <div className="redemption-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
              <Receipt size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">核销记录总览</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 权益核销 / 核销记录总览</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: '核销总笔数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Receipt },
            { label: '核销总金额', value: formatAmount(stats.totalAmount), color: 'text-emerald-600', bg: 'bg-emerald-50', icon: DollarSign },
            { label: '已完成', value: stats.completed, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
            { label: '处理中', value: stats.pending, color: 'text-blue-600', bg: 'bg-blue-50', icon: Clock },
            { label: '失败', value: stats.failed, color: 'text-red-600', bg: 'bg-red-50', icon: AlertCircle },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`redemption-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`redemption-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="redemption-filter-input" placeholder="搜索商户名称" value={searchMerchant} onChange={(e) => { setSearchMerchant(e.target.value); resetPage(); }} />
            </div>
            <div className="relative">
              <Users size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="redemption-filter-input" placeholder="人才姓名" value={searchTalent} onChange={(e) => { setSearchTalent(e.target.value); resetPage(); }} />
            </div>
            <div className="relative">
              <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="date" className="redemption-filter-input redemption-filter-input--date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); resetPage(); }} title="开始日期" />
            </div>
            <span className="text-gray-300 text-sm">—</span>
            <input type="date" className="redemption-filter-input redemption-filter-input--date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); resetPage(); }} title="结束日期" />
            <div className="flex items-center gap-1">
              <input className="redemption-filter-input !w-24" placeholder="¥ 最低" value={amountMin} onChange={(e) => { setAmountMin(e.target.value); resetPage(); }} />
              <span className="text-gray-300 text-sm">—</span>
              <input className="redemption-filter-input !w-24" placeholder="¥ 最高" value={amountMax} onChange={(e) => { setAmountMax(e.target.value); resetPage(); }} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Filter size={15} className="text-gray-400" />
            <select className="redemption-form-select w-auto text-sm" value={filterType} onChange={(e) => { setFilterType(e.target.value as RedemptionType | ''); resetPage(); }}>
              {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select className="redemption-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as RedemptionStatus | ''); resetPage(); }}>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <div className="flex-1" />
            <button type="button" className="redemption-action-btn" onClick={handleRefresh}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="redemption-action-btn" onClick={handleExport}>
              <Download size={14} />
              导出
            </button>
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="redemption-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>核销单号</th>
                  <th>类型</th>
                  <th>商户名称</th>
                  <th>人才姓名</th>
                  <th>权益项目</th>
                  <th className="text-right">金额</th>
                  <th>状态</th>
                  <th>核销时间</th>
                  <th>操作人</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无符合条件的核销记录</p>
                      <p className="text-xs mt-1">试试调整筛选条件</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((record) => (
                    <tr key={record.id}>
                      <td className="font-mono text-xs text-gray-500">{record.orderNo}</td>
                      <td><TypeBadge type={record.type} /></td>
                      <td className="text-sm max-w-[180px] truncate" title={record.merchantName}>{record.merchantName}</td>
                      <td className="text-sm font-medium">{record.talentName}</td>
                      <td className="text-sm text-gray-600">{record.benefitName}</td>
                      <td className="text-sm font-mono text-right">{formatAmount(record.amount)}</td>
                      <td><StatusBadge status={record.status} /></td>
                      <td className="text-sm text-gray-500 font-mono">{record.redeemedAt}</td>
                      <td className="text-sm text-gray-500">{record.operator}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filtered.length > 0 && (
            <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/50">
              <p className="text-sm text-gray-400">共 {filtered.length} 条，第 {safePage}/{totalPages} 页</p>
              <div className="flex items-center gap-1.5">
                <button type="button" className="redemption-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`redemption-pagination-btn ${safePage === pageNum ? 'redemption-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="redemption-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default RedemptionRecordsShell;
