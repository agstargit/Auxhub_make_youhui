/**
 * @name 异常行为预警与处理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, ChevronLeft, ChevronRight, X, CheckCircle2, AlertCircle, RefreshCw,
  Lock, Unlock, AlertTriangle, Ban, ShieldOff, Eye, Clock, DollarSign,
  Activity, MapPin, Smartphone, FileText, AlertOctagon, SlidersHorizontal, Save,
} from 'lucide-react';
import './style.css';

type RiskLevel = 'high' | 'medium' | 'low';
type TransactionStatus = 'pending' | 'processing' | 'resolved';
type AccountStatus = 'frozen' | 'permanent_frozen';

interface FrozenAccount {
  id: string;
  accountId: string;
  name: string;
  phone: string;
  company: string;
  talentType: string;
  accountStatus: AccountStatus;
  frozenDate: string;
  frozenReason: string;
  frozenOperator: string;
  frozenDuration: number;
  remarks: string;
}

interface AbnormalTransaction {
  id: string;
  accountId: string;
  accountName: string;
  type: string;
  amount: number;
  transactionTime: string;
  alertTime: string;
  riskLevel: RiskLevel;
  status: TransactionStatus;
  description: string;
  location: string;
  device: string;
}

interface ThresholdConfig {
  maxPasswordAttempts: number;
  passwordWindow: number;
  remoteLoginAlert: boolean;
  largeAmount: number;
  largeAmountWindow: number;
  maxOperations: number;
  operationsWindow: number;
}

const RISK_LABEL: Record<RiskLevel, string> = {
  high: '高风险',
  medium: '中风险',
  low: '低风险',
};

const STATUS_LABEL: Record<TransactionStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  resolved: '已处理',
};

const ACCOUNT_STATUS_LABEL: Record<AccountStatus, string> = {
  frozen: '已冻结',
  permanent_frozen: '永久冻结',
};

const TALENT_TYPE_LABEL: Record<string, string> = {
  high_level: '高层次人才',
  urgent_need: '急需紧缺人才',
  high_education: '高学历人才',
  skilled: '技能人才',
  returned: '海归人才',
};

const INITIAL_FROZEN_ACCOUNTS: FrozenAccount[] = [
  { id: 'FA20260001', accountId: 'TA20260003', name: '王强', phone: '13800001003', company: '贾汪区大吴街道产业园运营公司', talentType: 'skilled', accountStatus: 'frozen', frozenDate: '2026-05-15', frozenReason: '账户异常登录触发冻结（异地登录）', frozenOperator: '系统自动', frozenDuration: 19, remarks: '连续3次异地IP登录尝试' },
  { id: 'FA20260002', accountId: 'TA20260009', name: '郑明', phone: '13800001009', company: '徐州贾汪新材料重点实验室', talentType: 'high_level', accountStatus: 'frozen', frozenDate: '2026-04-01', frozenReason: '密码连续错误触发冻结', frozenOperator: '系统自动', frozenDuration: 63, remarks: '密码连续错误超过5次' },
  { id: 'FA20260003', accountId: 'TA20260013', name: '马丁', phone: '13800001013', company: '徐州贾汪芯片设计有限公司', talentType: 'high_education', accountStatus: 'frozen', frozenDate: '2026-05-26', frozenReason: '资料未补全，管理员手动冻结', frozenOperator: '张敏', frozenDuration: 8, remarks: '芯片产业重点引进，待补全资料' },
  { id: 'FA20260004', accountId: 'TA20260006', name: '孙莉', phone: '13800001006', company: '徐州贾汪职业技术学院', talentType: 'skilled', accountStatus: 'permanent_frozen', frozenDate: '2026-03-20', frozenReason: '涉嫌权益套现行为', frozenOperator: '李明', frozenDuration: 0, remarks: '经核查存在虚假申领权益行为' },
  { id: 'FA20260005', accountId: 'TA20260011', name: '许文', phone: '13800001011', company: '徐州贾汪精密机械制造公司', talentType: 'skilled', accountStatus: 'frozen', frozenDate: '2026-05-28', frozenReason: '设备异常登录触发冻结', frozenOperator: '系统自动', frozenDuration: 6, remarks: '使用未注册设备登录系统' },
  { id: 'FA20260006', accountId: 'TA20260015', name: '唐磊', phone: '13800001015', company: '徐州贾汪汴塘镇文旅发展有限公司', talentType: 'returned', accountStatus: 'frozen', frozenDate: '2026-06-01', frozenReason: '短时间内多次密码错误', frozenOperator: '系统自动', frozenDuration: 2, remarks: '1小时内密码错误3次' },
];

const INITIAL_TRANSACTIONS: AbnormalTransaction[] = [
  { id: 'AT20260001', accountId: 'TA20260003', accountName: '王强', type: '大额转账', amount: 50000, transactionTime: '2026-05-14 23:15:00', alertTime: '2026-05-14 23:16:00', riskLevel: 'high', status: 'pending', description: '非工作时间大额转账至陌生账户', location: '山东省济南市', device: '未知设备 - Windows 10' },
  { id: 'AT20260002', accountId: 'TA20260003', accountName: '王强', type: '异地登录', amount: 0, transactionTime: '2026-05-14 22:50:00', alertTime: '2026-05-14 22:50:30', riskLevel: 'high', status: 'pending', description: '账户在异地IP登录，与常用地不一致', location: '山东省济南市', device: 'Chrome 120 - Windows 10' },
  { id: 'AT20260003', accountId: 'TA20260009', accountName: '郑明', type: '密码尝试', amount: 0, transactionTime: '2026-04-01 08:10:00', alertTime: '2026-04-01 08:15:00', riskLevel: 'high', status: 'processing', description: '连续5次密码输入错误', location: '江苏省徐州市', device: 'Safari - macOS' },
  { id: 'AT20260004', accountId: 'TA20260009', accountName: '郑明', type: '权益申领', amount: 3000, transactionTime: '2026-03-28 14:30:00', alertTime: '2026-03-28 14:32:00', riskLevel: 'medium', status: 'resolved', description: '短期内频繁申领人才消费券', location: '江苏省徐州市', device: 'iPhone 15 - iOS 18' },
  { id: 'AT20260005', accountId: 'TA20260013', accountName: '马丁', type: '资料变更', amount: 0, transactionTime: '2026-05-25 16:45:00', alertTime: '2026-05-25 16:46:00', riskLevel: 'low', status: 'pending', description: '账户联系方式变更未补全身份资料', location: '江苏省徐州市', device: 'Huawei Mate 60 - HarmonyOS' },
  { id: 'AT20260006', accountId: 'TA20260006', accountName: '孙莉', type: '大额申领', amount: 80000, transactionTime: '2026-03-18 09:20:00', alertTime: '2026-03-18 09:25:00', riskLevel: 'high', status: 'resolved', description: '超出个人月度限额的大额权益申领', location: '江苏省徐州市', device: 'Chrome 120 - Windows 11' },
  { id: 'AT20260007', accountId: 'TA20260006', accountName: '孙莉', type: '权益转让', amount: 80000, transactionTime: '2026-03-18 10:00:00', alertTime: '2026-03-18 10:05:00', riskLevel: 'high', status: 'resolved', description: '试图将权益转让至非关联账户', location: '江苏省徐州市', device: 'Chrome 120 - Windows 11' },
  { id: 'AT20260008', accountId: 'TA20260011', accountName: '许文', type: '设备变更', amount: 0, transactionTime: '2026-05-28 07:30:00', alertTime: '2026-05-28 07:31:00', riskLevel: 'medium', status: 'pending', description: '首次从未知设备登录系统', location: '江苏省徐州市', device: 'Xiaomi 14 - Android 14' },
  { id: 'AT20260009', accountId: 'TA20260015', accountName: '唐磊', type: '密码尝试', amount: 0, transactionTime: '2026-06-01 09:10:00', alertTime: '2026-06-01 09:12:00', riskLevel: 'medium', status: 'pending', description: '短时间内多次密码输入错误', location: '江苏省徐州市', device: 'iPhone 14 - iOS 17' },
  { id: 'AT20260010', accountId: 'TA20260003', accountName: '王强', type: '批量操作', amount: 15000, transactionTime: '2026-05-13 20:00:00', alertTime: '2026-05-13 20:05:00', riskLevel: 'medium', status: 'pending', description: '非工作时段批量查询账户权益余额', location: '山东省济南市', device: 'Edge - Windows 10' },
];

const RISK_FILTER_OPTIONS = [
  { value: '', label: '全部风险' },
  { value: 'high', label: '高风险' },
  { value: 'medium', label: '中风险' },
  { value: 'low', label: '低风险' },
];

const STATUS_FILTER_OPTIONS = [
  { value: '', label: '全部状态' },
  { value: 'pending', label: '待处理' },
  { value: 'processing', label: '处理中' },
  { value: 'resolved', label: '已处理' },
];

const INITIAL_THRESHOLDS: ThresholdConfig = {
  maxPasswordAttempts: 5,
  passwordWindow: 1,
  remoteLoginAlert: true,
  largeAmount: 50000,
  largeAmountWindow: 24,
  maxOperations: 20,
  operationsWindow: 5,
};

const ACCOUNT_FILTER_OPTIONS = [
  { value: '', label: '全部' },
  { value: 'frozen', label: '已冻结' },
  { value: 'permanent_frozen', label: '永久冻结' },
];

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div className={`alert-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function RiskBadge({ level }: { level: RiskLevel }) {
  const colors: Record<RiskLevel, string> = {
    high: 'alert-risk-badge--high',
    medium: 'alert-risk-badge--medium',
    low: 'alert-risk-badge--low',
  };
  return (
    <span className={`alert-risk-badge ${colors[level]}`}>
      <AlertCircle size={12} />
      {RISK_LABEL[level]}
    </span>
  );
}

function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return (
    <span className={`alert-status-badge alert-status-badge--${status}`}>
      {status === 'permanent_frozen' ? <Ban size={12} /> : <Lock size={12} />}
      {ACCOUNT_STATUS_LABEL[status]}
    </span>
  );
}

function TransactionStatusBadge({ status }: { status: TransactionStatus }) {
  const colors: Record<TransactionStatus, string> = {
    pending: 'alert-tx-status--pending',
    processing: 'alert-tx-status--processing',
    resolved: 'alert-tx-status--resolved',
  };
  return (
    <span className={`alert-tx-status ${colors[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function UnfreezeModal({
  account,
  onConfirm,
  onClose,
}: {
  account: FrozenAccount;
  onConfirm: (id: string, type: 'unfreeze' | 'permanent_freeze') => void;
  onClose: () => void;
}) {
  const [action, setAction] = useState<'unfreeze' | 'permanent_freeze'>('unfreeze');

  return (
    <div className="alert-modal-overlay" onClick={onClose}>
      <div className="alert-modal-content bg-white rounded-xl shadow-2xl w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <ShieldOff size={18} className="text-indigo-500" />
            账户处理 - {account.name}
          </h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg text-sm">
              <FileText size={16} className="text-gray-400 mt-0.5 flex-shrink-0" />
              <div className="text-gray-600">
                <p><span className="font-medium text-gray-900">冻结原因：</span>{account.frozenReason}</p>
                <p><span className="font-medium text-gray-900">冻结日期：</span>{account.frozenDate}</p>
                {account.frozenDuration > 0 && <p><span className="font-medium text-gray-900">已冻结：</span>{account.frozenDuration} 天</p>}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">选择处理方式</label>
            <div className="flex gap-3">
              <button
                type="button"
                className={`flex-1 p-3 rounded-lg border-2 text-center transition-all ${action === 'unfreeze' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'}`}
                onClick={() => setAction('unfreeze')}
              >
                <Unlock size={20} className="mx-auto mb-1 text-emerald-600" />
                <p className="text-sm font-medium text-gray-900">解冻</p>
                <p className="text-xs text-gray-500 mt-0.5">恢复正常使用</p>
              </button>
              <button
                type="button"
                className={`flex-1 p-3 rounded-lg border-2 text-center transition-all ${action === 'permanent_freeze' ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}
                onClick={() => setAction('permanent_freeze')}
              >
                <Ban size={20} className="mx-auto mb-1 text-red-600" />
                <p className="text-sm font-medium text-gray-900">永久冻结</p>
                <p className="text-xs text-gray-500 mt-0.5">禁止登录与操作</p>
              </button>
            </div>
          </div>

          <div className="bg-amber-50 rounded-lg p-3 text-xs text-amber-700">
            <p className="font-medium mb-1">确认提示</p>
            <p className="text-amber-600">{action === 'unfreeze' ? '解冻后账户将恢复正常使用权限，建议同时提醒用户修改密码。' : '永久冻结后将无法恢复，账户内剩余权益将被收回，请谨慎操作。'}</p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="alert-action-btn" onClick={onClose}>取消</button>
            <button
              type="button"
              className={`alert-action-btn ${action === 'unfreeze' ? 'alert-action-btn--success' : 'alert-action-btn--danger'}`}
              onClick={() => onConfirm(account.id, action)}
            >
              {action === 'unfreeze' ? <Unlock size={14} /> : <Ban size={14} />}
              {action === 'unfreeze' ? '确认解冻' : '确认永久冻结'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TransactionDetailModal({
  transaction,
  onClose,
}: {
  transaction: AbnormalTransaction;
  onClose: () => void;
}) {
  return (
    <div className="alert-modal-overlay" onClick={onClose}>
      <div className="alert-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <AlertOctagon size={18} className="text-indigo-500" />
            异常交易详情
          </h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-400">交易编号</p>
                <p className="text-sm font-mono text-gray-900">{transaction.id}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400">账户名称</p>
                <p className="text-sm font-medium text-gray-900">{transaction.accountName}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400">交易类型</p>
                <p className="text-sm text-gray-900">{transaction.type}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400">交易金额</p>
                <p className="text-sm font-semibold text-gray-900">{transaction.amount > 0 ? `¥${transaction.amount.toLocaleString()}` : '—'}</p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-400">风险等级</p>
                <RiskBadge level={transaction.riskLevel} />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400">当前状态</p>
                <TransactionStatusBadge status={transaction.status} />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400">交易时间</p>
                <p className="text-sm text-gray-900">{transaction.transactionTime}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400">告警时间</p>
                <p className="text-sm text-gray-900">{transaction.alertTime}</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-100 pt-4 space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-400 mb-1">告警描述</p>
              <p className="text-sm text-gray-900 bg-gray-50 rounded-lg p-3">{transaction.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-gray-400">操作地点</p>
                  <p className="text-sm text-gray-900">{transaction.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Smartphone size={14} className="text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-gray-400">设备信息</p>
                  <p className="text-sm text-gray-900">{transaction.device}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <button type="button" className="alert-action-btn" onClick={onClose}>关闭</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FrozenAccountsList({
  accounts,
  setAccounts,
  showToast,
  page,
  setPage,
  filterStatus,
  setFilterStatus,
  searchText,
  setSearchText,
  resetPage,
}: {
  accounts: FrozenAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<FrozenAccount[]>>;
  showToast: (message: string, type: 'success' | 'error') => void;
  page: number;
  setPage: (p: number) => void;
  filterStatus: AccountStatus | '';
  setFilterStatus: (s: AccountStatus | '') => void;
  searchText: string;
  setSearchText: (s: string) => void;
  resetPage: () => void;
}) {
  const pageSize = 8;

  const filtered = useMemo(() => {
    return accounts.filter((a) => {
      if (filterStatus && a.accountStatus !== filterStatus) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!a.name.toLowerCase().includes(q) && !a.accountId.toLowerCase().includes(q) && !a.phone.includes(q) && !a.company.toLowerCase().includes(q) && !a.frozenReason.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [accounts, filterStatus, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const [showUnfreeze, setShowUnfreeze] = useState<FrozenAccount | null>(null);

  const handleAccountAction = (id: string, action: 'unfreeze' | 'permanent_freeze') => {
    setAccounts((prev) =>
      prev.map((a) => a.id === id ? {
        ...a,
        accountStatus: action === 'unfreeze' ? 'frozen' as AccountStatus : 'permanent_frozen' as AccountStatus,
        frozenDuration: action === 'unfreeze' ? 0 : a.frozenDuration,
        frozenDate: action === 'permanent_freeze' ? generateDate(0) : a.frozenDate,
      } : a)
    );
    setShowUnfreeze(null);
    showToast(action === 'unfreeze' ? '账户已解冻' : '账户已永久冻结', 'success');
  };

  return (
    <div>
      {showUnfreeze && <UnfreezeModal account={showUnfreeze} onConfirm={handleAccountAction} onClose={() => setShowUnfreeze(null)} />}

      <section className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="alert-filter-input" placeholder="搜索姓名 / 编号 / 手机号 / 单位 / 原因" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
          </div>
          <div className="flex items-center gap-2">
            <select className="alert-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as AccountStatus | ''); resetPage(); }}>
              {ACCOUNT_FILTER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="flex-1" />
          <button type="button" className="alert-action-btn" onClick={() => showToast('数据已刷新', 'success')}>
            <RefreshCw size={14} />
            刷新
          </button>
        </div>
      </section>

      <section className="bg-white rounded-xl border border-gray-200 overflow-hidden mt-4">
        <div className="alert-table-wrap">
          <table>
            <thead>
              <tr>
                <th>账户编号</th>
                <th>姓名</th>
                <th>手机号</th>
                <th>工作单位</th>
                <th>冻结原因</th>
                <th>冻结日期</th>
                <th>天数</th>
                <th>操作人</th>
                <th>状态</th>
                <th style={{ width: 160 }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-16 text-gray-400">
                    <Search size={32} className="mx-auto mb-3 opacity-40" />
                    <p>暂无符合条件的冻结账户</p>
                  </td>
                </tr>
              ) : (
                paged.map((account) => (
                  <tr key={account.id}>
                    <td className="font-mono text-xs text-gray-500">{account.accountId}</td>
                    <td className="font-medium text-sm">{account.name}</td>
                    <td className="font-mono text-xs text-gray-500">{account.phone}</td>
                    <td className="text-sm max-w-[150px] truncate" title={account.company}>{account.company}</td>
                    <td className="text-sm max-w-[200px]" title={account.frozenReason}>
                      <span className="text-gray-700">{account.frozenReason}</span>
                    </td>
                    <td className="text-sm text-gray-500 whitespace-nowrap">{account.frozenDate}</td>
                    <td className="text-sm text-gray-500">
                      {account.accountStatus === 'permanent_frozen' ? (
                        <span className="text-red-500 font-medium">永久</span>
                      ) : (
                        <span>{account.frozenDuration} 天</span>
                      )}
                    </td>
                    <td className="text-sm text-gray-500">{account.frozenOperator}</td>
                    <td><AccountStatusBadge status={account.accountStatus} /></td>
                    <td>
                      {account.accountStatus === 'frozen' ? (
                        <button
                          type="button"
                          className="alert-action-btn alert-action-btn--primary"
                          onClick={() => setShowUnfreeze(account)}
                        >
                          <ShieldOff size={13} />
                          处理
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/50">
            <p className="text-sm text-gray-400">共 {filtered.length} 条，第 {safePage}/{totalPages} 页</p>
            <div className="flex items-center gap-1.5">
              <button type="button" className="alert-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                  <button key={pageNum} type="button" className={`alert-pagination-btn ${safePage === pageNum ? 'alert-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                    {pageNum}
                  </button>
                );
              })}
              <button type="button" className="alert-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function AbnormalTransactionsList({
  transactions,
  setTransactions,
  showToast,
  page,
  setPage,
  filterRisk,
  setFilterRisk,
  filterStatus,
  setFilterStatus,
  searchText,
  setSearchText,
  resetPage,
}: {
  transactions: AbnormalTransaction[];
  setTransactions: React.Dispatch<React.SetStateAction<AbnormalTransaction[]>>;
  showToast: (message: string, type: 'success' | 'error') => void;
  page: number;
  setPage: (p: number) => void;
  filterRisk: RiskLevel | '';
  setFilterRisk: (s: RiskLevel | '') => void;
  filterStatus: TransactionStatus | '';
  setFilterStatus: (s: TransactionStatus | '') => void;
  searchText: string;
  setSearchText: (s: string) => void;
  resetPage: () => void;
}) {
  const pageSize = 8;

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filterRisk && t.riskLevel !== filterRisk) return false;
      if (filterStatus && t.status !== filterStatus) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!t.accountName.toLowerCase().includes(q) && !t.accountId.toLowerCase().includes(q) && !t.type.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [transactions, filterRisk, filterStatus, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const [showDetail, setShowDetail] = useState<AbnormalTransaction | null>(null);

  const handleStatusChange = (id: string, status: TransactionStatus) => {
    setTransactions((prev) => prev.map((t) => t.id === id ? { ...t, status } : t));
    showToast(`状态已更新为「${STATUS_LABEL[status]}」`, 'success');
  };

  return (
    <div>
      {showDetail && <TransactionDetailModal transaction={showDetail} onClose={() => setShowDetail(null)} />}

      <section className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="alert-filter-input" placeholder="搜索姓名 / 编号 / 类型 / 描述" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
          </div>
          <div className="flex items-center gap-2">
            <select className="alert-form-select w-auto text-sm" value={filterRisk} onChange={(e) => { setFilterRisk(e.target.value as RiskLevel | ''); resetPage(); }}>
              {RISK_FILTER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select className="alert-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as TransactionStatus | ''); resetPage(); }}>
              {STATUS_FILTER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="flex-1" />
          <button type="button" className="alert-action-btn" onClick={() => showToast('数据已刷新', 'success')}>
            <RefreshCw size={14} />
            刷新
          </button>
        </div>
      </section>

      <section className="bg-white rounded-xl border border-gray-200 overflow-hidden mt-4">
        <div className="alert-table-wrap">
          <table>
            <thead>
              <tr>
                <th>告警编号</th>
                <th>账户</th>
                <th>类型</th>
                <th>金额</th>
                <th>交易时间</th>
                <th>风险等级</th>
                <th>状态</th>
                <th>告警描述</th>
                <th style={{ width: 180 }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-16 text-gray-400">
                    <Search size={32} className="mx-auto mb-3 opacity-40" />
                    <p>暂无异常交易记录</p>
                  </td>
                </tr>
              ) : (
                paged.map((tx) => (
                  <tr key={tx.id}>
                    <td className="font-mono text-xs text-gray-500">{tx.id}</td>
                    <td className="font-medium text-sm">{tx.accountName}</td>
                    <td className="text-sm">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-xs font-medium">
                        {tx.type === '大额转账' || tx.type === '大额申领' ? <DollarSign size={12} /> : tx.type === '异地登录' || tx.type === '设备变更' ? <MapPin size={12} /> : tx.type === '密码尝试' ? <Lock size={12} /> : <Activity size={12} />}
                        {tx.type}
                      </span>
                    </td>
                    <td className="text-sm font-mono text-gray-700">{tx.amount > 0 ? `¥${tx.amount.toLocaleString()}` : '—'}</td>
                    <td className="text-xs text-gray-500 whitespace-nowrap">{tx.transactionTime}</td>
                    <td><RiskBadge level={tx.riskLevel} /></td>
                    <td><TransactionStatusBadge status={tx.status} /></td>
                    <td className="text-sm max-w-[220px]" title={tx.description}>
                      <span className="text-gray-600 truncate block">{tx.description}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button type="button" className="alert-action-btn" title="查看详情" onClick={() => setShowDetail(tx)}>
                          <Eye size={13} />
                        </button>
                        {tx.status === 'pending' && (
                          <>
                            <button type="button" className="alert-action-btn alert-action-btn--primary" title="开始处理" onClick={() => handleStatusChange(tx.id, 'processing')}>
                              <Activity size={13} />
                              处理
                            </button>
                          </>
                        )}
                        {tx.status === 'processing' && (
                          <button type="button" className="alert-action-btn alert-action-btn--success" title="标记已处理" onClick={() => handleStatusChange(tx.id, 'resolved')}>
                            <CheckCircle2 size={13} />
                            完成
                          </button>
                        )}
                        {tx.status === 'resolved' && (
                          <span className="text-xs text-gray-400">已完成</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/50">
            <p className="text-sm text-gray-400">共 {filtered.length} 条，第 {safePage}/{totalPages} 页</p>
            <div className="flex items-center gap-1.5">
              <button type="button" className="alert-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                  <button key={pageNum} type="button" className={`alert-pagination-btn ${safePage === pageNum ? 'alert-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                    {pageNum}
                  </button>
                );
              })}
              <button type="button" className="alert-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function AbnormalAlertShell() {
  const [activeTab, setActiveTab] = useState<'frozen' | 'transactions'>('frozen');
  const [accounts, setAccounts] = useState<FrozenAccount[]>(INITIAL_FROZEN_ACCOUNTS);
  const [transactions, setTransactions] = useState<AbnormalTransaction[]>(INITIAL_TRANSACTIONS);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [thresholds, setThresholds] = useState<ThresholdConfig>(INITIAL_THRESHOLDS);
  const [thresholdDirty, setThresholdDirty] = useState(false);
  const [editThresholds, setEditThresholds] = useState<ThresholdConfig>(INITIAL_THRESHOLDS);
  const [showThresholdEdit, setShowThresholdEdit] = useState(false);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const handleSaveThresholds = () => {
    setThresholds({ ...editThresholds });
    setThresholdDirty(true);
    setShowThresholdEdit(false);
    showToast('预警阈值配置已保存', 'success');
  };

  const [frozenPage, setFrozenPage] = useState(1);
  const [txPage, setTxPage] = useState(1);
  const [frozenFilterStatus, setFrozenFilterStatus] = useState<AccountStatus | ''>('');
  const [frozenSearchText, setFrozenSearchText] = useState('');
  const [txFilterRisk, setTxFilterRisk] = useState<RiskLevel | ''>('');
  const [txFilterStatus, setTxFilterStatus] = useState<TransactionStatus | ''>('');
  const [txSearchText, setTxSearchText] = useState('');

  const resetFrozenPage = () => setFrozenPage(1);
  const resetTxPage = () => setTxPage(1);

  const frozenStats = useMemo(() => {
    const total = accounts.length;
    const frozen = accounts.filter((a) => a.accountStatus === 'frozen').length;
    const permanent = accounts.filter((a) => a.accountStatus === 'permanent_frozen').length;
    return { total, frozen, permanent };
  }, [accounts]);

  const txStats = useMemo(() => {
    const total = transactions.length;
    const high = transactions.filter((t) => t.riskLevel === 'high').length;
    const pending = transactions.filter((t) => t.status === 'pending').length;
    return { total, high, pending };
  }, [transactions]);

  return (
    <div className="alert-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <AlertTriangle size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">异常行为预警与处理</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 人才申审 / 异常行为预警与处理</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            {thresholdDirty && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-medium border border-indigo-100">
                <CheckCircle2 size={11} />
                自定义阈值
              </span>
            )}
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Threshold Edit Modal */}
        {showThresholdEdit && (
          <div className="alert-modal-overlay" onClick={() => setShowThresholdEdit(false)}>
            <div className="alert-modal-content bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">异常行为预警阈值配置</h2>
                <button type="button" onClick={() => setShowThresholdEdit(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
                  <X size={20} className="text-gray-400 hover:text-gray-600" />
                </button>
              </div>
              <div className="p-6 space-y-5">
                <div className="bg-indigo-50 rounded-xl border border-indigo-100 p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Lock size={18} className="text-blue-500" />
                    <h3 className="text-sm font-semibold text-gray-800">密码错误冻结阈值</h3>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">失败次数 ≥</label>
                      <input className="supervision-threshold-input" type="number" min={1} value={editThresholds.maxPasswordAttempts}
                        onChange={(e) => setEditThresholds((p) => ({ ...p, maxPasswordAttempts: Number(e.target.value) }))} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">时间窗口（小时）</label>
                      <input className="supervision-threshold-input" type="number" min={1} value={editThresholds.passwordWindow}
                        onChange={(e) => setEditThresholds((p) => ({ ...p, passwordWindow: Number(e.target.value) }))} />
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-50 rounded-xl border border-emerald-100 p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin size={18} className="text-emerald-500" />
                    <h3 className="text-sm font-semibold text-gray-800">异地登录告警</h3>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" checked={editThresholds.remoteLoginAlert}
                        onChange={(e) => setEditThresholds((p) => ({ ...p, remoteLoginAlert: e.target.checked }))} />
                      <span className="text-sm text-gray-700">检测到异地IP登录时自动触发告警</span>
                    </label>
                  </div>
                </div>

                <div className="bg-amber-50 rounded-xl border border-amber-100 p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <DollarSign size={18} className="text-amber-500" />
                    <h3 className="text-sm font-semibold text-gray-800">大额交易阈值</h3>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">累计金额 ≥（元）</label>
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

                <div className="bg-red-50 rounded-xl border border-red-100 p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Activity size={18} className="text-red-500" />
                    <h3 className="text-sm font-semibold text-gray-800">频繁操作阈值</h3>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">操作次数 ≥</label>
                      <input className="supervision-threshold-input" type="number" min={1} value={editThresholds.maxOperations}
                        onChange={(e) => setEditThresholds((p) => ({ ...p, maxOperations: Number(e.target.value) }))} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">时间窗口（分钟）</label>
                      <input className="supervision-threshold-input" type="number" min={1} value={editThresholds.operationsWindow}
                        onChange={(e) => setEditThresholds((p) => ({ ...p, operationsWindow: Number(e.target.value) }))} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
                <button type="button" className="alert-action-btn" onClick={() => setShowThresholdEdit(false)}>取消</button>
                <button type="button" className="alert-action-btn alert-action-btn--primary" onClick={handleSaveThresholds}>
                  <Save size={14} />
                  保存配置
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Threshold Overview */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-gray-400" />
              <h2 className="text-sm font-semibold text-gray-700">当前预警阈值配置</h2>
            </div>
            <button type="button" className="alert-action-btn" onClick={() => { setEditThresholds({ ...thresholds }); setShowThresholdEdit(true); }}>
              <SlidersHorizontal size={14} />
              调整阈值
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
              <p className="text-xs text-blue-500 font-medium mb-1">密码错误冻结</p>
              <p className="text-sm font-semibold text-blue-900">≥ {thresholds.maxPasswordAttempts}次/{thresholds.passwordWindow}h</p>
            </div>
            <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100">
              <p className="text-xs text-emerald-500 font-medium mb-1">异地登录告警</p>
              <p className="text-sm font-semibold text-emerald-900">{thresholds.remoteLoginAlert ? '已开启' : '已关闭'}</p>
            </div>
            <div className="bg-amber-50 rounded-lg p-3 border border-amber-100">
              <p className="text-xs text-amber-500 font-medium mb-1">大额交易</p>
              <p className="text-sm font-semibold text-amber-900">≥ {thresholds.largeAmount.toLocaleString()}元/{thresholds.largeAmountWindow}h</p>
            </div>
            <div className="bg-red-50 rounded-lg p-3 border border-red-100">
              <p className="text-xs text-red-500 font-medium mb-1">频繁操作</p>
              <p className="text-sm font-semibold text-red-900">≥ {thresholds.maxOperations}次/{thresholds.operationsWindow}min</p>
            </div>
          </div>
        </section>

        {/* Stats Cards */}
        {activeTab === 'frozen' ? (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: '冻结账户总数', value: frozenStats.total, color: 'text-gray-900', bg: 'bg-white', icon: Lock },
              { label: '已冻结', value: frozenStats.frozen, color: 'text-blue-600', bg: 'bg-blue-50', icon: AlertCircle },
              { label: '永久冻结', value: frozenStats.permanent, color: 'text-red-600', bg: 'bg-red-50', icon: Ban },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className={`alert-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                    <Icon size={16} className="text-gray-300" />
                  </div>
                  <p className={`alert-stat-value ${stat.color}`}>{stat.value}</p>
                </div>
              );
            })}
          </section>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: '告警总数', value: txStats.total, color: 'text-gray-900', bg: 'bg-white', icon: AlertOctagon },
              { label: '高风险', value: txStats.high, color: 'text-red-600', bg: 'bg-red-50', icon: AlertTriangle },
              { label: '待处理', value: txStats.pending, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className={`alert-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                    <Icon size={16} className="text-gray-300" />
                  </div>
                  <p className={`alert-stat-value ${stat.color}`}>{stat.value}</p>
                </div>
              );
            })}
          </section>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1">
          <button
            type="button"
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'frozen' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('frozen')}
          >
            <Lock size={16} />
            被冻结账户
          </button>
          <button
            type="button"
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'transactions' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('transactions')}
          >
            <Activity size={16} />
            异常交易记录
          </button>
        </div>

        {/* Content */}
        {activeTab === 'frozen' ? (
          <FrozenAccountsList
            accounts={accounts}
            setAccounts={setAccounts}
            showToast={showToast}
            page={frozenPage}
            setPage={setFrozenPage}
            filterStatus={frozenFilterStatus}
            setFilterStatus={setFrozenFilterStatus}
            searchText={frozenSearchText}
            setSearchText={setFrozenSearchText}
            resetPage={resetFrozenPage}
          />
        ) : (
          <AbnormalTransactionsList
            transactions={transactions}
            setTransactions={setTransactions}
            showToast={showToast}
            page={txPage}
            setPage={setTxPage}
            filterRisk={txFilterRisk}
            setFilterRisk={setTxFilterRisk}
            filterStatus={txFilterStatus}
            setFilterStatus={setTxFilterStatus}
            searchText={txSearchText}
            setSearchText={setTxSearchText}
            resetPage={resetTxPage}
          />
        )}
      </main>
    </div>
  );
}

export default AbnormalAlertShell;
