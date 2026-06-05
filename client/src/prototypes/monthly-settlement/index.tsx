/**
 * @name 月度结算报表生成
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, Download, RefreshCw, ChevronLeft, ChevronRight,
  X, CheckCircle2, AlertCircle, Clock,
  FileText, Calendar, BarChart3, Send, Printer,
  Eye, FileSpreadsheet, TrendingUp,
} from 'lucide-react';
import './style.css';

type ReportStatus = 'draft' | 'generated' | 'pushed' | 'confirmed';

interface SettlementReport {
  id: string;
  period: string;
  totalMerchants: number;
  totalTalents: number;
  totalAmount: number;
  totalOrders: number;
  matchedOrders: number;
  diffOrders: number;
  status: ReportStatus;
  generatedAt: string;
  pushedAt: string;
  confirmedAt: string;
}

interface MerchantSettlement {
  merchantName: string;
  totalOrders: number;
  totalAmount: number;
  settledAmount: number;
  talentCount: number;
}

const MOCK_REPORTS: SettlementReport[] = [
  { id: 'SR202606', period: '2026年6月', totalMerchants: 18, totalTalents: 22, totalAmount: 425000, totalOrders: 25, matchedOrders: 22, diffOrders: 3, status: 'generated', generatedAt: '2026-07-01', pushedAt: '', confirmedAt: '' },
  { id: 'SR202605', period: '2026年5月', totalMerchants: 16, totalTalents: 20, totalAmount: 398000, totalOrders: 22, matchedOrders: 21, diffOrders: 1, status: 'pushed', generatedAt: '2026-06-01', pushedAt: '2026-06-02', confirmedAt: '' },
  { id: 'SR202604', period: '2026年4月', totalMerchants: 15, totalTalents: 18, totalAmount: 352000, totalOrders: 20, matchedOrders: 18, diffOrders: 2, status: 'confirmed', generatedAt: '2026-05-01', pushedAt: '2026-05-02', confirmedAt: '2026-05-05' },
  { id: 'SR202603', period: '2026年3月', totalMerchants: 14, totalTalents: 16, totalAmount: 318000, totalOrders: 18, matchedOrders: 17, diffOrders: 1, status: 'confirmed', generatedAt: '2026-04-01', pushedAt: '2026-04-02', confirmedAt: '2026-04-06' },
  { id: 'SR202602', period: '2026年2月', totalMerchants: 12, totalTalents: 14, totalAmount: 286000, totalOrders: 16, matchedOrders: 15, diffOrders: 1, status: 'confirmed', generatedAt: '2026-03-01', pushedAt: '2026-03-02', confirmedAt: '2026-03-04' },
  { id: 'SR202601', period: '2026年1月', totalMerchants: 10, totalTalents: 12, totalAmount: 240000, totalOrders: 14, matchedOrders: 14, diffOrders: 0, status: 'confirmed', generatedAt: '2026-02-01', pushedAt: '2026-02-02', confirmedAt: '2026-02-05' },
];

const MOCK_MERCHANT_SETTLEMENTS: MerchantSettlement[] = [
  { merchantName: '徐州明芯半导体科技有限公司', totalOrders: 3, totalAmount: 45000, settledAmount: 45000, talentCount: 3 },
  { merchantName: '徐州贾汪网络科技有限公司', totalOrders: 2, totalAmount: 32000, settledAmount: 32000, talentCount: 2 },
  { merchantName: '贾汪区大吴街道产业园运营公司', totalOrders: 1, totalAmount: 28000, settledAmount: 28000, talentCount: 1 },
  { merchantName: '徐州贾汪生物科技有限公司', totalOrders: 2, totalAmount: 36000, settledAmount: 36000, talentCount: 2 },
  { merchantName: '徐州贾汪职业技术学院', totalOrders: 2, totalAmount: 24000, settledAmount: 24000, talentCount: 2 },
  { merchantName: '徐州贾汪现代农业发展研究院', totalOrders: 1, totalAmount: 15000, settledAmount: 15000, talentCount: 1 },
  { merchantName: '贾汪区人才交流服务中心', totalOrders: 2, totalAmount: 18000, settledAmount: 18000, talentCount: 2 },
  { merchantName: '贾汪区转型发展研究院', totalOrders: 1, totalAmount: 12000, settledAmount: 12000, talentCount: 1 },
];

const STATUS_LABEL: Record<ReportStatus, string> = {
  draft: '草稿',
  generated: '已生成',
  pushed: '已推送',
  confirmed: '已确认',
};

const STATUS_COLORS: Record<ReportStatus, string> = {
  draft: 'bg-gray-100 text-gray-600',
  generated: 'bg-blue-100 text-blue-700',
  pushed: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
};

function formatAmount(n: number): string {
  if (n >= 10000) return `¥${(n / 10000).toFixed(1)}万`;
  return `¥${n.toLocaleString()}`;
}

function StatusBadge({ status }: { status: ReportStatus }) {
  const icons: Record<ReportStatus, typeof FileText> = {
    draft: FileText,
    generated: CheckCircle2,
    pushed: Send,
    confirmed: CheckCircle2,
  };
  const Icon = icons[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[status]}`}>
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
    <div className={`settlement-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function generateDateStr(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function downloadCSV(headers: string[], rows: string[][], filename: string) {
  const bom = '\uFEFF';
  const csv = bom + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function MonthlySettlementShell() {
  const [reports, setReports] = useState<SettlementReport[]>(MOCK_REPORTS);
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [generating, setGenerating] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const pageSize = 6;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      const newReport: SettlementReport = {
        id: `SR${generateDateStr().replace(/-/g, '').slice(0, 6)}`,
        period: `${new Date().getFullYear()}年${new Date().getMonth() + 1}月`,
        totalMerchants: 18,
        totalTalents: 22,
        totalAmount: 425000,
        totalOrders: 25,
        matchedOrders: 22,
        diffOrders: 3,
        status: 'generated',
        generatedAt: generateDateStr(),
        pushedAt: '',
        confirmedAt: '',
      };
      setReports((prev) => [newReport, ...prev]);
      setGenerating(false);
      showToast('结算报表生成成功，可点击"推送"发送给运营主体和商家', 'success');
    }, 1500);
  };

  const handlePush = (id: string) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: 'pushed' as ReportStatus, pushedAt: generateDateStr() } : r
      )
    );
    showToast(`报表 ${id} 已推送至运营主体及关联商家`, 'success');
  };

  const handleExport = (id: string) => {
    const report = reports.find((r) => r.id === id);
    if (!report) return;
    const headers = ['报表编号', '对账周期', '商户数', '人才数', '订单总数', '一致订单', '差异订单', '结算总金额', '状态', '生成时间'];
    const rows = [[
      report.id, report.period, String(report.totalMerchants), String(report.totalTalents),
      String(report.totalOrders), String(report.matchedOrders), String(report.diffOrders),
      String(report.totalAmount), STATUS_LABEL[report.status], report.generatedAt,
    ]];
    downloadCSV(headers, rows, `结算报表_${report.period}_${generateDateStr()}.csv`);
    showToast(`报表 ${id} 导出成功`, 'success');
  };

  const handleDownloadMerchantDetails = (id: string) => {
    const report = reports.find((r) => r.id === id);
    if (!report) return;
    const headers = ['商户名称', '订单数', '申请总额', '结算金额', '人才数'];
    const rows = MOCK_MERCHANT_SETTLEMENTS.map((m) => [
      m.merchantName, String(m.totalOrders), String(m.totalAmount), String(m.settledAmount), String(m.talentCount),
    ]);
    downloadCSV(headers, rows, `商户结算明细_${report.period}_${generateDateStr()}.csv`);
    showToast(`商户明细下载成功`, 'success');
  };

  const handlePreview = (id: string) => {
    setPreviewId(previewId === id ? null : id);
  };

  const filtered = reports;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const stats = useMemo(() => {
    return {
      total: filtered.length,
      generated: filtered.filter((r) => r.status === 'generated').length,
      pushed: filtered.filter((r) => r.status === 'pushed').length,
      confirmed: filtered.filter((r) => r.status === 'confirmed').length,
    };
  }, [filtered]);

  return (
    <div className="settlement-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
              <FileSpreadsheet size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">月度结算报表生成</h1>
              <p className="text-xs text-gray-400">对账结算 / 月度结算报表生成</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Action Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Calendar size={18} className="text-gray-400" />
              <span className="text-sm font-semibold text-gray-800">生成结算报表</span>
              <span className="text-xs text-gray-400">对账无误后自动生成结算报表</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className={`settlement-btn settlement-btn--primary ${generating ? 'opacity-70 cursor-not-allowed' : ''}`}
                onClick={handleGenerate}
                disabled={generating}
              >
                <FileSpreadsheet size={14} className={generating ? 'animate-spin' : ''} />
                {generating ? '生成中...' : '生成本月结算报表'}
              </button>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="settlement-summary-card bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-400">报表总数</p>
              <FileText size={16} className="text-gray-300" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-xs text-gray-400 mt-1">月度结算报表</p>
          </div>
          <div className="settlement-summary-card bg-blue-50 rounded-xl border border-blue-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-blue-600">已生成</p>
              <CheckCircle2 size={16} className="text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-blue-700">{stats.generated}</p>
            <p className="text-xs text-blue-500 mt-1">待推送</p>
          </div>
          <div className="settlement-summary-card bg-amber-50 rounded-xl border border-amber-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-amber-600">已推送</p>
              <Send size={16} className="text-amber-400" />
            </div>
            <p className="text-3xl font-bold text-amber-700">{stats.pushed}</p>
            <p className="text-xs text-amber-500 mt-1">待确认</p>
          </div>
          <div className="settlement-summary-card bg-emerald-50 rounded-xl border border-emerald-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-emerald-600">已确认</p>
              <CheckCircle2 size={16} className="text-emerald-400" />
            </div>
            <p className="text-3xl font-bold text-emerald-700">{stats.confirmed}</p>
            <p className="text-xs text-emerald-500 mt-1">已完成</p>
          </div>
        </section>

        {/* Report List */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileSpreadsheet size={16} className="text-gray-400" />
              <h3 className="text-sm font-bold text-gray-800">结算报表列表</h3>
            </div>
            <button type="button" className="settlement-btn" onClick={() => showToast('数据已刷新', 'success')}>
              <RefreshCw size={14} />
              刷新
            </button>
          </div>

          <div className="space-y-3 p-5">
            {paged.map((report) => (
              <div key={report.id} className="border border-gray-200 rounded-xl p-5 hover:border-violet-200 transition-colors">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      report.status === 'confirmed' ? 'bg-emerald-100' :
                      report.status === 'pushed' ? 'bg-amber-100' :
                      report.status === 'generated' ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      <FileSpreadsheet size={20} className={`${
                        report.status === 'confirmed' ? 'text-emerald-600' :
                        report.status === 'pushed' ? 'text-amber-600' :
                        report.status === 'generated' ? 'text-blue-600' : 'text-gray-400'
                      }`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-base font-bold text-gray-900">{report.period} 结算报表</h4>
                        <StatusBadge status={report.status} />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-1 text-sm text-gray-500">
                        <span>商户：<strong>{report.totalMerchants}</strong> 家</span>
                        <span>人才：<strong>{report.totalTalents}</strong> 人</span>
                        <span>总金额：<strong className="text-gray-800">{formatAmount(report.totalAmount)}</strong></span>
                        <span>订单：<strong>{report.totalOrders}</strong> 笔</span>
                        <span>一致订单：<strong className="text-emerald-600">{report.matchedOrders}</strong></span>
                        <span>差异订单：<strong className={report.diffOrders > 0 ? 'text-red-600' : 'text-gray-500'}>{report.diffOrders}</strong></span>
                        <span>生成时间：{report.generatedAt}</span>
                        {report.status === 'pushed' && <span>推送时间：{report.pushedAt}</span>}
                        {report.status === 'confirmed' && <span>确认时间：{report.confirmedAt}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" className="settlement-btn" onClick={() => handlePreview(report.id)}>
                      <Eye size={14} />
                      {previewId === report.id ? '收起' : '预览'}
                    </button>
                    <button type="button" className="settlement-btn" onClick={() => handleExport(report.id)}>
                      <Download size={14} />
                      导出
                    </button>
                    {report.status === 'generated' && (
                      <button type="button" className="settlement-btn settlement-btn--primary" onClick={() => handlePush(report.id)}>
                        <Send size={14} />
                        推送
                      </button>
                    )}
                  </div>
                </div>

                {/* Preview Detail */}
                {previewId === report.id && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp size={14} className="text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">商户结算明细</span>
                    </div>
                    <div className="settlement-table-wrap rounded-lg border border-gray-200">
                      <table>
                        <thead>
                          <tr>
                            <th>商户名称</th>
                            <th className="text-right">订单数</th>
                            <th className="text-right">申请总额</th>
                            <th className="text-right">结算金额</th>
                            <th className="text-right">人才数</th>
                          </tr>
                        </thead>
                        <tbody>
                          {MOCK_MERCHANT_SETTLEMENTS.slice(0, 5).map((m) => (
                            <tr key={m.merchantName}>
                              <td className="text-sm font-medium">{m.merchantName}</td>
                              <td className="text-sm font-mono text-right">{m.totalOrders}</td>
                              <td className="text-sm font-mono text-right">{formatAmount(m.totalAmount)}</td>
                              <td className="text-sm font-mono text-right font-medium text-emerald-600">{formatAmount(m.settledAmount)}</td>
                              <td className="text-sm font-mono text-right">{m.talentCount}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-gray-400">共 {MOCK_MERCHANT_SETTLEMENTS.length} 家商户</span>
                      <button type="button" className="settlement-btn" onClick={() => handleDownloadMerchantDetails(report.id)}>
                        <Download size={14} />
                        下载商户明细
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 bg-gray-50/50">
            <p className="text-sm text-gray-400">共 {filtered.length} 份报表，第 {safePage}/{totalPages} 页</p>
            <div className="flex items-center gap-1.5">
              <button type="button" className="settlement-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) pageNum = i + 1;
                else if (safePage <= 3) pageNum = i + 1;
                else if (safePage >= totalPages - 2) pageNum = totalPages - 4 + i;
                else pageNum = safePage - 2 + i;
                return (
                  <button key={pageNum} type="button" className={`settlement-pagination-btn ${safePage === pageNum ? 'settlement-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                    {pageNum}
                  </button>
                );
              })}
              <button type="button" className="settlement-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* Info */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-start gap-3">
            <Send size={18} className="text-gray-400 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-1">推送说明</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                对账无误后生成结算报表，可推送至运营主体和相关商家。商家确认后报表状态更新为"已确认"。
                已确认的报表将作为结算依据进行资金拨付。报表支持导出 CSV 和 PDF 格式。
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default MonthlySettlementShell;
