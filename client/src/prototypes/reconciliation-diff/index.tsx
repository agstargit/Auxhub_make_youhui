/**
 * @name 对账差异处理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, Download, RefreshCw, ChevronLeft, ChevronRight,
  X, CheckCircle2, AlertCircle, Clock, Ban,
  FileText, Save, RotateCcw, History, UserCheck,
} from 'lucide-react';
import './style.css';

type DiffStatus = 'pending' | 'processing' | 'resolved';
type DiffType = 'amount_mismatch' | 'data_missing' | 'duplicate_record' | 'data_error';

interface DiffRecord {
  id: string;
  orderNo: string;
  merchantName: string;
  talentName: string;
  diffType: DiffType;
  description: string;
  writeoffAmount: number;
  fundAmount: number;
  diffAmount: number;
  status: DiffStatus;
  responsiblePerson: string;
  createdAt: string;
  resolvedAt: string;
  resolution: string;
}

const MOCK_DIFFS: DiffRecord[] = [
  { id: 'D202606001', orderNo: 'WO202606003', merchantName: '贾汪区大吴街道产业园运营公司', talentName: '王强', diffType: 'amount_mismatch', description: '核销金额2800元，资金系统支付3000元，差额200元', writeoffAmount: 2800, fundAmount: 3000, diffAmount: -200, status: 'pending', responsiblePerson: '张三', createdAt: '2026-06-01', resolvedAt: '', resolution: '' },
  { id: 'D202606002', orderNo: 'WO202606005', merchantName: '贾汪区水利规划设计院', talentName: '陈浩', diffType: 'data_missing', description: '核销系统有记录4500元，资金系统无支付记录', writeoffAmount: 4500, fundAmount: 0, diffAmount: 4500, status: 'processing', responsiblePerson: '李四', createdAt: '2026-06-01', resolvedAt: '', resolution: '正在核实银行流水' },
  { id: 'D202606003', orderNo: 'WO202606008', merchantName: '徐州贾汪智能制造有限公司', talentName: '吴迪', diffType: 'data_missing', description: '资金系统有记录2400元，核销系统无申请记录', writeoffAmount: 0, fundAmount: 2400, diffAmount: -2400, status: 'pending', responsiblePerson: '张三', createdAt: '2026-06-01', resolvedAt: '', resolution: '' },
  { id: 'D202606004', orderNo: 'WO202606009', merchantName: '徐州贾汪新材料重点实验室', talentName: '郑明', diffType: 'amount_mismatch', description: '核销金额6000元，资金系统支付6500元，差额500元', writeoffAmount: 6000, fundAmount: 6500, diffAmount: -500, status: 'resolved', responsiblePerson: '王五', createdAt: '2026-06-01', resolvedAt: '2026-06-03', resolution: '资金系统操作失误，已冲正处理' },
  { id: 'D202606005', orderNo: 'WO202606013', merchantName: '徐州贾汪芯片设计有限公司', talentName: '马丁', diffType: 'amount_mismatch', description: '核销金额7500元，资金系统支付7000元，差额500元', writeoffAmount: 7500, fundAmount: 7000, diffAmount: 500, status: 'pending', responsiblePerson: '张三', createdAt: '2026-06-01', resolvedAt: '', resolution: '' },
  { id: 'D202606006', orderNo: 'WO202606015', merchantName: '徐州贾汪汴塘镇文旅发展有限公司', talentName: '唐磊', diffType: 'data_missing', description: '资金系统有记录3500元，核销系统无申请记录', writeoffAmount: 0, fundAmount: 3500, diffAmount: -3500, status: 'processing', responsiblePerson: '赵六', createdAt: '2026-06-01', resolvedAt: '', resolution: '联系商户确认是否为线下申请' },
  { id: 'D202606007', orderNo: 'WO202606017', merchantName: '贾汪区转型发展研究院', talentName: '林峰', diffType: 'amount_mismatch', description: '核销金额9000元，资金系统支付9500元，差额500元', writeoffAmount: 9000, fundAmount: 9500, diffAmount: -500, status: 'pending', responsiblePerson: '李四', createdAt: '2026-06-01', resolvedAt: '', resolution: '' },
  { id: 'D202606008', orderNo: 'WO202606020', merchantName: '贾汪区紫庄镇农业合作社', talentName: '王芳', diffType: 'amount_mismatch', description: '核销金额1800元，资金系统支付2500元，差额700元', writeoffAmount: 1800, fundAmount: 2500, diffAmount: -700, status: 'resolved', responsiblePerson: '王五', createdAt: '2026-05-01', resolvedAt: '2026-05-05', resolution: '商户申请金额调整，已补录核销单' },
  { id: 'D202606009', orderNo: 'WO202606023', merchantName: '贾汪区江庄镇建材公司', talentName: '赵刚', diffType: 'data_missing', description: '核销系统有记录4200元，资金系统无支付记录', writeoffAmount: 4200, fundAmount: 0, diffAmount: 4200, status: 'processing', responsiblePerson: '赵六', createdAt: '2026-05-01', resolvedAt: '', resolution: '资金系统审批流程中' },
  { id: 'D202606010', orderNo: 'WO202606024', merchantName: '贾汪区塔山镇文旅公司', talentName: '孙婷', diffType: 'data_missing', description: '资金系统有记录1800元，核销系统无申请记录', writeoffAmount: 0, fundAmount: 1800, diffAmount: -1800, status: 'pending', responsiblePerson: '张三', createdAt: '2026-05-01', resolvedAt: '', resolution: '' },
];

const DIFF_TYPE_LABEL: Record<DiffType, string> = {
  amount_mismatch: '金额不符',
  data_missing: '数据缺失',
  duplicate_record: '重复记录',
  data_error: '数据错误',
};

const DIFF_TYPE_COLORS: Record<DiffType, string> = {
  amount_mismatch: 'bg-red-50 text-red-700 border-red-200',
  data_missing: 'bg-amber-50 text-amber-700 border-amber-200',
  duplicate_record: 'bg-purple-50 text-purple-700 border-purple-200',
  data_error: 'bg-rose-50 text-rose-700 border-rose-200',
};

const STATUS_LABEL: Record<DiffStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  resolved: '已解决',
};

const STATUS_COLORS: Record<DiffStatus, string> = {
  pending: 'bg-gray-100 text-gray-600',
  processing: 'bg-blue-100 text-blue-700',
  resolved: 'bg-emerald-100 text-emerald-700',
};

function formatAmount(n: number): string {
  if (n >= 10000) return `¥${(n / 10000).toFixed(1)}万`;
  return `¥${n.toLocaleString()}`;
}

function DiffTypeBadge({ type }: { type: DiffType }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${DIFF_TYPE_COLORS[type]}`}>
      {DIFF_TYPE_LABEL[type]}
    </span>
  );
}

function StatusBadge({ status }: { status: DiffStatus }) {
  const icons: Record<DiffStatus, typeof Clock> = {
    pending: Clock,
    processing: RotateCcw,
    resolved: CheckCircle2,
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
    <div className={`diff-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function DiffEditModal({
  record,
  onSave,
  onClose,
}: {
  record: DiffRecord;
  onSave: (id: string, resolution: string, newStatus: DiffStatus) => void;
  onClose: () => void;
}) {
  const [resolution, setResolution] = useState(record.resolution);
  const [newStatus, setNewStatus] = useState<DiffStatus>(record.status);

  return (
    <div className="diff-modal-overlay" onClick={onClose}>
      <div className="diff-modal-content bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">差异处理 - {record.orderNo}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-400">商户：</span>
              <span className="font-medium text-gray-800">{record.merchantName}</span>
            </div>
            <div>
              <span className="text-gray-400">人才：</span>
              <span className="font-medium text-gray-800">{record.talentName}</span>
            </div>
            <div>
              <span className="text-gray-400">差异类型：</span>
              <DiffTypeBadge type={record.diffType} />
            </div>
            <div>
              <span className="text-gray-400">当前状态：</span>
              <StatusBadge status={record.status} />
            </div>
            <div>
              <span className="text-gray-400">核销金额：</span>
              <span className="font-mono font-medium">{formatAmount(record.writeoffAmount)}</span>
            </div>
            <div>
              <span className="text-gray-400">资金金额：</span>
              <span className="font-mono font-medium">{formatAmount(record.fundAmount)}</span>
            </div>
            <div className="col-span-2">
              <span className="text-gray-400">差额：</span>
              <span className={`font-mono font-bold ${record.diffAmount === 0 ? 'text-gray-500' : record.diffAmount > 0 ? 'text-red-500' : 'text-blue-500'}`}>
                {record.diffAmount > 0 ? `+${record.diffAmount.toLocaleString()}` : record.diffAmount.toLocaleString()} 元
              </span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-600"><span className="font-medium">差异描述：</span>{record.description}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">处理状态</label>
            <select className="diff-select w-full" value={newStatus} onChange={(e) => setNewStatus(e.target.value as DiffStatus)}>
              <option value="pending">待处理</option>
              <option value="processing">处理中</option>
              <option value="resolved">已解决</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">处理说明</label>
            <textarea
              className="diff-textarea"
              rows={3}
              placeholder="请描述处理方式和结果..."
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <History size={14} className="text-blue-500" />
            <span>修改后将记录处理日志，并触发该订单重新对账</span>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="diff-btn" onClick={onClose}>取消</button>
          <button
            type="button"
            className="diff-btn diff-btn--primary"
            onClick={() => {
              onSave(record.id, resolution, newStatus);
              onClose();
            }}
          >
            <Save size={14} />
            保存处理结果
          </button>
        </div>
      </div>
    </div>
  );
}

function ReconciliationDiffShell() {
  const [records, setRecords] = useState<DiffRecord[]>(MOCK_DIFFS);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<DiffStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<DiffType | ''>('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editing, setEditing] = useState<DiffRecord | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const handleSave = (id: string, resolution: string, newStatus: DiffStatus) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: newStatus,
              resolution,
              resolvedAt: newStatus === 'resolved' ? new Date().toISOString().slice(0, 10) : r.resolvedAt,
            }
          : r
      )
    );
    showToast('处理结果已保存，将触发重新对账', 'success');
  };

  const handleReReconcile = () => {
    showToast('重新对账触发成功，请稍后查看结果', 'success');
  };

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (statusFilter && r.status !== statusFilter) return false;
      if (typeFilter && r.diffType !== typeFilter) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!r.merchantName.toLowerCase().includes(q) && !r.talentName.toLowerCase().includes(q) && !r.orderNo.toLowerCase().includes(q) && !r.responsiblePerson.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [records, statusFilter, typeFilter, searchText]);

  const resetPage = () => setPage(1);

  const stats = useMemo(() => {
    const total = records.length;
    const pending = records.filter((r) => r.status === 'pending').length;
    const processing = records.filter((r) => r.status === 'processing').length;
    const resolved = records.filter((r) => r.status === 'resolved').length;
    return { total, pending, processing, resolved };
  }, [records]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const handleRefresh = () => showToast('数据已刷新', 'success');

  return (
    <div className="diff-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {editing && (
        <DiffEditModal
          record={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center">
              <AlertCircle size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">对账差异处理</h1>
              <p className="text-xs text-gray-400">对账结算 / 对账差异处理</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="diff-summary-card bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-400">差异总项</p>
              <FileText size={16} className="text-gray-300" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-xs text-gray-400 mt-1">所有差异记录</p>
          </div>
          <div className="diff-summary-card bg-gray-50 rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500">待处理</p>
              <Clock size={16} className="text-gray-400" />
            </div>
            <p className="text-3xl font-bold text-gray-700">{stats.pending}</p>
            <p className="text-xs text-gray-400 mt-1">需尽快处理</p>
          </div>
          <div className="diff-summary-card bg-blue-50 rounded-xl border border-blue-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-blue-600">处理中</p>
              <RotateCcw size={16} className="text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-blue-700">{stats.processing}</p>
            <p className="text-xs text-blue-500 mt-1">跟进中</p>
          </div>
          <div className="diff-summary-card bg-emerald-50 rounded-xl border border-emerald-100 p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-emerald-600">已解决</p>
              <CheckCircle2 size={16} className="text-emerald-400" />
            </div>
            <p className="text-3xl font-bold text-emerald-700">{stats.resolved}</p>
            <p className="text-xs text-emerald-500 mt-1">解决率 {stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}%</p>
          </div>
        </section>

        {/* Filter + Action */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input className="diff-filter-input" placeholder="搜索商户/人才/订单号/责任人" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
              </div>
              <select className="diff-select w-auto text-sm" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as DiffStatus | ''); resetPage(); }}>
                <option value="">全部状态</option>
                <option value="pending">待处理</option>
                <option value="processing">处理中</option>
                <option value="resolved">已解决</option>
              </select>
              <select className="diff-select w-auto text-sm" value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value as DiffType | ''); resetPage(); }}>
                <option value="">全部类型</option>
                <option value="amount_mismatch">金额不符</option>
                <option value="data_missing">数据缺失</option>
                <option value="duplicate_record">重复记录</option>
                <option value="data_error">数据错误</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="diff-btn" onClick={handleRefresh}>
                <RefreshCw size={14} />
                刷新
              </button>
              <button type="button" className="diff-btn diff-btn--primary" onClick={handleReReconcile}>
                <RotateCcw size={14} />
                触发重新对账
              </button>
            </div>
          </div>

          <div className="diff-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>订单号</th>
                  <th>商户名称</th>
                  <th>人才</th>
                  <th>差异类型</th>
                  <th className="text-right">核销金额</th>
                  <th className="text-right">资金金额</th>
                  <th className="text-right">差额</th>
                  <th>状态</th>
                  <th>责任人</th>
                  <th style={{ width: 100 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16 text-gray-400">
                      <CheckCircle2 size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无差异记录</p>
                      <p className="text-xs mt-1">所有对账数据一致，无需处理</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((record) => (
                    <tr key={record.id}>
                      <td className="font-mono text-xs text-gray-500">{record.orderNo}</td>
                      <td className="text-sm max-w-[160px] truncate" title={record.merchantName}>{record.merchantName}</td>
                      <td className="text-sm">{record.talentName}</td>
                      <td><DiffTypeBadge type={record.diffType} /></td>
                      <td className="text-sm font-mono text-right">{formatAmount(record.writeoffAmount)}</td>
                      <td className="text-sm font-mono text-right">{formatAmount(record.fundAmount)}</td>
                      <td className={`text-sm font-mono text-right font-medium ${record.diffAmount === 0 ? 'text-gray-500' : record.diffAmount > 0 ? 'text-red-500' : 'text-blue-500'}`}>
                        {record.diffAmount > 0 ? `+${record.diffAmount.toLocaleString()}` : record.diffAmount.toLocaleString()}
                      </td>
                      <td><StatusBadge status={record.status} /></td>
                      <td className="text-sm">
                        <span className="inline-flex items-center gap-1 text-gray-600">
                          <UserCheck size={12} className="text-gray-400" />
                          {record.responsiblePerson}
                        </span>
                      </td>
                      <td>
                        <button type="button" className="diff-link-btn" onClick={() => setEditing(record)}>
                          处理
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
                <button type="button" className="diff-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) pageNum = i + 1;
                  else if (safePage <= 3) pageNum = i + 1;
                  else if (safePage >= totalPages - 2) pageNum = totalPages - 4 + i;
                  else pageNum = safePage - 2 + i;
                  return (
                    <button key={pageNum} type="button" className={`diff-pagination-btn ${safePage === pageNum ? 'diff-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="diff-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Processing Log Hint */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-start gap-3">
            <History size={18} className="text-gray-400 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-1">处理说明</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                责任人可在线修正差异数据并提交处理说明。保存后将更新差异状态并触发该订单重新对账。
                已解决的差异项将不再显示在差异列表中。建议优先处理待处理和高额差异项。
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ReconciliationDiffShell;
