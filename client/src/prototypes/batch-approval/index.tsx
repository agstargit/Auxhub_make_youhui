/**
 * @name 批量核销审核
 * 审核商户发起的批量核销申请，支持逐笔审批，配合人才确认流程。
 * 关联页面：商户批量核销申请页、人才核销确认页
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, RefreshCw, ChevronLeft, ChevronRight,
  X, CheckCircle2, AlertCircle, Clock, Ban,
  Receipt, Store, DollarSign, Users, FileText,
  Eye, ThumbsUp, ThumbsDown, FileSpreadsheet,
  Download, FileSearch, UserCheck, ChevronDown,
  ChevronUp, Filter,
} from 'lucide-react';
import './style.css';

type WriteOffType = 'rent' | 'annual_card' | 'social_security' | 'housing_fund' | 'training';
type BatchStatus = 'pending_approval' | 'in_review' | 'partial' | 'approved' | 'rejected';
type ItemStatus = 'pending_admin' | 'pending_talent' | 'approved' | 'rejected';

interface Material {
  name: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
}

interface BatchItem {
  id: string;
  talentName: string;
  idNumber: string;
  benefitName: string;
  amount: number;
  period: string;
  status: ItemStatus;
  adminRemark: string;
  talentConfirmedAt: string | null;
}

interface BatchApplication {
  id: string;
  batchNo: string;
  merchantName: string;
  writeOffType: WriteOffType;
  itemCount: number;
  totalAmount: number;
  submittedAt: string;
  status: BatchStatus;
  remark: string;
  materials: Material[];
  items: BatchItem[];
}

const WRITE_OFF_TYPE_OPTIONS: { value: WriteOffType | ''; label: string }[] = [
  { value: '', label: '全部核销类型' },
  { value: 'rent', label: '租金核销' },
  { value: 'annual_card', label: '年卡核销' },
  { value: 'social_security', label: '社保核销' },
  { value: 'housing_fund', label: '公积金核销' },
  { value: 'training', label: '培训补贴核销' },
];

const BATCH_STATUS_OPTIONS: { value: BatchStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'pending_approval', label: '待审批' },
  { value: 'in_review', label: '审批中' },
  { value: 'partial', label: '部分通过' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已驳回' },
];

const WRITE_OFF_TYPE_LABEL: Record<WriteOffType, string> = {
  rent: '租金核销',
  annual_card: '年卡核销',
  social_security: '社保核销',
  housing_fund: '公积金核销',
  training: '培训补贴核销',
};

const BATCH_STATUS_LABEL: Record<BatchStatus, string> = {
  pending_approval: '待审批',
  in_review: '审批中',
  partial: '部分通过',
  approved: '已通过',
  rejected: '已驳回',
};

const BATCH_STATUS_ICON: Record<BatchStatus, typeof Clock> = {
  pending_approval: Clock,
  in_review: FileSearch,
  partial: CheckCircle2,
  approved: CheckCircle2,
  rejected: Ban,
};

const ITEM_STATUS_LABEL: Record<ItemStatus, string> = {
  pending_admin: '待审批',
  pending_talent: '待人才确认',
  approved: '已通过',
  rejected: '已驳回',
};

function buildMockItems(count: number, baseAmount: number, prefix: string): BatchItem[] {
  const talents = [
    { name: '张明', id: '320305199203141234' },
    { name: '李芳', id: '320305199508152345' },
    { name: '赵雪', id: '320305199012163456' },
    { name: '陈浩', id: '320305198811174567' },
    { name: '孙莉', id: '320305199303185678' },
    { name: '周涛', id: '320305198605196789' },
    { name: '吴迪', id: '320305199407201234' },
    { name: '黄丽', id: '320305199608212345' },
    { name: '许文', id: '320305199109223456' },
    { name: '何静', id: '320305199312234567' },
    { name: '马丁', id: '320305198710241234' },
    { name: '杨柳', id: '320305199405252345' },
    { name: '唐磊', id: '320305198812261234' },
    { name: '沈冰', id: '320305199007271234' },
    { name: '林峰', id: '320305198609281234' },
    { name: '陈思雨', id: '320305199311291234' },
  ];
  const benefits = ['租房补贴', '交通补贴', '住房补贴', '技能培训补贴', '继续教育补贴', '人才公寓补贴', '创业扶持补贴'];
  const periods = ['2026-06', '2026-05', '2026-04'];

  return Array.from({ length: count }, (_, i) => {
    const t = talents[i % talents.length];
    const statuses: ItemStatus[] = ['pending_admin', 'pending_admin', 'pending_admin', 'pending_talent', 'approved', 'rejected'];
    return {
      id: `${prefix}-item-${i + 1}`,
      talentName: t.name,
      idNumber: t.id,
      benefitName: benefits[i % benefits.length],
      amount: baseAmount + (i % 5) * 500,
      period: periods[i % periods.length],
      status: statuses[i % statuses.length],
      adminRemark: '',
      talentConfirmedAt: statuses[i % statuses.length] === 'approved' ? '2026-06-02 10:30' : null,
    };
  });
}

const MOCK_APPLICATIONS: BatchApplication[] = [
  {
    id: 'BA20260001', batchNo: 'PL20260601001', merchantName: '徐州明芯半导体科技有限公司',
    writeOffType: 'rent', itemCount: 8, totalAmount: 24000,
    submittedAt: '2026-06-01 09:30', status: 'in_review',
    remark: '2026年6月租金批量核销申请，含8名人才',
    materials: [
      { name: '租赁合同', fileName: '租赁合同_明芯半导体.pdf', fileSize: '2.3MB', uploadedAt: '2026-06-01 09:25' },
      { name: '租金发票', fileName: '202606租金发票汇总.pdf', fileSize: '1.8MB', uploadedAt: '2026-06-01 09:26' },
      { name: '人才名单', fileName: '核销人才名单_202606.xlsx', fileSize: '156KB', uploadedAt: '2026-06-01 09:27' },
    ],
    items: buildMockItems(8, 3000, 'BA20260001'),
  },
  {
    id: 'BA20260002', batchNo: 'PL20260531002', merchantName: '贾汪区大泉街道便民服务中心',
    writeOffType: 'annual_card', itemCount: 5, totalAmount: 9600,
    submittedAt: '2026-05-31 14:00', status: 'approved',
    remark: '2026年度年卡批量核销',
    materials: [
      { name: '年卡使用记录', fileName: '年卡使用记录_大泉街道.xlsx', fileSize: '892KB', uploadedAt: '2026-05-31 13:50' },
      { name: '人才名单', fileName: '核销人才名单_2026.xlsx', fileSize: '120KB', uploadedAt: '2026-05-31 13:55' },
    ],
    items: buildMockItems(5, 1920, 'BA20260002').map((i) => ({ ...i, status: 'approved' as const, talentConfirmedAt: '2026-06-02 14:00' })),
  },
  {
    id: 'BA20260003', batchNo: 'PL20260530003', merchantName: '徐州贾汪生物科技有限公司',
    writeOffType: 'social_security', itemCount: 4, totalAmount: 15000,
    submittedAt: '2026-05-30 11:00', status: 'rejected',
    remark: '社保明细有误，已驳回',
    materials: [
      { name: '社保缴纳明细', fileName: '202605社保明细_生物科技.xlsx', fileSize: '1.2MB', uploadedAt: '2026-05-30 10:45' },
      { name: '人才名单', fileName: '核销人才名单_202605.xlsx', fileSize: '98KB', uploadedAt: '2026-05-30 10:50' },
    ],
    items: buildMockItems(4, 3750, 'BA20260003').map((i) => ({ ...i, status: 'rejected' as const, adminRemark: '社保基数与申报不一致' })),
  },
  {
    id: 'BA20260004', batchNo: 'PL20260530004', merchantName: '徐州贾汪职业技术学院',
    writeOffType: 'training', itemCount: 12, totalAmount: 56000,
    submittedAt: '2026-05-30 09:15', status: 'pending_approval',
    remark: '2026年第二季度技能培训补贴批量核销',
    materials: [
      { name: '培训结业证书', fileName: '培训结业证书_第二季度.zip', fileSize: '15.6MB', uploadedAt: '2026-05-30 09:00' },
      { name: '培训签到记录', fileName: '培训签到记录_第二季度.xlsx', fileSize: '3.4MB', uploadedAt: '2026-05-30 09:05' },
      { name: '人才名单', fileName: '核销人才名单_Q2.xlsx', fileSize: '234KB', uploadedAt: '2026-05-30 09:10' },
    ],
    items: buildMockItems(12, 4667, 'BA20260004'),
  },
  {
    id: 'BA20260005', batchNo: 'PL20260529005', merchantName: '贾汪区人才交流服务中心',
    writeOffType: 'housing_fund', itemCount: 3, totalAmount: 7200,
    submittedAt: '2026-05-29 16:30', status: 'partial',
    remark: '2026年5月公积金批量核销',
    materials: [
      { name: '公积金缴纳明细', fileName: '202605公积金明细.xlsx', fileSize: '678KB', uploadedAt: '2026-05-29 16:15' },
      { name: '人才名单', fileName: '核销人才名单_202605.xlsx', fileSize: '85KB', uploadedAt: '2026-05-29 16:20' },
    ],
    items: buildMockItems(3, 2400, 'BA20260005').map((i, idx) => ({
      ...i,
      status: idx === 0 ? 'pending_talent' as const : 'approved' as const,
      talentConfirmedAt: idx === 0 ? null : '2026-06-01 09:00',
    })),
  },
  {
    id: 'BA20260006', batchNo: 'PL20260528006', merchantName: '贾汪区云计算科技有限公司',
    writeOffType: 'rent', itemCount: 6, totalAmount: 12000,
    submittedAt: '2026-05-28 10:00', status: 'in_review',
    remark: '2026年5月租金批量核销申请',
    materials: [
      { name: '租赁合同', fileName: '租赁合同_云计算科技.pdf', fileSize: '1.9MB', uploadedAt: '2026-05-28 09:45' },
      { name: '租金发票', fileName: '202605租金发票.pdf', fileSize: '1.5MB', uploadedAt: '2026-05-28 09:50' },
      { name: '人才名单', fileName: '核销人才名单_202605.xlsx', fileSize: '132KB', uploadedAt: '2026-05-28 09:55' },
    ],
    items: buildMockItems(6, 2000, 'BA20260006'),
  },
  {
    id: 'BA20260007', batchNo: 'PL20260527007', merchantName: '徐州贾汪智能制造有限公司',
    writeOffType: 'annual_card', itemCount: 10, totalAmount: 18000,
    submittedAt: '2026-05-27 14:20', status: 'partial',
    remark: '年卡核销，部分人才待确认',
    materials: [
      { name: '年卡使用记录', fileName: '年卡使用记录_智能制造.xlsx', fileSize: '1.1MB', uploadedAt: '2026-05-27 14:00' },
      { name: '人才名单', fileName: '核销人才名单.xlsx', fileSize: '180KB', uploadedAt: '2026-05-27 14:10' },
    ],
    items: buildMockItems(10, 1800, 'BA20260007').map((i, idx) => ({
      ...i,
      status: idx < 3 ? 'pending_talent' as const : idx < 7 ? 'approved' as const : 'rejected' as const,
      talentConfirmedAt: idx >= 3 && idx < 7 ? '2026-06-01 11:20' : null,
    })),
  },
  {
    id: 'BA20260008', batchNo: 'PL20260526008', merchantName: '贾汪区水利规划设计院',
    writeOffType: 'social_security', itemCount: 4, totalAmount: 12000,
    submittedAt: '2026-05-26 09:00', status: 'approved',
    remark: '2026年5月社保批量核销',
    materials: [
      { name: '社保缴纳明细', fileName: '202605社保明细_水利设计院.xlsx', fileSize: '980KB', uploadedAt: '2026-05-26 08:40' },
      { name: '人才名单', fileName: '核销人才名单_202605.xlsx', fileSize: '95KB', uploadedAt: '2026-05-26 08:45' },
    ],
    items: buildMockItems(4, 3000, 'BA20260008').map((i) => ({ ...i, status: 'approved' as const, talentConfirmedAt: '2026-05-28 16:00' })),
  },
];

function BatchStatusBadge({ status }: { status: BatchStatus }) {
  const Icon = BATCH_STATUS_ICON[status];
  return (
    <span className={`batch-approval-badge batch-approval-badge--${status}`}>
      <Icon size={12} />
      {BATCH_STATUS_LABEL[status]}
    </span>
  );
}

function ItemStatusBadge({ status }: { status: ItemStatus }) {
  const colors: Record<ItemStatus, string> = {
    pending_admin: 'badge-pending',
    pending_talent: 'badge-talent',
    approved: 'badge-approved',
    rejected: 'badge-rejected',
  };
  const icons: Record<ItemStatus, typeof Clock> = {
    pending_admin: Clock,
    pending_talent: UserCheck,
    approved: CheckCircle2,
    rejected: Ban,
  };
  const Icon = icons[status];
  return (
    <span className={`batch-approval-item-badge ${colors[status]}`}>
      <Icon size={12} />
      {ITEM_STATUS_LABEL[status]}
    </span>
  );
}

function TypeBadge({ type }: { type: WriteOffType }) {
  const colors: Record<WriteOffType, string> = {
    rent: 'type-rent',
    annual_card: 'type-annual',
    social_security: 'type-social',
    housing_fund: 'type-fund',
    training: 'type-training',
  };
  return (
    <span className={`batch-approval-type-badge ${colors[type]}`}>
      {WRITE_OFF_TYPE_LABEL[type]}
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
    <div className={`batch-approval-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function ItemActionModal({
  items,
  onConfirm,
  onCancel,
}: {
  items: BatchItem[];
  onConfirm: (approved: boolean, itemIds: string[], reason: string) => void;
  onCancel: () => void;
}) {
  const [action, setAction] = useState<'approve' | 'reject'>('approve');
  const [reason, setReason] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(items.filter((i) => i.status === 'pending_admin').map((i) => i.id));
  const pendingItems = items.filter((i) => i.status === 'pending_admin');

  const toggleItem = (id: string) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const toggleAll = () => {
    if (selectedIds.length === pendingItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(pendingItems.map((i) => i.id));
    }
  };

  return (
    <div className="batch-approval-modal-overlay" onClick={onCancel}>
      <div className="batch-approval-modal-content bg-white rounded-xl shadow-2xl max-w-xl w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">
            {action === 'approve' ? '批量通过核销明细' : '批量驳回核销明细'}
          </h3>
          <button type="button" onClick={onCancel} className="p-1 rounded hover:bg-gray-100" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
            <X size={18} className="text-gray-400" />
          </button>
        </div>
        <div className="px-6 py-4 space-y-4 max-h-80 overflow-y-auto">
          <div className="flex gap-3">
            <button
              type="button"
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${action === 'approve' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-gray-50 text-gray-600 border border-gray-200 hover:border-emerald-200'}`}
              onClick={() => setAction('approve')}
              style={{ border: action === 'approve' ? 'none' : undefined }}
            >
              <ThumbsUp size={14} className="inline mr-1.5" />
              通过
            </button>
            <button
              type="button"
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${action === 'reject' ? 'bg-red-500 text-white shadow-sm' : 'bg-gray-50 text-gray-600 border border-gray-200 hover:border-red-200'}`}
              onClick={() => setAction('reject')}
              style={{ border: action === 'reject' ? 'none' : undefined }}
            >
              <ThumbsDown size={14} className="inline mr-1.5" />
              驳回
            </button>
          </div>
          {pendingItems.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <label className="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer">
                  <input type="checkbox" checked={selectedIds.length === pendingItems.length} onChange={toggleAll} />
                  全选
                </label>
                <span className="text-xs text-gray-400">已选 {selectedIds.length}/{pendingItems.length} 条</span>
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {pendingItems.map((item) => (
                  <label key={item.id} className={`flex items-center gap-3 px-3 py-2 rounded-lg border cursor-pointer transition-colors ${selectedIds.includes(item.id) ? 'border-emerald-200 bg-emerald-50/50' : 'border-gray-100 hover:border-gray-200 bg-gray-50/30'}`}>
                    <input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleItem(item.id)} />
                    <div className="flex-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-800">{item.talentName}</span>
                      <span className="text-gray-500">{item.benefitName}</span>
                      <span className="font-mono text-gray-600">¥{item.amount.toLocaleString()}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}
          {action === 'reject' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">驳回原因 <span className="text-red-400">*</span></label>
              <textarea
                className="batch-approval-textarea"
                rows={3}
                placeholder="请填写驳回原因，便于商户了解修改"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-xl">
          <button type="button" className="batch-approval-btn" onClick={onCancel}>取消</button>
          <button
            type="button"
            className={`batch-approval-btn ${action === 'approve' ? 'batch-approval-btn--primary' : 'batch-approval-btn--danger'}`}
            disabled={selectedIds.length === 0 || (action === 'reject' && !reason.trim())}
            onClick={() => onConfirm(action === 'approve', selectedIds, reason)}
          >
            {action === 'approve' ? `通过（${selectedIds.length}条）` : '确认驳回'}
          </button>
        </div>
      </div>
    </div>
  );
}

function BatchApprovalShell() {
  const [applications, setApplications] = useState<BatchApplication[]>(MOCK_APPLICATIONS);
  const [filterStatus, setFilterStatus] = useState<BatchStatus | ''>('');
  const [filterType, setFilterType] = useState<WriteOffType | ''>('');
  const [searchMerchant, setSearchMerchant] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [actionTarget, setActionTarget] = useState<string | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const handleItemAction = (batchId: string, approved: boolean, itemIds: string[], reason: string) => {
    setApplications((prev) =>
      prev.map((b) => {
        if (b.id !== batchId) return b;
        const newItems = b.items.map((item) => {
          if (!itemIds.includes(item.id)) return item;
          if (approved) return { ...item, status: 'pending_talent' as const, adminRemark: '' };
          return { ...item, status: 'rejected' as const, adminRemark: reason };
        });
        const pendingCount = newItems.filter((i) => i.status === 'pending_admin').length;
        const approvedCount = newItems.filter((i) => i.status === 'approved').length;
        const rejectedCount = newItems.filter((i) => i.status === 'rejected').length;
        const talentPendingCount = newItems.filter((i) => i.status === 'pending_talent').length;
        let newStatus: BatchStatus;
        if (pendingCount > 0) {
          newStatus = 'in_review';
        } else if (talentPendingCount > 0 && approvedCount > 0) {
          newStatus = 'partial';
        } else if (rejectedCount === newItems.length) {
          newStatus = 'rejected';
        } else if (approvedCount + talentPendingCount === newItems.length) {
          newStatus = 'partial';
        } else {
          newStatus = 'approved';
        }
        return { ...b, items: newItems, status: newStatus };
      })
    );
    setActionTarget(null);
    showToast(approved ? `已通过 ${itemIds.length} 条核销明细` : `已驳回 ${itemIds.length} 条核销明细`, 'success');
  };

  const getDerivedStatus = useCallback((items: BatchItem[]): { label: string; count: number }[] => {
    const pending = items.filter((i) => i.status === 'pending_admin').length;
    const talent = items.filter((i) => i.status === 'pending_talent').length;
    const approved = items.filter((i) => i.status === 'approved').length;
    const rejected = items.filter((i) => i.status === 'rejected').length;
    return [
      { label: '待审批', count: pending },
      { label: '待人才确认', count: talent },
      { label: '已通过', count: approved },
      { label: '已驳回', count: rejected },
    ];
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      if (filterStatus && a.status !== filterStatus) return false;
      if (filterType && a.writeOffType !== filterType) return false;
      if (searchMerchant.trim() && !a.merchantName.toLowerCase().includes(searchMerchant.trim().toLowerCase())) return false;
      if (dateFrom && a.submittedAt.slice(0, 10) < dateFrom) return false;
      if (dateTo && a.submittedAt.slice(0, 10) > dateTo) return false;
      return true;
    });
  }, [applications, filterStatus, filterType, searchMerchant, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const stats = useMemo(() => {
    const total = applications.length;
    const totalAmount = applications.reduce((s, a) => s + a.totalAmount, 0);
    const pendingCount = applications.filter((a) => a.status === 'pending_approval' || a.status === 'in_review').length;
    const approvedCount = applications.filter((a) => a.status === 'approved' || a.status === 'partial').length;
    const rejectedCount = applications.filter((a) => a.status === 'rejected').length;
    return { total, totalAmount, pendingCount, approvedCount, rejectedCount };
  }, [applications]);

  const formatAmount = (n: number) => `¥${n.toLocaleString()}`;

  const handleRefresh = () => showToast('数据已刷新', 'success');

  const detailApp = detailId ? applications.find((a) => a.id === detailId) ?? null : null;

  return (
    <div className="batch-approval-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {actionTarget && detailApp && (
        <ItemActionModal
          items={detailApp.items}
          onConfirm={(approved, itemIds, reason) => handleItemAction(actionTarget, approved, itemIds, reason)}
          onCancel={() => setActionTarget(null)}
        />
      )}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
              <FileSpreadsheet size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">批量核销审核</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 权益核销 / 批量核销审核</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: '申请总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Receipt },
            { label: '申请总金额', value: formatAmount(stats.totalAmount), color: 'text-emerald-600', bg: 'bg-emerald-50', icon: DollarSign },
            { label: '待审批 / 审批中', value: stats.pendingCount, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
            { label: '已通过 / 部分通过', value: stats.approvedCount, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
            { label: '已驳回', value: stats.rejectedCount, color: 'text-red-600', bg: 'bg-red-50', icon: Ban },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`batch-approval-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`batch-approval-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="batch-approval-filter-input" placeholder="搜索商户名称" value={searchMerchant} onChange={(e) => { setSearchMerchant(e.target.value); resetPage(); }} />
            </div>
            <div className="relative">
              <Receipt size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="date" className="batch-approval-filter-input batch-approval-filter-input--date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); resetPage(); }} title="开始日期" />
            </div>
            <span className="text-gray-300 text-sm">—</span>
            <input type="date" className="batch-approval-filter-input batch-approval-filter-input--date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); resetPage(); }} title="结束日期" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Filter size={15} className="text-gray-400" />
            <select className="batch-approval-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as BatchStatus | ''); resetPage(); }}>
              {BATCH_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select className="batch-approval-form-select w-auto text-sm" value={filterType} onChange={(e) => { setFilterType(e.target.value as WriteOffType | ''); resetPage(); }}>
              {WRITE_OFF_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <div className="flex-1" />
            <button type="button" className="batch-approval-btn" onClick={handleRefresh}>
              <RefreshCw size={14} />
              刷新
            </button>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {detailId && detailApp ? (
            /* ── Detail View ── */
            <div>
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                <button type="button" className="batch-approval-btn flex items-center gap-1.5" onClick={() => setDetailId(null)}>
                  <ChevronLeft size={14} />
                  返回列表
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">申请编号：</span>
                  <span className="text-sm font-mono font-medium">{detailApp.batchNo}</span>
                  <BatchStatusBadge status={detailApp.status} />
                </div>
              </div>

              <div className="px-6 py-5 space-y-6">
                {/* Application Info */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-100">
                    <p className="text-gray-400 text-xs mb-0.5">商户名称</p>
                    <p className="font-medium">{detailApp.merchantName}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-100">
                    <p className="text-gray-400 text-xs mb-0.5">核销类型</p>
                    <TypeBadge type={detailApp.writeOffType} />
                  </div>
                  <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-100">
                    <p className="text-gray-400 text-xs mb-0.5">核销明细数</p>
                    <p className="font-medium">{detailApp.itemCount} 条</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-100">
                    <p className="text-gray-400 text-xs mb-0.5">申请总金额</p>
                    <p className="font-semibold text-emerald-600">{formatAmount(detailApp.totalAmount)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-100">
                    <p className="text-gray-400 text-xs mb-0.5">提交时间</p>
                    <p className="font-mono text-gray-700">{detailApp.submittedAt}</p>
                  </div>
                </div>

                {/* Status Pipeline */}
                <div>
                  <p className="text-xs font-medium text-gray-400 mb-2.5">处理进度</p>
                  <div className="flex items-center gap-1">
                    {getDerivedStatus(detailApp.items).filter((s) => s.count > 0).map((s, i, arr) => (
                      <React.Fragment key={s.label}>
                        {i > 0 && <div className="flex-1 h-px bg-gray-200 mx-1" />}
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                          s.label === '待审批' ? 'bg-amber-50 text-amber-700' :
                          s.label === '待人才确认' ? 'bg-blue-50 text-blue-700' :
                          s.label === '已通过' ? 'bg-emerald-50 text-emerald-700' :
                          'bg-red-50 text-red-700'
                        }`}>
                          {s.label}
                          <span className="font-bold">{s.count}</span>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Materials */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <FileText size={14} className="text-gray-400" />
                    <p className="text-xs font-semibold text-gray-700">核销材料清单</p>
                  </div>
                  <div className="space-y-2">
                    {detailApp.materials.map((m, i) => (
                      <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3 border border-gray-100">
                        <div className="flex items-center gap-3">
                          <FileText size={16} className="text-gray-400" />
                          <div>
                            <p className="text-sm font-medium text-gray-800">{m.name}</p>
                            <p className="text-xs text-gray-400">{m.fileName} · {m.fileSize}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">{m.uploadedAt}</span>
                          <button type="button" className="batch-approval-icon-btn" title="下载" onClick={() => showToast(`正在下载：${m.fileName}`, 'success')}>
                            <Download size={14} />
                          </button>
                          <button type="button" className="batch-approval-icon-btn" title="预览" onClick={() => showToast(`正在预览：${m.fileName}`, 'success')}>
                            <Eye size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Remark */}
                {detailApp.remark && (
                  <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-100">
                    <p className="text-xs text-gray-400 mb-0.5">申请说明</p>
                    <p className="text-sm text-gray-700">{detailApp.remark}</p>
                  </div>
                )}

                {/* Items Table */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Users size={14} className="text-gray-400" />
                      <p className="text-xs font-semibold text-gray-700">核销明细（{detailApp.items.length}条）</p>
                    </div>
                    {detailApp.items.some((i) => i.status === 'pending_admin') && (
                      <button type="button" className="batch-approval-btn batch-approval-btn--primary" onClick={() => setActionTarget(detailApp.id)}>
                        <ThumbsUp size={14} />
                        批量处理
                      </button>
                    )}
                  </div>
                  <div className="batch-approval-table-wrap border border-gray-200 rounded-lg">
                    <table>
                      <thead>
                        <tr>
                          <th>人才姓名</th>
                          <th>身份证号</th>
                          <th>权益项目</th>
                          <th className="text-right">金额</th>
                          <th>所属期</th>
                          <th>审批状态</th>
                          <th>人才确认</th>
                          <th>操作备注</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detailApp.items.map((item) => (
                          <tr key={item.id}>
                            <td className="text-sm font-medium">{item.talentName}</td>
                            <td className="text-xs font-mono text-gray-500">{item.idNumber.slice(0, 6)}********{item.idNumber.slice(-4)}</td>
                            <td className="text-sm text-gray-600">{item.benefitName}</td>
                            <td className="text-sm font-mono text-right">{formatAmount(item.amount)}</td>
                            <td className="text-sm text-gray-500 font-mono">{item.period}</td>
                            <td><ItemStatusBadge status={item.status} /></td>
                            <td className="text-sm text-gray-500">
                              {item.status === 'approved' && item.talentConfirmedAt ? (
                                <span className="text-emerald-600 text-xs flex items-center gap-1">
                                  <CheckCircle2 size={12} />
                                  {item.talentConfirmedAt}
                                </span>
                              ) : item.status === 'pending_talent' ? (
                                <span className="text-blue-600 text-xs flex items-center gap-1">
                                  <Clock size={12} />
                                  待确认
                                </span>
                              ) : (
                                <span className="text-gray-300">—</span>
                              )}
                            </td>
                            <td className="text-xs text-gray-400 max-w-[120px] truncate" title={item.adminRemark}>{item.adminRemark || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ── List View ── */
            <div>
              <div className="batch-approval-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>申请编号</th>
                      <th>商户名称</th>
                      <th>核销类型</th>
                      <th className="text-right">明细数</th>
                      <th className="text-right">金额</th>
                      <th>提交时间</th>
                      <th>状态</th>
                      <th className="text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center py-16 text-gray-400">
                          <Search size={32} className="mx-auto mb-3 opacity-40" />
                          <p>暂无符合条件的批量核销申请</p>
                          <p className="text-xs mt-1">试试调整筛选条件</p>
                        </td>
                      </tr>
                    ) : (
                      paged.map((app) => (
                        <tr key={app.id}>
                          <td className="font-mono text-xs text-gray-500">{app.batchNo}</td>
                          <td className="text-sm max-w-[180px] truncate" title={app.merchantName}>{app.merchantName}</td>
                          <td><TypeBadge type={app.writeOffType} /></td>
                          <td className="text-sm font-mono text-right">{app.itemCount}</td>
                          <td className="text-sm font-mono text-right font-medium text-gray-900">{formatAmount(app.totalAmount)}</td>
                          <td className="text-sm text-gray-500 font-mono">{app.submittedAt}</td>
                          <td><BatchStatusBadge status={app.status} /></td>
                          <td>
                            <div className="flex items-center justify-center gap-1.5">
                              <button type="button" className="batch-approval-icon-btn" title="查看详情" onClick={() => setDetailId(app.id)}>
                                <Eye size={14} />
                              </button>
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
                    <button type="button" className="batch-approval-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                        <button key={pageNum} type="button" className={`batch-approval-pagination-btn ${safePage === pageNum ? 'batch-approval-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                          {pageNum}
                        </button>
                      );
                    })}
                    <button type="button" className="batch-approval-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default BatchApprovalShell;
