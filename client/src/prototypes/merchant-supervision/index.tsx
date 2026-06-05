/**
 * @name 商户监管与预警
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, ChevronLeft, ChevronRight, X, CheckCircle2, AlertCircle,
  RefreshCw, Save, Ban, ShieldOff, SlidersHorizontal, Clock,
  DollarSign, Activity, AlertTriangle, Store, Building2,
  Eye, EyeOff, Shield, RotateCcw,
} from 'lucide-react';
import './style.css';

type AlertStatus = 'pending' | 'processed' | 'closed';
type AlertSeverity = 'high' | 'medium' | 'low';
type AlertType = 'high_freq' | 'large_amount' | 'abnormal_time' | 'rapid_succession';

interface AlertRecord {
  id: string;
  merchantId: string;
  merchantName: string;
  merchantDistrict: string;
  alertType: AlertType;
  severity: AlertSeverity;
  threshold: string;
  currentValue: string;
  description: string;
  detectedAt: string;
  status: AlertStatus;
  handledBy: string;
  handledAt: string;
  remark: string;
}

interface ThresholdConfig {
  highFreqCount: number;
  highFreqWindow: number;
  largeAmount: number;
  largeAmountWindow: number;
  abnormalTimeStart: string;
  abnormalTimeEnd: string;
  rapidSuccessionCount: number;
  rapidSuccessionWindow: number;
}

const ALERT_TYPE_LABEL: Record<AlertType, string> = {
  high_freq: '高频交易',
  large_amount: '大额交易',
  abnormal_time: '异常时段',
  rapid_succession: '频繁交易',
};

const ALERT_TYPE_ICON: Record<AlertType, typeof Activity> = {
  high_freq: Activity,
  large_amount: DollarSign,
  abnormal_time: Clock,
  rapid_succession: AlertTriangle,
};

const SEVERITY_LABEL: Record<AlertSeverity, string> = {
  high: '高危',
  medium: '中危',
  low: '低危',
};

const STATUS_LABEL: Record<AlertStatus, string> = {
  pending: '待处理',
  processed: '已处理',
  closed: '已关闭',
};

const INITIAL_THRESHOLDS: ThresholdConfig = {
  highFreqCount: 50,
  highFreqWindow: 1,
  largeAmount: 50000,
  largeAmountWindow: 24,
  abnormalTimeStart: '23:00',
  abnormalTimeEnd: '06:00',
  rapidSuccessionCount: 10,
  rapidSuccessionWindow: 5,
};

const MERCHANT_NAMES = [
  '徐州瑞丰商贸有限公司', '华润万家徐州贾汪店', '永辉超市徐州贾汪店',
  '徐州贾汪潘安湖旅游发展有限公司', '徐州明芯半导体科技有限公司',
  '徐州贾汪生物科技有限公司', '徐州贾汪区人民医院', '徐州锦程国际旅行社贾汪分社',
  '贾汪塔山惠农超市', '徐州贾汪农村商业银行',
];

const DISTRICTS = [
  '大泉街道', '老矿街道', '大吴街道', '潘安湖街道', '茱萸山街道',
  '青山泉镇', '紫庄镇', '塔山镇', '汴塘镇', '江庄镇',
];

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function generateTime(): string {
  const h = String(Math.floor(Math.random() * 24)).padStart(2, '0');
  const m = String(Math.floor(Math.random() * 60)).padStart(2, '0');
  return `${h}:${m}`;
}

const INITIAL_ALERTS: AlertRecord[] = Array.from({ length: 24 }, (_, i) => {
  const types: AlertType[] = ['high_freq', 'large_amount', 'abnormal_time', 'rapid_succession'];
  const severity: AlertSeverity[] = ['high', 'medium', 'low'];
  const statuses: AlertStatus[] = ['pending', 'processed', 'closed'];
  const type = types[i % 4];
  const sev = severity[i % 3];
  const st = statuses[i % 3];
  const merchantIdx = i % MERCHANT_NAMES.length;
  const thresholdValues: Record<AlertType, { threshold: string; current: string; desc: string }> = {
    high_freq: { threshold: '50笔/小时', current: `${68 + i * 3}笔/小时`, desc: `1小时内交易${68 + i * 3}笔` },
    large_amount: { threshold: '50,000元/24小时', current: `${(35 + i * 8).toLocaleString()}元`, desc: `24小时内累计交易${(35 + i * 8).toLocaleString()}元` },
    abnormal_time: { threshold: '23:00-06:00', current: `0${(i % 5) + 1}:${String(23 + i * 7).slice(-2)}`, desc: `非正常时段（${generateTime()}）发生交易` },
    rapid_succession: { threshold: '10笔/5分钟', current: `${12 + i * 2}笔/5分钟`, desc: `5分钟内连续交易${12 + i * 2}笔` },
  };
  const tv = thresholdValues[type];
  return {
    id: `ALT2026${String(i + 1).padStart(4, '0')}`,
    merchantId: `MD2026${String(merchantIdx + 1).padStart(4, '0')}`,
    merchantName: MERCHANT_NAMES[merchantIdx],
    merchantDistrict: DISTRICTS[merchantIdx % DISTRICTS.length],
    alertType: type,
    severity: sev,
    threshold: tv.threshold,
    currentValue: tv.current,
    description: tv.desc,
    detectedAt: `${generateDate(-(i % 7))} ${String(8 + (i % 10)).padStart(2, '0')}:${String(i * 3 % 60).padStart(2, '0')}`,
    status: st,
    handledBy: st === 'pending' ? '-' : ['张监管', '李预警', '王风控'][i % 3],
    handledAt: st === 'pending' ? '-' : `${generateDate(-(i % 5))} ${String(9 + (i % 8)).padStart(2, '0')}:${String(i * 5 % 60).padStart(2, '0')}`,
    remark: st === 'pending' ? '' : (st === 'closed' ? '已完成处理' : '已通知商户整改'),
  };
});

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div className={`supervision-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  return (
    <span className={`supervision-severity-badge supervision-severity-badge--${severity}`}>
      {SEVERITY_LABEL[severity]}
    </span>
  );
}

function AlertTypeBadge({ type }: { type: AlertType }) {
  return (
    <span className="supervision-alert-type-badge">
      {ALERT_TYPE_LABEL[type]}
    </span>
  );
}

function StatusBadge({ status }: { status: AlertStatus }) {
  return (
    <span className={`supervision-status-badge supervision-status-badge--${status}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function MerchantSupervisionShell() {
  const [alerts, setAlerts] = useState<AlertRecord[]>(INITIAL_ALERTS);
  const [thresholds, setThresholds] = useState<ThresholdConfig>(INITIAL_THRESHOLDS);
  const [thresholdDirty, setThresholdDirty] = useState(false);

  const [filterStatus, setFilterStatus] = useState<AlertStatus | ''>('');
  const [filterSeverity, setFilterSeverity] = useState<AlertSeverity | ''>('');
  const [filterType, setFilterType] = useState<AlertType | ''>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editThresholds, setEditThresholds] = useState<ThresholdConfig>(INITIAL_THRESHOLDS);
  const [showThresholdEdit, setShowThresholdEdit] = useState(false);
  const [blacklistedAlerts, setBlacklistedAlerts] = useState<Set<string>>(new Set());
  const [confirmModal, setConfirmModal] = useState<{ type: 'blacklist' | 'restore'; alert: AlertRecord } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (filterStatus && a.status !== filterStatus) return false;
      if (filterSeverity && a.severity !== filterSeverity) return false;
      if (filterType && a.alertType !== filterType) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!a.merchantName.toLowerCase().includes(q) && !a.merchantId.toLowerCase().includes(q) && !a.id.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [alerts, filterStatus, filterSeverity, filterType, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const handleSaveThresholds = () => {
    setThresholds({ ...editThresholds });
    setThresholdDirty(true);
    setShowThresholdEdit(false);
    showToast('阈值配置已保存', 'success');
  };

  const handleRefresh = () => {
    showToast('数据已刷新', 'success');
  };

  const handleCloseAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) =>
      a.id === id ? { ...a, status: 'closed', handledBy: '系统管理员', handledAt: `${generateDate(0)} ${generateTime()}`, remark: '预警已关闭' } : a
    ));
    showToast('预警已关闭', 'success');
  };

  const handleBlacklist = (alert: AlertRecord) => {
    setBlacklistedAlerts((prev) => new Set(prev).add(alert.id));
    setAlerts((prev) => prev.map((a) =>
      a.id === alert.id ? { ...a, status: 'closed', handledBy: '系统管理员', handledAt: `${generateDate(0)} ${generateTime()}`, remark: '已拉黑-禁止核销' } : a
    ));
    setConfirmModal(null);
    showToast('商户已拉黑，将不能再进行核销操作', 'success');
  };

  const handleRestore = (alert: AlertRecord) => {
    setBlacklistedAlerts((prev) => {
      const next = new Set(prev);
      next.delete(alert.id);
      return next;
    });
    setAlerts((prev) => prev.map((a) =>
      a.id === alert.id ? { ...a, status: 'closed', handledBy: '系统管理员', handledAt: `${generateDate(0)} ${generateTime()}`, remark: '已恢复核销权限' } : a
    ));
    setConfirmModal(null);
    showToast('商户核销权限已恢复', 'success');
  };

  const stats = useMemo(() => {
    const total = alerts.length;
    const pending = alerts.filter((a) => a.status === 'pending').length;
    const high = alerts.filter((a) => a.severity === 'high').length;
    const highFreq = alerts.filter((a) => a.alertType === 'high_freq').length;
    const largeAmount = alerts.filter((a) => a.alertType === 'large_amount').length;
    return { total, pending, high, highFreq, largeAmount };
  }, [alerts]);

  return (
    <div className="supervision-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Threshold Edit Modal */}
      {showThresholdEdit && (
        <div className="supervision-modal-overlay" onClick={() => setShowThresholdEdit(false)}>
          <div className="supervision-modal-content bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">异常交易阈值配置</h2>
              <button type="button" onClick={() => setShowThresholdEdit(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
                <X size={20} className="text-gray-400 hover:text-gray-600" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="supervision-threshold-group">
                <div className="flex items-center gap-2 mb-4">
                  <Activity size={18} className="text-indigo-500" />
                  <h3 className="text-sm font-semibold text-gray-800">高频交易阈值</h3>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">交易次数 ≥</label>
                    <input className="supervision-threshold-input" type="number" min={1} value={editThresholds.highFreqCount}
                      onChange={(e) => setEditThresholds((p) => ({ ...p, highFreqCount: Number(e.target.value) }))} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">时间窗口（小时）</label>
                    <input className="supervision-threshold-input" type="number" min={1} value={editThresholds.highFreqWindow}
                      onChange={(e) => setEditThresholds((p) => ({ ...p, highFreqWindow: Number(e.target.value) }))} />
                  </div>
                </div>
              </div>

              <div className="supervision-threshold-group">
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign size={18} className="text-emerald-500" />
                  <h3 className="text-sm font-semibold text-gray-800">大额交易阈值</h3>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">单笔/累计金额 ≥（元）</label>
                    <input className="supervision-threshold-input" type="number" min={1000} step={1000} value={editThresholds.largeAmount}
                      onChange={(e) => setEditThresholds((p) => ({ ...p, largeAmount: Number(e.target.value) }))} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">累计窗口（小时）</label>
                    <input className="supervision-threshold-input" type="number" min={1} value={editThresholds.largeAmountWindow}
                      onChange={(e) => setEditThresholds((p) => ({ ...p, largeAmountWindow: Number(e.target.value) }))} />
                  </div>
                </div>
              </div>

              <div className="supervision-threshold-group">
                <div className="flex items-center gap-2 mb-4">
                  <Clock size={18} className="text-amber-500" />
                  <h3 className="text-sm font-semibold text-gray-800">异常时段设置</h3>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">开始时间</label>
                    <input className="supervision-threshold-input" type="time" value={editThresholds.abnormalTimeStart}
                      onChange={(e) => setEditThresholds((p) => ({ ...p, abnormalTimeStart: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">结束时间</label>
                    <input className="supervision-threshold-input" type="time" value={editThresholds.abnormalTimeEnd}
                      onChange={(e) => setEditThresholds((p) => ({ ...p, abnormalTimeEnd: e.target.value }))} />
                  </div>
                </div>
              </div>

              <div className="supervision-threshold-group">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle size={18} className="text-red-500" />
                  <h3 className="text-sm font-semibold text-gray-800">频繁交易阈值</h3>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">交易次数 ≥</label>
                    <input className="supervision-threshold-input" type="number" min={1} value={editThresholds.rapidSuccessionCount}
                      onChange={(e) => setEditThresholds((p) => ({ ...p, rapidSuccessionCount: Number(e.target.value) }))} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">时间窗口（分钟）</label>
                    <input className="supervision-threshold-input" type="number" min={1} value={editThresholds.rapidSuccessionWindow}
                      onChange={(e) => setEditThresholds((p) => ({ ...p, rapidSuccessionWindow: Number(e.target.value) }))} />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
              <button type="button" className="supervision-action-btn" onClick={() => setShowThresholdEdit(false)}>取消</button>
              <button type="button" className="supervision-action-btn supervision-action-btn--primary" onClick={handleSaveThresholds}>
                <Save size={14} />
                保存配置
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
      {confirmModal && (
        <div className="supervision-modal-overlay" onClick={() => setConfirmModal(null)}>
          <div className="supervision-modal-content bg-white rounded-xl shadow-2xl w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">{confirmModal.type === 'blacklist' ? '拉黑商户' : '恢复商户核销'}</h2>
              <button type="button" onClick={() => setConfirmModal(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
                <X size={20} className="text-gray-400 hover:text-gray-600" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                <Store size={20} className="text-gray-500 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-800">{confirmModal.alert.merchantName}</p>
                  <p className="text-xs text-gray-400">预警编号：{confirmModal.alert.id}</p>
                </div>
              </div>
              {confirmModal.type === 'blacklist' ? (
                <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                  <p className="text-sm font-medium text-red-800">确认拉黑该商户？</p>
                  <p className="text-xs text-red-600 mt-1">拉黑后该商户将不能再进行核销操作，请谨慎操作。</p>
                </div>
              ) : (
                <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100">
                  <p className="text-sm font-medium text-emerald-800">确认恢复该商户核销权限？</p>
                  <p className="text-xs text-emerald-600 mt-1">恢复后该商户可正常进行核销操作。</p>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
              <button type="button" className="supervision-action-btn" onClick={() => setConfirmModal(null)}>取消</button>
              <button type="button" className={`supervision-action-btn ${confirmModal.type === 'blacklist' ? 'supervision-action-btn--dark' : 'supervision-action-btn--primary'}`}
                onClick={() => confirmModal.type === 'blacklist' ? handleBlacklist(confirmModal.alert) : handleRestore(confirmModal.alert)}>
                {confirmModal.type === 'blacklist' ? <Ban size={14} /> : <RotateCcw size={14} />}
                {confirmModal.type === 'blacklist' ? '确认拉黑' : '确认恢复'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">商户监管与预警</h1>
              <p className="text-xs text-gray-400">商户入驻管理 / 商户监管与预警</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            {thresholdDirty && (
              <span className="supervision-tag">
                <CheckCircle2 size={12} />
                自定义阈值
              </span>
            )}
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            监管运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Threshold Overview */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-gray-400" />
              <h2 className="text-sm font-semibold text-gray-700">当前阈值配置</h2>
            </div>
            <button type="button" className="supervision-action-btn" onClick={() => { setEditThresholds({ ...thresholds }); setShowThresholdEdit(true); }}>
              <SlidersHorizontal size={14} />
              调整阈值
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-indigo-50 rounded-lg p-3 border border-indigo-100">
              <p className="text-xs text-indigo-500 font-medium mb-1">高频交易</p>
              <p className="text-sm font-semibold text-indigo-900">≥ {thresholds.highFreqCount}笔/{thresholds.highFreqWindow}h</p>
            </div>
            <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100">
              <p className="text-xs text-emerald-500 font-medium mb-1">大额交易</p>
              <p className="text-sm font-semibold text-emerald-900">≥ {thresholds.largeAmount.toLocaleString()}元/{thresholds.largeAmountWindow}h</p>
            </div>
            <div className="bg-amber-50 rounded-lg p-3 border border-amber-100">
              <p className="text-xs text-amber-500 font-medium mb-1">异常时段</p>
              <p className="text-sm font-semibold text-amber-900">{thresholds.abnormalTimeStart} - {thresholds.abnormalTimeEnd}</p>
            </div>
            <div className="bg-red-50 rounded-lg p-3 border border-red-100">
              <p className="text-xs text-red-500 font-medium mb-1">频繁交易</p>
              <p className="text-sm font-semibold text-red-900">≥ {thresholds.rapidSuccessionCount}笔/{thresholds.rapidSuccessionWindow}min</p>
            </div>
          </div>
        </section>

        {/* Stats Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: '预警总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: AlertTriangle },
            { label: '待处理', value: stats.pending, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
            { label: '高危预警', value: stats.high, color: 'text-red-600', bg: 'bg-red-50', icon: Ban },
            { label: '高频交易', value: stats.highFreq, color: 'text-indigo-600', bg: 'bg-indigo-50', icon: Activity },
            { label: '大额交易', value: stats.largeAmount, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: DollarSign },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`supervision-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`supervision-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter + Action Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="supervision-filter-input" placeholder="搜索商户名称 / 编号" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <select className="supervision-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as AlertStatus | ''); resetPage(); }}>
                <option value="">全部状态</option>
                <option value="pending">待处理</option>
                <option value="processed">已处理</option>
                <option value="closed">已关闭</option>
              </select>
              <select className="supervision-form-select w-auto text-sm" value={filterSeverity} onChange={(e) => { setFilterSeverity(e.target.value as AlertSeverity | ''); resetPage(); }}>
                <option value="">全部级别</option>
                <option value="high">高危</option>
                <option value="medium">中危</option>
                <option value="low">低危</option>
              </select>
              <select className="supervision-form-select w-auto text-sm" value={filterType} onChange={(e) => { setFilterType(e.target.value as AlertType | ''); resetPage(); }}>
                <option value="">全部类型</option>
                <option value="high_freq">高频交易</option>
                <option value="large_amount">大额交易</option>
                <option value="abnormal_time">异常时段</option>
                <option value="rapid_succession">频繁交易</option>
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="supervision-action-btn" onClick={handleRefresh}>
              <RefreshCw size={14} />
              刷新
            </button>
          </div>
        </section>

        {/* Alert Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="supervision-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>预警编号</th>
                  <th>商户名称</th>
                  <th>预警类型</th>
                  <th>风险级别</th>
                  <th>触发值</th>
                  <th>阈值标准</th>
                  <th>发现时间</th>
                  <th>处理人</th>
                  <th>状态</th>
                  <th style={{ width: 180 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无预警记录</p>
                      <p className="text-xs mt-1">试试调整筛选条件</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((alert) => {
                    const TypeIcon = ALERT_TYPE_ICON[alert.alertType];
                    return (
                      <tr key={alert.id}>
                        <td className="font-mono text-xs text-gray-500">{alert.id}</td>
                        <td className="font-medium text-sm max-w-[160px] truncate" title={alert.merchantName}>
                          <div className="flex items-center gap-2">
                            <Store size={14} className="text-gray-300 shrink-0" />
                            <span>{alert.merchantName}</span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-1.5">
                            <TypeIcon size={13} className="text-gray-400" />
                            <AlertTypeBadge type={alert.alertType} />
                          </div>
                        </td>
                        <td><SeverityBadge severity={alert.severity} /></td>
                        <td className="text-sm font-medium text-red-600">{alert.currentValue}</td>
                        <td className="text-sm text-gray-500">{alert.threshold}</td>
                        <td className="text-sm text-gray-500 font-mono text-xs">{alert.detectedAt}</td>
                        <td className="text-sm text-gray-500">{alert.handledBy}</td>
                        <td><StatusBadge status={alert.status} /></td>
                        <td>
                          {alert.status === 'pending' ? (
                            <div className="flex items-center gap-1">
                              <button type="button" className="supervision-action-btn supervision-action-btn--warning" title="关闭预警" onClick={() => handleCloseAlert(alert.id)}>
                                <ShieldOff size={13} />
                                关闭
                              </button>
                              <button type="button" className="supervision-action-btn supervision-action-btn--dark" title="拉黑" onClick={() => setConfirmModal({ type: 'blacklist', alert })}>
                                <Ban size={13} />
                                拉黑
                              </button>
                            </div>
                          ) : alert.status === 'closed' && blacklistedAlerts.has(alert.id) ? (
                            <button type="button" className="supervision-action-btn" title="恢复核销权限" onClick={() => setConfirmModal({ type: 'restore', alert })}>
                              <RotateCcw size={13} />
                              恢复
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">
                              {alert.status === 'closed' ? '已处置' : '处理中'}
                            </span>
                          )}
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
                <button type="button" className="supervision-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`supervision-pagination-btn ${safePage === pageNum ? 'supervision-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="supervision-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default MerchantSupervisionShell;
