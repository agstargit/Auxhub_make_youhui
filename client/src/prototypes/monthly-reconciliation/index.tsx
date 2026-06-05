/**
 * @name 月度对账
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, Download, RefreshCw, ChevronLeft, ChevronRight,
  X, CheckCircle2, AlertCircle, Clock, Ban,
  Calendar, BarChart3, FileText, TrendingUp,
  ArrowUpDown, Filter, Play,
} from 'lucide-react';
import './style.css';

type DataSource = 'writeoff' | 'fund' | 'platform';
type MatchStatus = 'matched' | 'mismatch' | 'missing' | 'duplicate';
type AccountPeriod = string;

interface ReconciliationRecord {
  id: string;
  orderNo: string;
  merchantName: string;
  talentName: string;
  writeoffAmount: number;
  fundAmount: number;
  diffAmount: number;
  source: DataSource;
  status: MatchStatus;
  period: string;
  createdAt: string;
}

const MOCK_RECORDS: ReconciliationRecord[] = [
  { id: 'R202606001', orderNo: 'WO202606001', merchantName: '徐州明芯半导体科技有限公司', talentName: '张明', writeoffAmount: 5000, fundAmount: 5000, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606002', orderNo: 'WO202606002', merchantName: '徐州贾汪网络科技有限公司', talentName: '李芳', writeoffAmount: 3200, fundAmount: 3200, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606003', orderNo: 'WO202606003', merchantName: '贾汪区大吴街道产业园运营公司', talentName: '王强', writeoffAmount: 2800, fundAmount: 3000, diffAmount: -200, source: 'fund', status: 'mismatch', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606004', orderNo: 'WO202606004', merchantName: '徐州贾汪生物科技有限公司', talentName: '赵雪', writeoffAmount: 8000, fundAmount: 8000, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606005', orderNo: 'WO202606005', merchantName: '贾汪区水利规划设计院', talentName: '陈浩', writeoffAmount: 4500, fundAmount: 0, diffAmount: 4500, source: 'writeoff', status: 'missing', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606006', orderNo: 'WO202606006', merchantName: '徐州贾汪职业技术学院', talentName: '孙莉', writeoffAmount: 3600, fundAmount: 3600, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606007', orderNo: 'WO202606007', merchantName: '徐州贾汪现代农业发展研究院', talentName: '周涛', writeoffAmount: 10000, fundAmount: 10000, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606008', orderNo: 'WO202606008', merchantName: '徐州贾汪智能制造有限公司', talentName: '吴迪', writeoffAmount: 0, fundAmount: 2400, diffAmount: -2400, source: 'fund', status: 'missing', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606009', orderNo: 'WO202606009', merchantName: '徐州贾汪新材料重点实验室', talentName: '郑明', writeoffAmount: 6000, fundAmount: 6500, diffAmount: -500, source: 'fund', status: 'mismatch', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606010', orderNo: 'WO202606010', merchantName: '贾汪区转型发展引导基金', talentName: '黄丽', writeoffAmount: 5500, fundAmount: 5500, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606011', orderNo: 'WO202606011', merchantName: '徐州贾汪精密机械制造公司', talentName: '许文', writeoffAmount: 2000, fundAmount: 2000, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606012', orderNo: 'WO202606012', merchantName: '贾汪区人才交流服务中心', talentName: '何静', writeoffAmount: 4000, fundAmount: 4000, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606013', orderNo: 'WO202606013', merchantName: '徐州贾汪芯片设计有限公司', talentName: '马丁', writeoffAmount: 7500, fundAmount: 7000, diffAmount: 500, source: 'writeoff', status: 'mismatch', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606014', orderNo: 'WO202606014', merchantName: '贾汪区环境科学研究所', talentName: '杨柳', writeoffAmount: 4200, fundAmount: 4200, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606015', orderNo: 'WO202606015', merchantName: '徐州贾汪汴塘镇文旅发展有限公司', talentName: '唐磊', writeoffAmount: 0, fundAmount: 3500, diffAmount: -3500, source: 'fund', status: 'missing', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606016', orderNo: 'WO202606016', merchantName: '贾汪区人才服务中心', talentName: '沈冰', writeoffAmount: 3800, fundAmount: 3800, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606017', orderNo: 'WO202606017', merchantName: '贾汪区转型发展研究院', talentName: '林峰', writeoffAmount: 9000, fundAmount: 9500, diffAmount: -500, source: 'fund', status: 'mismatch', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606018', orderNo: 'WO202606018', merchantName: '贾汪区云计算科技有限公司', talentName: '陈思雨', writeoffAmount: 3000, fundAmount: 3000, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-05', createdAt: '2026-06-01' },
  { id: 'R202606019', orderNo: 'WO202606019', merchantName: '贾汪区大泉街道社区服务中心', talentName: '张伟', writeoffAmount: 2500, fundAmount: 2500, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-04', createdAt: '2026-05-01' },
  { id: 'R202606020', orderNo: 'WO202606020', merchantName: '贾汪区紫庄镇农业合作社', talentName: '王芳', writeoffAmount: 1800, fundAmount: 2500, diffAmount: -700, source: 'fund', status: 'mismatch', period: '2026-04', createdAt: '2026-05-01' },
  { id: 'R202606021', orderNo: 'WO202606021', merchantName: '贾汪区青山泉镇机械厂', talentName: '刘强', writeoffAmount: 3200, fundAmount: 3200, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-04', createdAt: '2026-05-01' },
  { id: 'R202606022', orderNo: 'WO202606022', merchantName: '贾汪区汴塘镇食品公司', talentName: '陈静', writeoffAmount: 2800, fundAmount: 2800, diffAmount: 0, source: 'writeoff', status: 'matched', period: '2026-04', createdAt: '2026-05-01' },
  { id: 'R202606023', orderNo: 'WO202606023', merchantName: '贾汪区江庄镇建材公司', talentName: '赵刚', writeoffAmount: 4200, fundAmount: 0, diffAmount: 4200, source: 'writeoff', status: 'missing', period: '2026-04', createdAt: '2026-05-01' },
  { id: 'R202606024', orderNo: 'WO202606024', merchantName: '贾汪区塔山镇文旅公司', talentName: '孙婷', writeoffAmount: 0, fundAmount: 1800, diffAmount: -1800, source: 'fund', status: 'missing', period: '2026-04', createdAt: '2026-05-01' },
];

const PERIOD_OPTIONS = [
  { value: '2026-06', label: '2026年6月' },
  { value: '2026-05', label: '2026年5月' },
  { value: '2026-04', label: '2026年4月' },
  { value: '2026-03', label: '2026年3月' },
  { value: '2026-02', label: '2026年2月' },
  { value: '2026-01', label: '2026年1月' },
];

const STATUS_LABEL: Record<MatchStatus, string> = {
  matched: '一致',
  mismatch: '金额不符',
  missing: '数据缺失',
  duplicate: '重复记录',
};

const SOURCE_LABEL: Record<DataSource, string> = {
  writeoff: '核销系统',
  fund: '资金系统',
  platform: '平台',
};

function formatAmount(n: number): string {
  if (n >= 10000) return `¥${(n / 10000).toFixed(1)}万`;
  return `¥${n.toLocaleString()}`;
}

function StatusBadge({ status }: { status: MatchStatus }) {
  const colors: Record<MatchStatus, string> = {
    matched: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    mismatch: 'bg-red-50 text-red-700 border-red-200',
    missing: 'bg-amber-50 text-amber-700 border-amber-200',
    duplicate: 'bg-purple-50 text-purple-700 border-purple-200',
  };
  const icons: Record<MatchStatus, typeof CheckCircle2> = {
    matched: CheckCircle2,
    mismatch: AlertCircle,
    missing: Ban,
    duplicate: AlertCircle,
  };
  const Icon = icons[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${colors[status]}`}>
      <Icon size={12} />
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
    <div className={`recon-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function MonthlyReconciliationShell() {
  const [period, setPeriod] = useState('2026-05');
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<MatchStatus | ''>('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [running, setRunning] = useState(false);
  const pageSize = 10;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const handleRunReconciliation = () => {
    setRunning(true);
    setTimeout(() => {
      setRunning(false);
      showToast('对账完成，共发现 6 条差异记录', 'success');
    }, 1500);
  };

  const filtered = useMemo(() => {
    return MOCK_RECORDS.filter((r) => {
      if (r.period !== period) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!r.merchantName.toLowerCase().includes(q) && !r.talentName.toLowerCase().includes(q) && !r.orderNo.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [period, statusFilter, searchText]);

  const resetPage = () => setPage(1);

  const stats = useMemo(() => {
    const total = MOCK_RECORDS.filter((r) => r.period === period).length;
    const matched = MOCK_RECORDS.filter((r) => r.period === period && r.status === 'matched').length;
    const mismatched = MOCK_RECORDS.filter((r) => r.period === period && r.status === 'mismatch').length;
    const missing = MOCK_RECORDS.filter((r) => r.period === period && r.status === 'missing').length;
    const writeoffTotal = MOCK_RECORDS.filter((r) => r.period === period).reduce((s, r) => s + r.writeoffAmount, 0);
    const fundTotal = MOCK_RECORDS.filter((r) => r.period === period).reduce((s, r) => s + r.fundAmount, 0);
    return { total, matched, mismatched, missing, writeoffTotal, fundTotal, diffTotal: writeoffTotal - fundTotal };
  }, [period]);

  const handleExport = () => {
    const headers = ['编号', '订单号', '商户名称', '人才姓名', '核销金额', '资金金额', '差额', '差异状态', '对账周期'];
    const rows = filtered.map((r) => [r.id, r.orderNo, r.merchantName, r.talentName, r.writeoffAmount, r.fundAmount, r.diffAmount, STATUS_LABEL[r.status], r.period]);
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `月度对账明细_${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('对账明细导出成功', 'success');
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const handleRefresh = () => showToast('数据已刷新', 'success');

  return (
    <div className="recon-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <ArrowUpDown size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">月度对账</h1>
              <p className="text-xs text-gray-400">对账结算 / 月度对账</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Period + Action Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Calendar size={18} className="text-gray-400" />
              <span className="text-sm font-semibold text-gray-800">对账周期</span>
              <select className="recon-select w-auto text-sm" value={period} onChange={(e) => { setPeriod(e.target.value); resetPage(); }}>
                {PERIOD_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="recon-btn" onClick={handleRefresh}>
                <RefreshCw size={14} />
                刷新
              </button>
              <button type="button" className="recon-btn" onClick={handleExport}>
                <Download size={14} />
                导出对账明细
              </button>
              <button
                type="button"
                className={`recon-btn recon-btn--primary ${running ? 'opacity-70 cursor-not-allowed' : ''}`}
                onClick={handleRunReconciliation}
                disabled={running}
              >
                <Play size={14} className={running ? 'animate-spin' : ''} />
                {running ? '对账中...' : '执行对账'}
              </button>
            </div>
          </div>
        </section>

        {/* Stats Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="recon-summary-card bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-400">总记录数</p>
              <FileText size={16} className="text-gray-300" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-xs text-gray-400 mt-1">核销金额：{formatAmount(stats.writeoffTotal)}</p>
          </div>
          <div className="recon-summary-card bg-emerald-50 rounded-xl border border-emerald-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-emerald-600">一致</p>
              <CheckCircle2 size={16} className="text-emerald-400" />
            </div>
            <p className="text-3xl font-bold text-emerald-700">{stats.matched}</p>
            <p className="text-xs text-emerald-500 mt-1">资金金额：{formatAmount(stats.writeoffTotal - stats.diffTotal)}</p>
          </div>
          <div className="recon-summary-card bg-red-50 rounded-xl border border-red-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-red-600">金额不符</p>
              <AlertCircle size={16} className="text-red-400" />
            </div>
            <p className="text-3xl font-bold text-red-700">{stats.mismatched}</p>
            <p className="text-xs text-red-500 mt-1">差额：{formatAmount(stats.diffTotal)}</p>
          </div>
          <div className="recon-summary-card bg-amber-50 rounded-xl border border-amber-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-amber-600">数据缺失</p>
              <Ban size={16} className="text-amber-400" />
            </div>
            <p className="text-3xl font-bold text-amber-700">{stats.missing}</p>
            <p className="text-xs text-amber-500 mt-1">需人工核查处理</p>
          </div>
        </section>

        {/* Filter + Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input className="recon-filter-input" placeholder="搜索商户/人才/订单号" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
              </div>
              <select className="recon-select w-auto text-sm" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as MatchStatus | ''); resetPage(); }}>
                <option value="">全部状态</option>
                <option value="matched">一致</option>
                <option value="mismatch">金额不符</option>
                <option value="missing">数据缺失</option>
                <option value="duplicate">重复记录</option>
              </select>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Filter size={14} />
              <span>{filtered.length} 条记录</span>
            </div>
          </div>

          <div className="recon-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>订单号</th>
                  <th>商户名称</th>
                  <th>人才</th>
                  <th className="text-right">核销金额</th>
                  <th className="text-right">资金金额</th>
                  <th className="text-right">差额</th>
                  <th>差异状态</th>
                  <th>数据来源</th>
                  <th style={{ width: 80 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无对账记录</p>
                      <p className="text-xs mt-1">点击"执行对账"开始月度对账</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((record) => (
                    <tr key={record.id}>
                      <td className="font-mono text-xs text-gray-500">{record.orderNo}</td>
                      <td className="text-sm max-w-[180px] truncate" title={record.merchantName}>{record.merchantName}</td>
                      <td className="text-sm">{record.talentName}</td>
                      <td className="text-sm font-mono text-right">{formatAmount(record.writeoffAmount)}</td>
                      <td className="text-sm font-mono text-right">{formatAmount(record.fundAmount)}</td>
                      <td className={`text-sm font-mono text-right font-medium ${record.diffAmount === 0 ? 'text-gray-500' : record.diffAmount > 0 ? 'text-red-500' : 'text-blue-500'}`}>
                        {record.diffAmount === 0 ? '—' : record.diffAmount > 0 ? `+${record.diffAmount.toLocaleString()}` : record.diffAmount.toLocaleString()}
                      </td>
                      <td><StatusBadge status={record.status} /></td>
                      <td className="text-xs text-gray-500">{SOURCE_LABEL[record.source]}</td>
                      <td>
                        <button type="button" className="recon-link-btn" onClick={() => showToast(`查看详情：${record.orderNo}`, 'success')}>
                          详情
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {filtered.length > 0 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 bg-gray-50/50">
              <p className="text-sm text-gray-400">共 {filtered.length} 条，第 {safePage}/{totalPages} 页</p>
              <div className="flex items-center gap-1.5">
                <button type="button" className="recon-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) pageNum = i + 1;
                  else if (safePage <= 3) pageNum = i + 1;
                  else if (safePage >= totalPages - 2) pageNum = totalPages - 4 + i;
                  else pageNum = safePage - 2 + i;
                  return (
                    <button key={pageNum} type="button" className={`recon-pagination-btn ${safePage === pageNum ? 'recon-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="recon-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Data Source Comparison Summary */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <BarChart3 size={16} className="text-gray-400" />
                <h3 className="text-sm font-bold text-gray-800">数据比对摘要</h3>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">
                {PERIOD_OPTIONS.find((o) => o.value === period)?.label} 共产生 <strong>{stats.total}</strong> 条核销记录，
                核销系统金额 <strong>{formatAmount(stats.writeoffTotal)}</strong>，
                资金系统金额 <strong>{formatAmount(stats.fundTotal)}</strong>，
                差异总金额 <strong className={stats.diffTotal !== 0 ? 'text-red-600' : ''}>{formatAmount(Math.abs(stats.diffTotal))}</strong>。
                {stats.mismatched + stats.missing > 0
                  ? ` 其中 ${stats.mismatched} 条金额不符、${stats.missing} 条数据缺失，需人工处理。`
                  : ' 所有记录对账一致，无需处理。'}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <TrendingUp size={14} />
              <span>一致率：{stats.total > 0 ? Math.round((stats.matched / stats.total) * 100) : 0}%</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default MonthlyReconciliationShell;
