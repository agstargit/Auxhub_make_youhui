/**
 * @name 操作日志审计
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, ChevronDown, ChevronLeft, ChevronRight, X, CheckCircle2, AlertCircle,
  RefreshCw, Download, Filter, Clock, UserCheck, Monitor, Globe,
  LogIn, Edit3, Trash2, Eye, FileText, Shield, AlertTriangle,
  DollarSign, CheckSquare, Ban, Calendar,
} from 'lucide-react';
import './style.css';

type LogAction = 'create' | 'update' | 'delete' | 'view' | 'login' | 'logout' | 'export' | 'import' | 'approve' | 'reject' | 'payment' | 'void';
type LogModule = 'talent' | 'merchant' | 'coupon' | 'redemption' | 'reconciliation' | 'system' | 'user';
type LogStatus = 'success' | 'fail' | 'pending';

interface LogEntry {
  id: string;
  time: string;
  operator: string;
  ip: string;
  module: LogModule;
  action: LogAction;
  target: string;
  detail: string;
  status: LogStatus;
  department: string;
  duration: number;
}

const MODULE_OPTIONS: { value: LogModule | ''; label: string }[] = [
  { value: '', label: '全部模块' },
  { value: 'talent', label: '人才管理' },
  { value: 'merchant', label: '商户管理' },
  { value: 'coupon', label: '补贴管理' },
  { value: 'redemption', label: '核销管理' },
  { value: 'reconciliation', label: '对账结算' },
  { value: 'system', label: '系统管理' },
  { value: 'user', label: '用户管理' },
];

const ACTION_OPTIONS: { value: LogAction | ''; label: string }[] = [
  { value: '', label: '全部操作' },
  { value: 'create', label: '新增' },
  { value: 'update', label: '修改' },
  { value: 'delete', label: '删除' },
  { value: 'view', label: '查看' },
  { value: 'login', label: '登录' },
  { value: 'export', label: '导出' },
  { value: 'import', label: '导入' },
  { value: 'approve', label: '审核通过' },
  { value: 'reject', label: '审核驳回' },
  { value: 'payment', label: '资金操作' },
  { value: 'void', label: '作废' },
];

const ACTION_CONFIG: Record<LogAction, { label: string; icon: typeof FileText; color: string }> = {
  create: { label: '新增', icon: Edit3, color: 'text-emerald-600' },
  update: { label: '修改', icon: Edit3, color: 'text-blue-600' },
  delete: { label: '删除', icon: Trash2, color: 'text-red-600' },
  view: { label: '查看', icon: Eye, color: 'text-gray-600' },
  login: { label: '登录', icon: LogIn, color: 'text-indigo-600' },
  logout: { label: '登出', icon: LogIn, color: 'text-gray-500' },
  export: { label: '导出', icon: Download, color: 'text-amber-600' },
  import: { label: '导入', icon: Download, color: 'text-purple-600' },
  approve: { label: '审核通过', icon: CheckSquare, color: 'text-emerald-600' },
  reject: { label: '审核驳回', icon: Ban, color: 'text-red-600' },
  payment: { label: '资金操作', icon: DollarSign, color: 'text-amber-600' },
  void: { label: '作废', icon: AlertTriangle, color: 'text-red-600' },
};

const MODULE_LABEL: Record<LogModule, string> = {
  talent: '人才管理',
  merchant: '商户管理',
  coupon: '补贴管理',
  redemption: '核销管理',
  reconciliation: '对账结算',
  system: '系统管理',
  user: '用户管理',
};

const STATUS_LABEL: Record<LogStatus, string> = {
  success: '成功',
  fail: '失败',
  pending: '待处理',
};

const generateLogs = (): LogEntry[] => {
  const operators = ['张明', '李芳', '王强', '赵雪', '陈浩', '孙莉', '周涛', '吴迪', '黄丽', 'admin'];
  const departments = ['人才办', '人社局', '商务局', '国企', '系统管理部'];
  const modules: LogModule[] = ['talent', 'merchant', 'coupon', 'redemption', 'reconciliation', 'system', 'user'];
  const actions: LogAction[] = ['create', 'update', 'delete', 'view', 'login', 'export', 'import', 'approve', 'reject', 'payment', 'void'];
  const ips = ['192.168.1.100', '192.168.1.101', '10.0.0.25', '10.0.0.88', '172.16.0.5'];
  const logs: LogEntry[] = [];
  const startDate = new Date('2026-06-01');

  const targets: Record<string, string[]> = {
    talent: ['人才档案 #T2026001', '人才档案 #T2026002', '人才认定申请 #A2026010', '人才导入批次 #I2026003'],
    merchant: ['商户入驻申请 #M2026005', '商户档案 #M2026008', '商户资质审核 #Q2026002', '商户名录导出'],
    coupon: ['补贴发放批次 #B2026001', '补贴类型配置', '消费券模板 #CT2026001', '补贴预算调整'],
    redemption: ['核销申请 #R2026003', '批量核销批次 #BR2026001', '核销记录导出'],
    reconciliation: ['月度对账报告 #202605', '对账差异处理 #D2026002', '结算报表 #S2026001', '年度清算 #Y2026001'],
    system: ['角色配置', '权限分配', '系统参数设置', '菜单配置'],
    user: ['后台用户 #U2026003', '用户角色分配', '密码重置 #U2026005', '用户导入批次'],
  };

  for (let i = 0; i < 120; i++) {
    const d = new Date(startDate);
    d.setHours(d.getHours() - i * 0.5 - Math.random() * 2);
    const mod = modules[i % modules.length];
    const act = actions[i % actions.length];
    const modTargets = targets[mod];
    const operator = operators[i % operators.length];
    const dept = departments[i % departments.length];
    const ip = ips[i % ips.length];
    const target = modTargets[i % modTargets.length];

    logs.push({
      id: `LOG${String(2026001 + i).padStart(7, '0')}`,
      time: d.toISOString().slice(0, 19).replace('T', ' '),
      operator,
      ip,
      module: mod,
      action: act,
      target,
      detail: `${operator} 在「${MODULE_LABEL[mod]}」模块执行了「${ACTION_CONFIG[act].label}」操作：${target}`,
      status: Math.random() > 0.9 ? 'fail' : Math.random() > 0.95 ? 'pending' : 'success',
      duration: Math.floor(Math.random() * 5000) + 50,
      department: dept,
    });
  }
  return logs.sort((a, b) => b.time.localeCompare(a.time));
};

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);
  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div className={`ol-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
        <X size={14} />
      </button>
    </div>
  );
}

function LogDetailModal({ log, onClose }: { log: LogEntry | null; onClose: () => void }) {
  if (!log) return null;
  const ActionIcon = ACTION_CONFIG[log.action].icon;
  return (
    <div className="ol-modal-overlay" onClick={onClose}>
      <div className="ol-modal-content bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">操作日志详情</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <DetailField label="日志编号" value={log.id} />
            <DetailField label="操作时间" value={log.time} />
            <DetailField label="操作人员" value={log.operator} />
            <DetailField label="所属部门" value={log.department} />
            <DetailField label="操作 IP" value={log.ip} />
            <DetailField label="响应耗时" value={`${log.duration}ms`} />
            <DetailField label="操作模块" value={MODULE_LABEL[log.module]} />
            <DetailField
              label="操作类型"
              value={
                <span className={`inline-flex items-center gap-1 text-sm font-medium ${ACTION_CONFIG[log.action].color}`}>
                  <ActionIcon size={14} />
                  {ACTION_CONFIG[log.action].label}
                </span>
              }
            />
            <DetailField label="操作对象" value={log.target} />
            <DetailField
              label="操作状态"
              value={
                <span className={`ol-status-badge ol-status-badge--${log.status}`}>
                  {STATUS_LABEL[log.status]}
                </span>
              }
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">操作详情</label>
            <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700 leading-relaxed border border-gray-100">
              {log.detail}
            </div>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">请求信息</label>
            <div className="p-3 bg-gray-50 rounded-lg text-xs font-mono text-gray-600 leading-relaxed border border-gray-100">
              {`POST /api/${log.module}/${log.action} HTTP/1.1\nHost: api.axhub-make.com\nUser-Agent: Mozilla/5.0\nX-Request-ID: ${log.id}\nResponse-Time: ${log.duration}ms`}
            </div>
          </div>
        </div>
        <div className="flex justify-end px-6 py-4 border-t border-gray-100">
          <button type="button" className="ol-btn" onClick={onClose}>关闭</button>
        </div>
      </div>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-400 mb-1">{label}</label>
      <div className="text-sm text-gray-900">{value}</div>
    </div>
  );
}

function OperationLogShell() {
  const [logs] = useState<LogEntry[]>(generateLogs);
  const [searchText, setSearchText] = useState('');
  const [filterModule, setFilterModule] = useState<LogModule | ''>('');
  const [filterAction, setFilterAction] = useState<LogAction | ''>('');
  const [filterStatus, setFilterStatus] = useState<LogStatus | ''>('');
  const [filterOperator, setFilterOperator] = useState('');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 15;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      if (filterModule && log.module !== filterModule) return false;
      if (filterAction && log.action !== filterAction) return false;
      if (filterStatus && log.status !== filterStatus) return false;
      if (filterOperator.trim()) {
        if (!log.operator.toLowerCase().includes(filterOperator.trim().toLowerCase())) return false;
      }
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!log.detail.toLowerCase().includes(q) && !log.target.toLowerCase().includes(q) && !log.id.toLowerCase().includes(q) && !log.ip.includes(q)) return false;
      }
      return true;
    });
  }, [logs, filterModule, filterAction, filterStatus, filterOperator, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const stats = useMemo(() => {
    const total = logs.length;
    const success = logs.filter((l) => l.status === 'success').length;
    const fail = logs.filter((l) => l.status === 'fail').length;
    const today = logs.filter((l) => l.time.startsWith(new Date().toISOString().slice(0, 10))).length;
    return { total, success, fail, today };
  }, [logs]);

  const handleExport = () => {
    showToast('日志导出任务已提交，文件将发送至您的邮箱', 'success');
  };

  return (
    <div className="ol-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {selectedLog && <LogDetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <FileText size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">操作日志审计</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 系统管理</p>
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
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: '今日操作', value: stats.today, icon: Clock, color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { label: '操作总次数', value: stats.total, icon: FileText, color: 'text-gray-900', bg: 'bg-white' },
            { label: '成功', value: stats.success, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: '失败', value: stats.fail, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`ol-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`ol-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="ol-filter-input" placeholder="全文检索：操作内容、对象、IP..." value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Filter size={15} className="text-gray-400" />
              <select className="ol-select" value={filterModule} onChange={(e) => { setFilterModule(e.target.value as LogModule | ''); resetPage(); }}>
                {MODULE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="ol-select" value={filterAction} onChange={(e) => { setFilterAction(e.target.value as LogAction | ''); resetPage(); }}>
                {ACTION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="ol-select" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as LogStatus | ''); resetPage(); }}>
                <option value="">全部状态</option>
                <option value="success">成功</option>
                <option value="fail">失败</option>
                <option value="pending">待处理</option>
              </select>
              <input className="ol-filter-input !w-[140px]" placeholder="操作人" value={filterOperator} onChange={(e) => { setFilterOperator(e.target.value); resetPage(); }} />
            </div>
            <div className="flex-1" />
            <button type="button" className="ol-btn" onClick={() => { setSearchText(''); setFilterModule(''); setFilterAction(''); setFilterStatus(''); setFilterOperator(''); resetPage(); }}>
              <RefreshCw size={14} />
              重置
            </button>
            <button type="button" className="ol-btn" onClick={handleExport}>
              <Download size={14} />
              导出日志
            </button>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1"><Calendar size={12} /> 日志保留期限：180 天</span>
            <span className="flex items-center gap-1"><Globe size={12} /> 已记录 IP 归属地</span>
            <span className="flex items-center gap-1"><Clock size={12} /> 实时记录</span>
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="ol-table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 80 }}>状态</th>
                  <th style={{ width: 160 }}>操作时间</th>
                  <th style={{ width: 100 }}>操作人</th>
                  <th style={{ width: 100 }}>部门</th>
                  <th style={{ width: 100 }}>模块</th>
                  <th style={{ width: 100 }}>操作类型</th>
                  <th>操作对象</th>
                  <th style={{ width: 130 }}>IP</th>
                  <th style={{ width: 80 }}>耗时</th>
                  <th style={{ width: 70 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无匹配的日志记录</p>
                      <p className="text-xs mt-1">试试调整筛选条件</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((log) => {
                    const ActionIcon = ACTION_CONFIG[log.action].icon;
                    return (
                      <tr key={log.id}>
                        <td>
                          <span className={`ol-status-dot ol-status-dot--${log.status}`} title={STATUS_LABEL[log.status]} />
                        </td>
                        <td className="text-xs text-gray-500 whitespace-nowrap font-mono">{log.time}</td>
                        <td className="text-sm font-medium">{log.operator}</td>
                        <td className="text-xs text-gray-500">{log.department}</td>
                        <td>
                          <span className="ol-module-tag">{MODULE_LABEL[log.module]}</span>
                        </td>
                        <td>
                          <span className={`inline-flex items-center gap-1 text-xs font-medium ${ACTION_CONFIG[log.action].color}`}>
                            <ActionIcon size={12} />
                            {ACTION_CONFIG[log.action].label}
                          </span>
                        </td>
                        <td className="text-sm text-gray-600 max-w-[200px] truncate" title={log.target}>{log.target}</td>
                        <td className="text-xs font-mono text-gray-400">{log.ip}</td>
                        <td className="text-xs text-gray-400 font-mono">{log.duration}ms</td>
                        <td>
                          <button type="button" className="ol-btn ol-btn--sm" onClick={() => setSelectedLog(log)}>
                            <Eye size={13} />
                          </button>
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
                <button type="button" className="ol-page-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 7) pageNum = i + 1;
                  else if (safePage <= 4) pageNum = i + 1;
                  else if (safePage >= totalPages - 3) pageNum = totalPages - 6 + i;
                  else pageNum = safePage - 3 + i;
                  return (
                    <button key={pageNum} type="button" className={`ol-page-btn ${safePage === pageNum ? 'ol-page-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="ol-page-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default OperationLogShell;
