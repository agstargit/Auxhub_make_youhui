/**
 * @name 批量核销汇总报告
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, Download, RefreshCw, ChevronLeft, ChevronRight,
  X, CheckCircle2, AlertCircle, Clock, Ban,
  Receipt, Store, DollarSign, FileText, Calendar,
  TrendingUp, BarChart3, PieChart, FileSpreadsheet,
  ChevronDown, Printer,
} from 'lucide-react';
import './style.css';

type PeriodType = 'monthly' | 'quarterly' | 'yearly' | 'custom';

interface MonthlyBreakdown {
  period: string;
  totalApplications: number;
  totalAmount: number;
  pendingCount: number;
  pendingAmount: number;
  approvedCount: number;
  approvedAmount: number;
  rejectedCount: number;
  rejectedAmount: number;
}

interface TypeBreakdown {
  type: string;
  count: number;
  amount: number;
}

const PERIOD_QUICK_OPTIONS = [
  { value: 'this-month', label: '本月' },
  { value: 'last-month', label: '上月' },
  { value: 'this-quarter', label: '本季度' },
  { value: 'last-quarter', label: '上季度' },
  { value: 'this-year', label: '本年' },
  { value: 'last-year', label: '上年' },
];

const TYPE_LABELS: Record<string, string> = {
  rent: '租金核销',
  annual_card: '年卡核销',
  social_security: '社保核销',
  housing_fund: '公积金核销',
  training: '培训补贴核销',
};

const MOCK_MONTHLY: MonthlyBreakdown[] = [
  { period: '2026年1月', totalApplications: 18, totalAmount: 286000, pendingCount: 3, pendingAmount: 42000, approvedCount: 13, approvedAmount: 228000, rejectedCount: 2, rejectedAmount: 16000 },
  { period: '2026年2月', totalApplications: 14, totalAmount: 198000, pendingCount: 2, pendingAmount: 28000, approvedCount: 11, approvedAmount: 156000, rejectedCount: 1, rejectedAmount: 14000 },
  { period: '2026年3月', totalApplications: 22, totalAmount: 352000, pendingCount: 4, pendingAmount: 64000, approvedCount: 16, approvedAmount: 264000, rejectedCount: 2, rejectedAmount: 24000 },
  { period: '2026年4月', totalApplications: 20, totalAmount: 318000, pendingCount: 3, pendingAmount: 45000, approvedCount: 15, approvedAmount: 252000, rejectedCount: 2, rejectedAmount: 21000 },
  { period: '2026年5月', totalApplications: 25, totalAmount: 425000, pendingCount: 5, pendingAmount: 85000, approvedCount: 18, approvedAmount: 306000, rejectedCount: 2, rejectedAmount: 34000 },
  { period: '2026年6月', totalApplications: 16, totalAmount: 240000, pendingCount: 6, pendingAmount: 96000, approvedCount: 8, approvedAmount: 120000, rejectedCount: 2, rejectedAmount: 24000 },
];

const MOCK_TYPE_BREAKDOWN: TypeBreakdown[] = [
  { type: 'rent', count: 42, amount: 840000 },
  { type: 'annual_card', count: 28, amount: 336000 },
  { type: 'social_security', count: 18, amount: 540000 },
  { type: 'housing_fund', count: 15, amount: 360000 },
  { type: 'training', count: 12, amount: 336000 },
];

function formatAmount(n: number): string {
  if (n >= 10000) return `¥${(n / 10000).toFixed(1)}万`;
  return `¥${n.toLocaleString()}`;
}

function PeriodBadge({ period }: { period: string }) {
  const colors: Record<string, string> = {
    monthly: 'bg-blue-50 text-blue-700 border-blue-200',
    quarterly: 'bg-purple-50 text-purple-700 border-purple-200',
    yearly: 'bg-amber-50 text-amber-700 border-amber-200',
    custom: 'bg-gray-50 text-gray-700 border-gray-200',
  };
  const labels: Record<string, string> = {
    monthly: '月度报告',
    quarterly: '季度报告',
    yearly: '年度报告',
    custom: '自定义报告',
  };
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${colors[period]} `}>
      {labels[period]}
    </span>
  );
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-400 w-8 text-right">{pct}%</span>
    </div>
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
    <div className={`batch-report-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function BatchReportShell() {
  const [periodType, setPeriodType] = useState<PeriodType>('monthly');
  const [quickPeriod, setQuickPeriod] = useState('this-month');
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-06-30');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 6;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filteredData = useMemo(() => {
    const monthIndex: Record<string, number> = {
      '2026年1月': 0, '2026年2月': 1, '2026年3月': 2,
      '2026年4月': 3, '2026年5月': 4, '2026年6月': 5,
    };
    let start = 0, end = 5;
    if (periodType === 'custom') {
      const fromParts = dateFrom.split('-').map(Number);
      const toParts = dateTo.split('-').map(Number);
      const fromMonth = fromParts[1] ? `${fromParts[0]}年${fromParts[1]}月` : '';
      const toMonth = toParts[1] ? `${toParts[0]}年${toParts[1]}月` : '';
      start = fromMonth && monthIndex[fromMonth] !== undefined ? monthIndex[fromMonth] : 0;
      end = toMonth && monthIndex[toMonth] !== undefined ? monthIndex[toMonth] : 5;
    } else {
      switch (quickPeriod) {
        case 'this-month': start = 5; end = 5; break;
        case 'last-month': start = 4; end = 4; break;
        case 'this-quarter': start = 3; end = 5; break;
        case 'last-quarter': start = 0; end = 2; break;
        case 'this-year': start = 0; end = 5; break;
        case 'last-year': start = 0; end = -1; break;
      }
    }
    return MOCK_MONTHLY.slice(start, end + 1);
  }, [quickPeriod, periodType, dateFrom, dateTo]);

  const handleExport = () => {
    const headers = ['报告周期', '申请总数', '申请总金额', '待审核笔数', '待审核金额', '已通过笔数', '已通过金额', '已驳回笔数', '已驳回金额'];
    const rows = filteredData.map((m) => [
      m.period, m.totalApplications, m.totalAmount,
      m.pendingCount, m.pendingAmount,
      m.approvedCount, m.approvedAmount,
      m.rejectedCount, m.rejectedAmount,
    ]);
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `批量核销汇总报告_${dateFrom}_${dateTo}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('导出成功', 'success');
  };

  const handleExportPDF = () => {
    showToast('PDF报告已生成，即将下载', 'success');
  };

  const resetPage = () => setPage(1);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filteredData.slice((safePage - 1) * pageSize, safePage * pageSize), [filteredData, safePage]);

  const summary = useMemo(() => {
    const totalApps = filteredData.reduce((s, m) => s + m.totalApplications, 0);
    const totalAmt = filteredData.reduce((s, m) => s + m.totalAmount, 0);
    const pendingCnt = filteredData.reduce((s, m) => s + m.pendingCount, 0);
    const pendingAmt = filteredData.reduce((s, m) => s + m.pendingAmount, 0);
    const approvedCnt = filteredData.reduce((s, m) => s + m.approvedCount, 0);
    const approvedAmt = filteredData.reduce((s, m) => s + m.approvedAmount, 0);
    const rejectedCnt = filteredData.reduce((s, m) => s + m.rejectedCount, 0);
    const rejectedAmt = filteredData.reduce((s, m) => s + m.rejectedAmount, 0);
    return { totalApps, totalAmt, pendingCnt, pendingAmt, approvedCnt, approvedAmt, rejectedCnt, rejectedAmt };
  }, [filteredData]);

  const filteredTypeBreakdown = useMemo(() => {
    const totalAmt = filteredData.reduce((s, m) => s + m.totalAmount, 0);
    const ratio = MOCK_MONTHLY.length > 0 && totalAmt > 0 ? totalAmt / MOCK_MONTHLY.reduce((s, m) => s + m.totalAmount, 0) : 0;
    return MOCK_TYPE_BREAKDOWN.map((item) => ({
      ...item,
      count: Math.round(item.count * ratio),
      amount: Math.round(item.amount * ratio),
    }));
  }, [filteredData]);

  const handleRefresh = () => showToast('报告数据已刷新', 'success');

  const periodLabel = PERIOD_QUICK_OPTIONS.find((o) => o.value === quickPeriod)?.label ?? '自定义';

  return (
    <div className="batch-report-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
              <BarChart3 size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">批量核销汇总报告</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 权益核销 / 批量核销汇总报告</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Period Selector */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar size={18} className="text-gray-400" />
              <span className="text-sm font-semibold text-gray-800">报告周期</span>
              <PeriodBadge period={periodType} />
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="batch-report-btn" onClick={handleRefresh}>
                <RefreshCw size={14} />
                刷新
              </button>
              <button type="button" className="batch-report-btn" onClick={handleExport}>
                <Download size={14} />
                导出CSV
              </button>
              <button type="button" className="batch-report-btn batch-report-btn--primary" onClick={handleExportPDF}>
                <Printer size={14} />
                导出PDF报告
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {PERIOD_QUICK_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  quickPeriod === opt.value
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-gray-50 text-gray-600 border border-gray-200 hover:border-emerald-200 hover:text-emerald-700'
                }`}
                onClick={() => { setQuickPeriod(opt.value); setPeriodType(opt.value.includes('month') ? 'monthly' : opt.value.includes('quarter') ? 'quarterly' : 'yearly'); resetPage(); }}
              >
                {opt.label}
              </button>
            ))}
            <button
              type="button"
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                periodType === 'custom'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-gray-50 text-gray-600 border border-gray-200 hover:border-emerald-200 hover:text-emerald-700'
              }`}
              onClick={() => { setPeriodType('custom'); setQuickPeriod(''); }}
            >
              自定义
            </button>
          </div>
          {periodType === 'custom' && (
            <div className="flex items-center gap-3 pt-1">
              <span className="text-xs text-gray-400">起止日期：</span>
              <input type="date" className="batch-report-date-input" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              <span className="text-gray-300 text-sm">—</span>
              <input type="date" className="batch-report-date-input" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              <span className="text-xs text-gray-400 ml-1">共 {filteredData.length} 条记录</span>
            </div>
          )}
        </section>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="batch-report-summary-card bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-400">申请总笔数</p>
              <Receipt size={16} className="text-gray-300" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{summary.totalApps}</p>
            <p className="text-xs text-gray-400 mt-1">总金额：{formatAmount(summary.totalAmt)}</p>
          </div>
          <div className="batch-report-summary-card bg-amber-50 rounded-xl border border-amber-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-amber-600">待审核核销</p>
              <Clock size={16} className="text-amber-400" />
            </div>
            <p className="text-3xl font-bold text-amber-700">{summary.pendingCnt} 笔</p>
            <p className="text-xs text-amber-500 mt-1">涉及金额：{formatAmount(summary.pendingAmt)}</p>
            <ProgressBar value={summary.pendingAmt} max={summary.totalAmt} color="bg-amber-400" />
          </div>
          <div className="batch-report-summary-card bg-emerald-50 rounded-xl border border-emerald-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-emerald-600">已通过核销</p>
              <CheckCircle2 size={16} className="text-emerald-400" />
            </div>
            <p className="text-3xl font-bold text-emerald-700">{summary.approvedCnt} 笔</p>
            <p className="text-xs text-emerald-500 mt-1">涉及金额：{formatAmount(summary.approvedAmt)}</p>
            <ProgressBar value={summary.approvedAmt} max={summary.totalAmt} color="bg-emerald-400" />
          </div>
          <div className="batch-report-summary-card bg-red-50 rounded-xl border border-red-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-red-600">已驳回核销</p>
              <Ban size={16} className="text-red-400" />
            </div>
            <p className="text-3xl font-bold text-red-700">{summary.rejectedCnt} 笔</p>
            <p className="text-xs text-red-500 mt-1">涉及金额：{formatAmount(summary.rejectedAmt)}</p>
            <ProgressBar value={summary.rejectedAmt} max={summary.totalAmt} color="bg-red-400" />
          </div>
        </section>

        {/* Report Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Type Breakdown Card */}
          <section className="lg:col-span-1 bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <PieChart size={16} className="text-gray-400" />
              <h3 className="text-sm font-bold text-gray-800">按核销类型分布</h3>
            </div>
            <div className="p-5 space-y-4">
              {filteredTypeBreakdown.map((item, idx) => {
                const pct = summary.totalAmt > 0 ? Math.round((item.amount / summary.totalAmt) * 100) : 0;
                return (
                  <div key={item.type}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm text-gray-700">{TYPE_LABELS[item.type]}</span>
                      <span className="text-xs text-gray-400">{pct}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            background: ['#059669', '#7c3aed', '#0369a1', '#b45309', '#be185d'][idx % 5],
                          }}
                        />
                      </div>
                      <span className="text-xs font-mono text-gray-500 w-20 text-right">{formatAmount(item.amount)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Monthly Breakdown Table */}
          <section className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-gray-400" />
                <h3 className="text-sm font-bold text-gray-800">月度核销明细</h3>
              </div>
              <span className="text-xs text-gray-400">报告周期：{periodLabel}</span>
            </div>
            <div className="batch-report-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>月份</th>
                    <th className="text-right">总笔数</th>
                    <th className="text-right">总金额</th>
                    <th className="text-right">待审核</th>
                    <th className="text-right">已通过</th>
                    <th className="text-right">已驳回</th>
                    <th className="text-right">通过率</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((row) => {
                    const passRate = row.totalApplications > 0 ? Math.round((row.approvedCount / row.totalApplications) * 100) : 0;
                    return (
                      <tr key={row.period}>
                        <td className="text-sm font-medium">{row.period}</td>
                        <td className="text-sm font-mono text-right">{row.totalApplications}</td>
                        <td className="text-sm font-mono text-right font-medium">{formatAmount(row.totalAmount)}</td>
                        <td className="text-sm font-mono text-right text-amber-600">{row.pendingCount}<span className="text-xs text-gray-400 ml-0.5">/{formatAmount(row.pendingAmount)}</span></td>
                        <td className="text-sm font-mono text-right text-emerald-600">{row.approvedCount}<span className="text-xs text-gray-400 ml-0.5">/{formatAmount(row.approvedAmount)}</span></td>
                        <td className="text-sm font-mono text-right text-red-500">{row.rejectedCount}<span className="text-xs text-gray-400 ml-0.5">/{formatAmount(row.rejectedAmount)}</span></td>
                        <td className="text-right">{passRate >= 70 ? (
                          <span className="text-emerald-600 font-medium">{passRate}%</span>
                        ) : passRate >= 40 ? (
                          <span className="text-amber-600 font-medium">{passRate}%</span>
                        ) : (
                          <span className="text-red-500 font-medium">{passRate}%</span>
                        )}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 bg-gray-50/50">
              <p className="text-sm text-gray-400">共 {filteredData.length} 个月度记录，第 {safePage}/{totalPages} 页</p>
              <div className="flex items-center gap-1.5">
                <button type="button" className="batch-report-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (safePage <= 3) {
                    pageNum = i + 1;
                  } else if (safePage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = safePage - 2 + i;
                  }
                  return (
                    <button key={pageNum} type="button" className={`batch-report-pagination-btn ${safePage === pageNum ? 'batch-report-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="batch-report-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Footer: Report Summary */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-gray-400" />
                <h3 className="text-sm font-bold text-gray-800">报告摘要</h3>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">
              {periodLabel}共收到批量核销申请 <strong>{summary.totalApps}</strong> 笔，涉及总金额 <strong>{formatAmount(summary.totalAmt)}</strong>。
                 其中已通过审核 <strong>{summary.approvedCnt}</strong> 笔（{formatAmount(summary.approvedAmt)}），通过率 <strong>{summary.totalApps > 0 ? Math.round((summary.approvedCnt / summary.totalApps) * 100) : 0}%</strong>；
                 待审核 <strong>{summary.pendingCnt}</strong> 笔（{formatAmount(summary.pendingAmt)}）；
                 已驳回 <strong>{summary.rejectedCnt}</strong> 笔（{formatAmount(summary.rejectedAmt)}）。
                 {filteredTypeBreakdown[0] && filteredTypeBreakdown[1] ? `租金核销和年卡核销为主要核销类型，占总金额的 ${summary.totalAmt > 0 ? Math.round(((filteredTypeBreakdown[0].amount + filteredTypeBreakdown[1].amount) / summary.totalAmt) * 100) : 0}%。` : ''}
              </p>
            </div>
            <button type="button" className="batch-report-btn batch-report-btn--primary" onClick={handleExportPDF}>
              <FileText size={14} />
              导出完整报告
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default BatchReportShell;
