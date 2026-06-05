/**
 * @name 人才与权益
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Download, Upload, Search, ChevronLeft, ChevronRight,
  X, CheckCircle2, AlertCircle, RefreshCw, FileText,
  Database, Shield, Clock, AlertTriangle, Play, Settings, Users, DollarSign, Gift,
} from 'lucide-react';
import CouponManageShell from '../coupon-manage/index.tsx';
import './style.css';

type SyncStatus = 'success' | 'failed' | 'running';
type ExceptionStatus = 'pending' | 'resolved' | 'ignored';
type ErrorType = 'name_mismatch' | 'id_format' | 'talent_level_invalid' | 'duplicate' | 'other';
type BenefitTab = 'benefits' | 'logs' | 'validation';

interface SyncLog {
  id: string;
  syncTime: string;
  taskName: string;
  source: string;
  status: SyncStatus;
  totalRecords: number;
  successRecords: number;
  failRecords: number;
  operator: string;
  duration: string;
  remark: string;
}

interface ExceptionRecord {
  id: string;
  talentName: string;
  idNumber: string;
  talentLevel: string;
  source: string;
  errorType: ErrorType;
  description: string;
  status: ExceptionStatus;
  createdAt: string;
  resolvedAt: string;
  operator: string;
}

const TAB_OPTIONS: { value: BenefitTab; label: string; icon: typeof Database }[] = [
  { value: 'benefits', label: '人才权益', icon: DollarSign },
  { value: 'logs', label: '数据同步', icon: Database },
  { value: 'validation', label: '数据校验', icon: Shield },
];

const ERROR_TYPE_OPTIONS: { value: ErrorType | ''; label: string }[] = [
  { value: '', label: '全部类型' },
  { value: 'name_mismatch', label: '姓名不匹配' },
  { value: 'id_format', label: '身份证格式错误' },
  { value: 'talent_level_invalid', label: '人才等级无效' },
  { value: 'duplicate', label: '重复数据' },
  { value: 'other', label: '其他' },
];

const EXCEPTION_STATUS_OPTIONS: { value: ExceptionStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'pending', label: '待处理' },
  { value: 'resolved', label: '已处理' },
  { value: 'ignored', label: '已忽略' },
];

const SYNC_STATUS_OPTIONS: { value: SyncStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'success', label: '成功' },
  { value: 'failed', label: '失败' },
  { value: 'running', label: '同步中' },
];

const STATUS_LABEL: Record<SyncStatus, string> = {
  success: '成功',
  failed: '失败',
  running: '同步中',
};

const EXCEPTION_STATUS_LABEL: Record<ExceptionStatus, string> = {
  pending: '待处理',
  resolved: '已处理',
  ignored: '已忽略',
};

const ERROR_TYPE_LABEL: Record<ErrorType, string> = {
  name_mismatch: '姓名不匹配',
  id_format: '身份证格式错误',
  talent_level_invalid: '人才等级无效',
  duplicate: '重复数据',
  other: '其他',
};

const INITIAL_SYNC_LOGS: SyncLog[] = [
  { id: 'SL2026001', syncTime: '2026-06-01 02:00:15', taskName: '月度人才名单同步', source: '区委人才办', status: 'success', totalRecords: 1250, successRecords: 1248, failRecords: 2, operator: '系统自动', duration: '3分28秒', remark: '2条异常已推送处理' },
  { id: 'SL2026002', syncTime: '2026-05-25 14:30:00', taskName: '额度数据手动导入', source: '人社局', status: 'success', totalRecords: 3200, successRecords: 3200, failRecords: 0, operator: '张伟', duration: '5分12秒', remark: '' },
  { id: 'SL2026003', syncTime: '2026-05-20 09:15:00', taskName: '新增人才名单同步', source: '区委人才办', status: 'failed', totalRecords: 86, successRecords: 72, failRecords: 14, operator: '系统自动', duration: '1分05秒', remark: '数据源连接超时，部分导入失败' },
  { id: 'SL2026004', syncTime: '2026-05-15 10:00:00', taskName: '人才等级调整同步', source: '人社局', status: 'running', totalRecords: 0, successRecords: 0, failRecords: 0, operator: '系统自动', duration: '进行中', remark: '处理中请勿操作' },
  { id: 'SL2026005', syncTime: '2026-05-10 02:00:10', taskName: '月度人才名单同步', source: '区委人才办', status: 'success', totalRecords: 1180, successRecords: 1175, failRecords: 5, operator: '系统自动', duration: '3分45秒', remark: '5条异常已推送处理' },
  { id: 'SL2026006', syncTime: '2026-05-08 16:20:00', taskName: '额度数据手动导入', source: '商务局', status: 'success', totalRecords: 560, successRecords: 558, failRecords: 2, operator: '李娜', duration: '2分30秒', remark: '' },
  { id: 'SL2026007', syncTime: '2026-05-05 11:00:00', taskName: '国企权益券数据同步', source: '国企', status: 'failed', totalRecords: 420, successRecords: 400, failRecords: 20, operator: '系统自动', duration: '4分18秒', remark: '数据格式不匹配，需重新导出' },
  { id: 'SL2026008', syncTime: '2026-05-01 02:00:05', taskName: '月度人才名单同步', source: '区委人才办', status: 'success', totalRecords: 1160, successRecords: 1158, failRecords: 2, operator: '系统自动', duration: '3分30秒', remark: '2条异常已推送处理' },
  { id: 'SL2026009', syncTime: '2026-04-28 15:45:00', taskName: '额度数据手动导入', source: '人社局', status: 'success', totalRecords: 2800, successRecords: 2795, failRecords: 5, operator: '张伟', duration: '4分50秒', remark: '' },
  { id: 'SL2026010', syncTime: '2026-04-25 09:30:00', taskName: '人才信息更正同步', source: '区委人才办', status: 'success', totalRecords: 35, successRecords: 35, failRecords: 0, operator: '系统自动', duration: '0分48秒', remark: '' },
  { id: 'SL2026011', syncTime: '2026-04-20 14:00:00', taskName: '新增人才名单同步', source: '人社局', status: 'failed', totalRecords: 200, successRecords: 190, failRecords: 10, operator: '系统自动', duration: '2分15秒', remark: '身份证校验批量失败' },
  { id: 'SL2026012', syncTime: '2026-04-15 10:30:00', taskName: '人才等级调整同步', source: '区委人才办', status: 'success', totalRecords: 95, successRecords: 95, failRecords: 0, operator: '系统自动', duration: '1分20秒', remark: '' },
];

const INITIAL_EXCEPTIONS: ExceptionRecord[] = [
  { id: 'EX2026001', talentName: '张明', idNumber: '32030519900101123X', talentLevel: '高层次人才', source: '区委人才办', errorType: 'id_format', description: '身份证号校验位错误（第18位应为4）', status: 'pending', createdAt: '2026-06-01 02:00:15', resolvedAt: '', operator: '' },
  { id: 'EX2026002', talentName: '李芳', idNumber: '320305198805152345', talentLevel: '急需紧缺人才', source: '区委人才办', errorType: 'duplicate', description: '与人才库T20260002记录重复', status: 'pending', createdAt: '2026-06-01 02:00:15', resolvedAt: '', operator: '' },
  { id: 'EX2026003', talentName: 'Test User', idNumber: '320305199901011234', talentLevel: '', source: '人社局', errorType: 'name_mismatch', description: '姓名包含非法字符或格式异常', status: 'pending', createdAt: '2026-05-20 09:15:00', resolvedAt: '', operator: '' },
  { id: 'EX2026004', talentName: '王强', idNumber: '320305199212033456', talentLevel: '未知等级', source: '人社局', errorType: 'talent_level_invalid', description: '人才等级"未知等级"不在系统配置范围内', status: 'resolved', createdAt: '2026-05-10 02:00:10', resolvedAt: '2026-05-11 10:30:00', operator: '管理员' },
  { id: 'EX2026005', talentName: '赵雪', idNumber: '320305198907214567', talentLevel: '高层次人才', source: '区委人才办', errorType: 'duplicate', description: '与人才库T20260004记录重复', status: 'ignored', createdAt: '2026-05-10 02:00:10', resolvedAt: '2026-05-12 14:00:00', operator: '管理员' },
  { id: 'EX2026006', talentName: '', idNumber: '320305199103115678', talentLevel: '实用型人才', source: '商务局', errorType: 'other', description: '姓名字段为空，无法匹配', status: 'pending', createdAt: '2026-05-08 16:20:00', resolvedAt: '', operator: '' },
  { id: 'EX2026007', talentName: '孙莉', idNumber: '32030519940625678X', talentLevel: '技能人才', source: '国企', errorType: 'id_format', description: '身份证号长度不正确（17位）', status: 'resolved', createdAt: '2026-05-05 11:00:00', resolvedAt: '2026-05-06 09:15:00', operator: '张伟' },
  { id: 'EX2026008', talentName: '周涛', idNumber: '320305198711187890', talentLevel: '高级人才', source: '国企', errorType: 'talent_level_invalid', description: '人才等级"高级人才"已废弃，请使用"高层次人才"', status: 'pending', createdAt: '2026-05-05 11:00:00', resolvedAt: '', operator: '' },
  { id: 'EX2026009', talentName: '吴迪', idNumber: '320305199508129012', talentLevel: '普通型人才', source: '人社局', errorType: 'name_mismatch', description: '姓名与身份证登记姓名不一致', status: 'resolved', createdAt: '2026-04-20 14:00:00', resolvedAt: '2026-04-21 16:30:00', operator: '管理员' },
  { id: 'EX2026010', talentName: '郑明', idNumber: '320305199211229123', talentLevel: '高层次人才', source: '人社局', errorType: 'duplicate', description: '与人才库T20260009记录重复（已离职）', status: 'ignored', createdAt: '2026-04-20 14:00:00', resolvedAt: '2026-04-22 11:00:00', operator: '张伟' },
  { id: 'EX2026011', talentName: '黄丽', idNumber: '32030519930715923X', talentLevel: '急需紧缺人才', source: '区委人才办', errorType: 'id_format', description: '身份证号校验位错误', status: 'pending', createdAt: '2026-04-15 10:30:00', resolvedAt: '', operator: '' },
  { id: 'EX2026012', talentName: '许文', idNumber: '320305198605209345', talentLevel: '技能人才', source: '区委人才办', errorType: 'name_mismatch', description: '姓名与人才库记录不一致', status: 'resolved', createdAt: '2026-04-15 10:30:00', resolvedAt: '2026-04-16 14:00:00', operator: '管理员' },
];

const SYNC_TASKS = [
  { id: 1, name: '月度人才名单同步', source: '区委人才办', frequency: '每月1日 02:00', lastRun: '2026-06-01 02:00:15', status: 'success' as SyncStatus, type: 'auto' },
  { id: 2, name: '额度数据同步', source: '人社局', frequency: '每月5日 02:00', lastRun: '2026-05-25 14:30:00', status: 'success' as SyncStatus, type: 'auto' },
  { id: 3, name: '人才等级变更同步', source: '区委人才办', frequency: '实时推送', lastRun: '2026-05-15 10:00:00', status: 'running' as SyncStatus, type: 'auto' },
  { id: 4, name: '国企权益券数据同步', source: '国企', frequency: '每周一 02:00', lastRun: '2026-05-05 11:00:00', status: 'failed' as SyncStatus, type: 'auto' },
  { id: 5, name: '人才信息更正同步', source: '人社局', frequency: '实时推送', lastRun: '2026-04-25 09:30:00', status: 'success' as SyncStatus, type: 'auto' },
];

function SyncStatusBadge({ status }: { status: SyncStatus }) {
  return (
    <span className={`benefit-status-badge benefit-status-badge--${status}`}>
      {status === 'running' && <Clock size={12} />}
      {status === 'success' && <CheckCircle2 size={12} />}
      {status === 'failed' && <AlertCircle size={12} />}
      {STATUS_LABEL[status]}
    </span>
  );
}

function ExceptionStatusBadge({ status }: { status: ExceptionStatus }) {
  return (
    <span className={`benefit-status-badge benefit-status-badge--${status}`}>
      {EXCEPTION_STATUS_LABEL[status]}
    </span>
  );
}

function ErrorTypeBadge({ type }: { type: ErrorType }) {
  return (
    <span className={`benefit-error-type-badge benefit-error-type-badge--${type}`}>
      {ERROR_TYPE_LABEL[type]}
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
    <div className={`benefit-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function nextSyncId(logs: SyncLog[]): string {
  const maxNum = logs.reduce((max, l) => {
    const n = parseInt(l.id.replace('SL2026', ''), 10);
    return n > max ? n : max;
  }, 0);
  return `SL2026${String(maxNum + 1).padStart(4, '0')}`;
}

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function ImportModal({
  onImport,
  onClose,
}: {
  onImport: (records: Partial<SyncLog>[]) => void;
  onClose: () => void;
}) {
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setTimeout(() => {
        const demo: Partial<SyncLog>[] = [
          { taskName: '手动导入', source: '人社局', totalRecords: 100, successRecords: 98, failRecords: 2, status: 'success', operator: '当前用户' },
        ];
        onImport(demo);
      }, 800);
    }
  };

  const handleDownloadTemplate = () => {
    const headers = ['姓名', '身份证号', '人才等级', '手机号', '学历', '毕业院校', '专业', '工作单位', '所在地', '备注'];
    const sample = ['张三', '320305199001011234', '高层次人才', '13900001111', '博士', '示例大学', '示例专业', '示例公司', '贾汪区大泉街道', '示例数据'];
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + sample.join(',') + '\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '权益数据导入模板.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="benefit-modal-overlay" onClick={onClose}>
      <div className="benefit-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">导入权益数据</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg border border-indigo-100">
            <div className="flex items-center gap-3">
              <FileText size={24} className="text-indigo-500" />
              <div>
                <p className="text-sm font-medium text-indigo-900">导入模板</p>
                <p className="text-xs text-indigo-600">CSV 格式，包含字段说明</p>
              </div>
            </div>
            <button type="button" className="benefit-action-btn" onClick={handleDownloadTemplate}>
              <Download size={14} />
              下载模板
            </button>
          </div>

          <label className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center block cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors">
            <Upload size={36} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm font-medium text-gray-600">点击或拖拽文件到此区域</p>
            <p className="text-xs text-gray-400 mt-1">支持 .csv 格式</p>
            {fileName && <p className="text-xs text-indigo-600 mt-2 font-medium">已选择: {fileName}</p>}
            <input type="file" accept=".csv,.xlsx" className="hidden" onChange={handleFileChange} />
          </label>

          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs font-medium text-gray-500 mb-2">导入说明</p>
            <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
              <li>请先下载模板，按模板格式填写数据</li>
              <li>系统会自动校验姓名、身份证号、人才等级等字段</li>
              <li>异常数据将进入数据校验模块进行处理</li>
              <li>批量导入最大支持 5000 条记录</li>
            </ul>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="benefit-action-btn" onClick={onClose}>取消</button>
          <button type="button" className="benefit-action-btn benefit-action-btn--primary" disabled={!fileName}>
            <Upload size={14} />
            导入
          </button>
        </div>
      </div>
    </div>
  );
}

function TalentBenefitShell() {
  const [activeTab, setActiveTab] = useState<BenefitTab>('benefits');
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>(INITIAL_SYNC_LOGS);
  const [exceptions, setExceptions] = useState<ExceptionRecord[]>(INITIAL_EXCEPTIONS);
  const [syncFilterStatus, setSyncFilterStatus] = useState<SyncStatus | ''>('');
  const [syncSearchText, setSyncSearchText] = useState('');
  const [exceptionFilterType, setExceptionFilterType] = useState<ErrorType | ''>('');
  const [exceptionFilterStatus, setExceptionFilterStatus] = useState<ExceptionStatus | ''>('');
  const [exceptionSearchText, setExceptionSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [showImport, setShowImport] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filteredSyncLogs = useMemo(() => {
    return syncLogs.filter((l) => {
      if (syncFilterStatus && l.status !== syncFilterStatus) return false;
      if (syncSearchText.trim()) {
        const q = syncSearchText.trim().toLowerCase();
        if (!l.taskName.toLowerCase().includes(q) && !l.source.toLowerCase().includes(q) && !l.operator.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [syncLogs, syncFilterStatus, syncSearchText]);

  const filteredExceptions = useMemo(() => {
    return exceptions.filter((e) => {
      if (exceptionFilterType && e.errorType !== exceptionFilterType) return false;
      if (exceptionFilterStatus && e.status !== exceptionFilterStatus) return false;
      if (exceptionSearchText.trim()) {
        const q = exceptionSearchText.trim().toLowerCase();
        if (!e.talentName.toLowerCase().includes(q) && !e.idNumber.includes(q) && !e.description.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [exceptions, exceptionFilterType, exceptionFilterStatus, exceptionSearchText]);

  const data = activeTab === 'logs' ? filteredSyncLogs : filteredExceptions;
  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => data.slice((safePage - 1) * pageSize, safePage * pageSize), [data, safePage]);

  const resetPage = () => setPage(1);

  const handleImport = (records: Partial<SyncLog>[]) => {
    const imported: SyncLog[] = records.map((r, i) => ({
      id: nextSyncId(syncLogs) + String(i).padStart(2, '0'),
      syncTime: `${generateDate(0)} ${new Date().toTimeString().slice(0, 8)}`,
      taskName: r.taskName ?? '手动导入',
      source: r.source ?? '手动导入',
      status: r.status ?? 'success',
      totalRecords: r.totalRecords ?? 0,
      successRecords: r.successRecords ?? 0,
      failRecords: r.failRecords ?? 0,
      operator: r.operator ?? '当前用户',
      duration: '计算中',
      remark: r.remark ?? '',
    }));
    setSyncLogs((prev) => [...imported, ...prev]);
    setShowImport(false);
    showToast(`成功导入 ${imported.length} 条数据`, 'success');
    resetPage();
  };

  const handleManualSync = () => {
    const newLog: SyncLog = {
      id: nextSyncId(syncLogs),
      syncTime: `${generateDate(0)} ${new Date().toTimeString().slice(0, 8)}`,
      taskName: '手动触发同步',
      source: '手动触发',
      status: 'running',
      totalRecords: 0,
      successRecords: 0,
      failRecords: 0,
      operator: '当前用户',
      duration: '进行中',
      remark: '',
    };
    setSyncLogs((prev) => [newLog, ...prev]);
    showToast('同步任务已启动', 'success');
    setTimeout(() => {
      setSyncLogs((prev) =>
        prev.map((l) => l.id === newLog.id ? { ...l, status: 'success', totalRecords: 150, successRecords: 148, failRecords: 2, duration: '2分10秒', remark: '2条异常已推送处理' } : l)
      );
      showToast('同步完成，检出2条异常', 'success');
    }, 3000);
    resetPage();
  };

  const handleResolveException = (id: string) => {
    setExceptions((prev) =>
      prev.map((e) => e.id === id ? { ...e, status: 'resolved', resolvedAt: `${generateDate(0)} ${new Date().toTimeString().slice(0, 8)}`, operator: '管理员' } : e)
    );
    showToast('异常已标记为已处理', 'success');
  };

  const handleIgnoreException = (id: string) => {
    setExceptions((prev) =>
      prev.map((e) => e.id === id ? { ...e, status: 'ignored', resolvedAt: `${generateDate(0)} ${new Date().toTimeString().slice(0, 8)}`, operator: '管理员' } : e)
    );
    showToast('异常已忽略', 'success');
  };

  const handleRefresh = () => {
    showToast('数据已刷新', 'success');
  };

  const handleTabChange = (tab: BenefitTab) => {
    setActiveTab(tab);
    resetPage();
  };

  const syncStats = useMemo(() => {
    const total = syncLogs.length;
    const success = syncLogs.filter((l) => l.status === 'success').length;
    const failed = syncLogs.filter((l) => l.status === 'failed').length;
    const running = syncLogs.filter((l) => l.status === 'running').length;
    return { total, success, failed, running };
  }, [syncLogs]);

  const exceptionStats = useMemo(() => {
    const total = exceptions.length;
    const pending = exceptions.filter((e) => e.status === 'pending').length;
    const resolved = exceptions.filter((e) => e.status === 'resolved').length;
    const ignored = exceptions.filter((e) => e.status === 'ignored').length;
    return { total, pending, resolved, ignored };
  }, [exceptions]);

  return (
    <div className="benefit-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showImport && <ImportModal onImport={handleImport} onClose={() => setShowImport(false)} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Gift size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">人才与权益</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 人才与权益</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Main Tab Bar */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="benefit-tab-bar">
            {TAB_OPTIONS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.value}
                  type="button"
                  className={`benefit-tab-btn ${activeTab === tab.value ? 'benefit-tab-btn--active' : ''}`}
                  onClick={() => handleTabChange(tab.value)}
                >
                  <Icon size={15} className="inline mr-1.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {activeTab === 'benefits' ? (
          <CouponManageShell hideHeader />
        ) : (
          <div className="space-y-6">
            {/* Stats Cards */}
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {activeTab === 'logs' ? (
                <>
                  {[
                    { label: '同步总次数', value: syncStats.total, color: 'text-gray-900', bg: 'bg-white', icon: Database },
                    { label: '同步成功', value: syncStats.success, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
                    { label: '同步失败', value: syncStats.failed, color: 'text-red-600', bg: 'bg-red-50', icon: AlertCircle },
                    { label: '同步中', value: syncStats.running, color: 'text-blue-600', bg: 'bg-blue-50', icon: Clock },
                  ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div key={stat.label} className={`rounded-xl p-4 ${stat.bg} border border-gray-100 benefit-stat-card`}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                          <Icon size={16} className="text-gray-300" />
                        </div>
                        <p className={`benefit-stat-value ${stat.color}`}>{stat.value}</p>
                      </div>
                    );
                  })}
                </>
              ) : (
                <>
                  {[
                    { label: '异常总记录', value: exceptionStats.total, color: 'text-gray-900', bg: 'bg-white', icon: Shield },
                    { label: '待处理', value: exceptionStats.pending, color: 'text-amber-600', bg: 'bg-amber-50', icon: AlertTriangle },
                    { label: '已处理', value: exceptionStats.resolved, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
                    { label: '已忽略', value: exceptionStats.ignored, color: 'text-gray-500', bg: 'bg-gray-50', icon: X },
                  ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div key={stat.label} className={`rounded-xl p-4 ${stat.bg} border border-gray-100 benefit-stat-card`}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                          <Icon size={16} className="text-gray-300" />
                        </div>
                        <p className={`benefit-stat-value ${stat.color}`}>{stat.value}</p>
                      </div>
                    );
                  })}
                </>
              )}
            </section>

            {/* Content Section */}
            <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {/* Sync Tasks Config (only in logs tab) */}
              {activeTab === 'logs' && (
                <div className="p-4 border-b border-gray-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <Settings size={14} />
                      自动同步任务配置
                    </h3>
                    <button type="button" className="benefit-action-btn">
                      <Settings size={13} />
                      管理任务
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {SYNC_TASKS.map((task) => (
                      <div key={task.id} className="benefit-config-card">
                        <div className="flex items-start justify-between mb-2">
                          <div className="text-sm font-medium text-gray-900">{task.name}</div>
                          <SyncStatusBadge status={task.status} />
                        </div>
                        <div className="text-xs text-gray-400 space-y-1">
                          <div>数据来源：{task.source}</div>
                          <div>执行频率：{task.frequency}</div>
                          <div>最近执行：{task.lastRun}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Validation Rules Summary (only in validation tab) */}
              {activeTab === 'validation' && (
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <Shield size={14} />
                      校验规则
                    </h3>
                    <button type="button" className="benefit-action-btn">
                      <Settings size={13} />
                      规则配置
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { name: '姓名格式校验', desc: '校验姓名是否含非法字符', active: true },
                      { name: '身份证校验位', desc: '校验18位身份证校验位', active: true },
                      { name: '人才等级匹配', desc: '校验等级是否在系统配置内', active: true },
                      { name: '重复数据检测', desc: '检测与人才库重复记录', active: false },
                    ].map((rule) => (
                      <div key={rule.name} className={`benefit-config-card flex items-center gap-3 ${!rule.active ? 'opacity-50' : ''}`}>
                        <div className={`w-2 h-2 rounded-full ${rule.active ? 'bg-emerald-400' : 'bg-gray-300'}`} />
                        <div>
                          <div className="text-sm font-medium text-gray-700">{rule.name}</div>
                          <div className="text-xs text-gray-400">{rule.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Filter + Action Bar */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex flex-wrap items-center gap-3">
                  {activeTab === 'logs' ? (
                    <>
                      <div className="relative">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input className="benefit-filter-input" placeholder="搜索任务名称 / 数据来源" value={syncSearchText} onChange={(e) => { setSyncSearchText(e.target.value); resetPage(); }} />
                      </div>
                      <div className="flex items-center gap-2">
                        <select className="benefit-form-select w-auto text-sm" value={syncFilterStatus} onChange={(e) => { setSyncFilterStatus(e.target.value as SyncStatus | ''); resetPage(); }}>
                          {SYNC_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      </div>
                      <div className="flex-1" />
                      <button type="button" className="benefit-action-btn" onClick={handleRefresh}>
                        <RefreshCw size={14} />
                        刷新
                      </button>
                      <button type="button" className="benefit-action-btn benefit-action-btn--success" onClick={handleManualSync}>
                        <Play size={14} />
                        手动同步
                      </button>
                      <button type="button" className="benefit-action-btn" onClick={() => setShowImport(true)}>
                        <Upload size={14} />
                        导入
                      </button>
                      <button type="button" className="benefit-action-btn">
                        <Download size={14} />
                        导出日志
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="relative">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input className="benefit-filter-input" placeholder="搜索姓名 / 身份证 / 描述" value={exceptionSearchText} onChange={(e) => { setExceptionSearchText(e.target.value); resetPage(); }} />
                      </div>
                      <div className="flex items-center gap-2">
                        <select className="benefit-form-select w-auto text-sm" value={exceptionFilterType} onChange={(e) => { setExceptionFilterType(e.target.value as ErrorType | ''); resetPage(); }}>
                          {ERROR_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                        <select className="benefit-form-select w-auto text-sm" value={exceptionFilterStatus} onChange={(e) => { setExceptionFilterStatus(e.target.value as ExceptionStatus | ''); resetPage(); }}>
                          {EXCEPTION_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      </div>
                      <div className="flex-1" />
                      <button type="button" className="benefit-action-btn" onClick={handleRefresh}>
                        <RefreshCw size={14} />
                        刷新
                      </button>
                      <button type="button" className="benefit-action-btn">
                        <Download size={14} />
                        导出异常报表
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Table */}
              <div className="benefit-table-wrap">
                <table>
                  <thead>
                    <tr>
                      {activeTab === 'logs' ? (
                        <>
                          <th>编号</th>
                          <th>同步时间</th>
                          <th>任务名称</th>
                          <th>数据来源</th>
                          <th>状态</th>
                          <th>总记录</th>
                          <th>成功</th>
                          <th>失败</th>
                          <th>操作人</th>
                          <th>耗时</th>
                          <th style={{ width: 200 }}>备注</th>
                        </>
                      ) : (
                        <>
                          <th>编号</th>
                          <th>姓名</th>
                          <th>身份证号</th>
                          <th>人才等级</th>
                          <th>数据来源</th>
                          <th>异常类型</th>
                          <th>异常描述</th>
                          <th>状态</th>
                          <th>创建时间</th>
                          <th style={{ width: 160 }}>操作</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {paged.length === 0 ? (
                      <tr>
                        <td colSpan={activeTab === 'logs' ? 11 : 10} className="text-center py-16 text-gray-400">
                          <Search size={32} className="mx-auto mb-3 opacity-40" />
                          <p>暂无{activeTab === 'logs' ? '同步记录' : '异常记录'}</p>
                          <p className="text-xs mt-1">试试调整筛选条件</p>
                        </td>
                      </tr>
                    ) : (
                      activeTab === 'logs' ? (
                        (paged as SyncLog[]).map((log) => (
                          <tr key={log.id}>
                            <td className="font-mono text-xs text-gray-500">{log.id}</td>
                            <td className="text-xs text-gray-500 whitespace-nowrap">{log.syncTime}</td>
                            <td className="text-sm font-medium">{log.taskName}</td>
                            <td className="text-sm">{log.source}</td>
                            <td><SyncStatusBadge status={log.status} /></td>
                            <td className="text-sm font-mono">{log.totalRecords}</td>
                            <td className="text-sm font-mono text-emerald-600">{log.successRecords}</td>
                            <td className="text-sm font-mono text-red-500">{log.failRecords}</td>
                            <td className="text-xs text-gray-500">{log.operator}</td>
                            <td className="text-xs text-gray-500">{log.duration}</td>
                            <td className="text-xs text-gray-400 max-w-[200px] truncate" title={log.remark}>{log.remark || '—'}</td>
                          </tr>
                        ))
                      ) : (
                        (paged as ExceptionRecord[]).map((ex) => (
                          <tr key={ex.id}>
                            <td className="font-mono text-xs text-gray-500">{ex.id}</td>
                            <td className="font-medium text-sm">{ex.talentName || <span className="text-gray-300">空</span>}</td>
                            <td className="font-mono text-xs text-gray-500">{ex.idNumber}</td>
                            <td className="text-sm">{ex.talentLevel || <span className="text-gray-300">—</span>}</td>
                            <td className="text-xs text-gray-500">{ex.source}</td>
                            <td><ErrorTypeBadge type={ex.errorType} /></td>
                            <td className="text-sm max-w-[200px] truncate" title={ex.description}>{ex.description}</td>
                            <td><ExceptionStatusBadge status={ex.status} /></td>
                            <td className="text-xs text-gray-500 whitespace-nowrap">{ex.createdAt}</td>
                            <td>
                              {ex.status === 'pending' ? (
                                <div className="flex items-center gap-1">
                                  <button type="button" className="benefit-action-btn benefit-action-btn--success" title="标记已处理" onClick={() => handleResolveException(ex.id)}>
                                    <CheckCircle2 size={13} />
                                  </button>
                                  <button type="button" className="benefit-action-btn" title="忽略" onClick={() => handleIgnoreException(ex.id)}>
                                    <X size={13} />
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-gray-300 px-2">
                                  {ex.status === 'resolved' ? `已处理 (${ex.operator})` : `已忽略 (${ex.operator})`}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {data.length > 0 && (
                <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/50">
                  <p className="text-sm text-gray-400">共 {data.length} 条，第 {safePage}/{totalPages} 页</p>
                  <div className="flex items-center gap-1.5">
                    <button type="button" className="benefit-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                        <button key={pageNum} type="button" className={`benefit-pagination-btn ${safePage === pageNum ? 'benefit-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                          {pageNum}
                        </button>
                      );
                    })}
                    <button type="button" className="benefit-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default TalentBenefitShell;
