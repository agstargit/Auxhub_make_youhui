/**
 * @name 人才优惠券管理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Download, Upload, Search, ChevronDown, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, CheckCircle2, AlertCircle, RefreshCw, FileText,
  Filter, DollarSign, Home, Key, Zap,
} from 'lucide-react';
import './style.css';

type CouponStatus = 'approved' | 'distributed' | 'used' | 'expired' | 'voided';
type CouponType = 'consumption' | 'housing' | 'rental' | 'tech_innovation';

interface Coupon {
  id: string;
  type: CouponType;
  status: CouponStatus;
  amount: number;
  threshold: number;
  merchant: string;
  validFrom: string;
  validTo: string;
  talentName: string;
  talentIdNumber: string;
  createdAt: string;
  remark: string;
}

const STATUS_OPTIONS: { value: CouponStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'approved', label: '已审核' },
  { value: 'distributed', label: '已发放' },
  { value: 'used', label: '已使用' },
  { value: 'expired', label: '已过期' },
  { value: 'voided', label: '已作废' },
];

const TYPE_OPTIONS: { value: CouponType | ''; label: string }[] = [
  { value: '', label: '全部类型' },
  { value: 'consumption', label: '消费券' },
  { value: 'housing', label: '购房券' },
  { value: 'rental', label: '租房券' },
  { value: 'tech_innovation', label: '科技创新券' },
];

const STATUS_LABEL: Record<CouponStatus, string> = {
  approved: '已审核',
  distributed: '已发放',
  used: '已使用',
  expired: '已过期',
  voided: '已作废',
};

const TYPE_LABEL: Record<CouponType, string> = {
  consumption: '消费券',
  housing: '购房券',
  rental: '租房券',
  tech_innovation: '科技创新券',
};

const TYPE_ICON: Record<CouponType, typeof DollarSign> = {
  consumption: DollarSign,
  housing: Home,
  rental: Key,
  tech_innovation: Zap,
};

const INITIAL_COUPONS: Coupon[] = [
  { id: 'C20260001', type: 'consumption', status: 'approved', amount: 500, threshold: 2000, merchant: '华润万家、永辉超市', validFrom: '2026-01-01', validTo: '2026-06-30', talentName: '张明', talentIdNumber: '320101199001011234', createdAt: '2025-12-15', remark: '春节消费补贴' },
  { id: 'C20260002', type: 'housing', status: 'distributed', amount: 50000, threshold: 200000, merchant: '万科地产、碧桂园', validFrom: '2026-02-01', validTo: '2026-12-31', talentName: '李芳', talentIdNumber: '320102198805152345', createdAt: '2026-01-10', remark: '高层次人才购房补贴' },
  { id: 'C20260003', type: 'rental', status: 'used', amount: 1500, threshold: 0, merchant: '自如、贝壳租房', validFrom: '2026-01-01', validTo: '2026-03-31', talentName: '王强', talentIdNumber: '320103199212033456', createdAt: '2025-12-20', remark: '新引进人才租房补贴' },
  { id: 'C20260004', type: 'tech_innovation', status: 'approved', amount: 10000, threshold: 50000, merchant: '指定科研仪器平台', validFrom: '2026-03-01', validTo: '2026-09-30', talentName: '赵雪', talentIdNumber: '320104198907214567', createdAt: '2026-02-01', remark: '科技创新项目启动支持' },
  { id: 'C20260005', type: 'consumption', status: 'expired', amount: 300, threshold: 1000, merchant: '美团、饿了么', validFrom: '2025-10-01', validTo: '2025-12-31', talentName: '陈浩', talentIdNumber: '320105199103115678', createdAt: '2025-09-15', remark: '' },
  { id: 'C20260006', type: 'consumption', status: 'voided', amount: 200, threshold: 500, merchant: '星巴克、瑞幸', validFrom: '2025-11-01', validTo: '2026-02-28', talentName: '孙莉', talentIdNumber: '320106199406256789', createdAt: '2025-10-10', remark: '重复发放已作废' },
  { id: 'C20260007', type: 'housing', status: 'approved', amount: 80000, threshold: 300000, merchant: '保利地产、中海地产', validFrom: '2026-04-01', validTo: '2027-03-31', talentName: '周涛', talentIdNumber: '320107198711187890', createdAt: '2026-03-01', remark: '博士人才购房专项' },
  { id: 'C20260008', type: 'rental', status: 'distributed', amount: 2000, threshold: 0, merchant: '我爱我家、链家', validFrom: '2026-03-01', validTo: '2026-08-31', talentName: '吴迪', talentIdNumber: '320108199508129012', createdAt: '2026-02-15', remark: '' },
  { id: 'C20260009', type: 'tech_innovation', status: 'used', amount: 20000, threshold: 100000, merchant: '省级重点实验室', validFrom: '2025-06-01', validTo: '2026-05-31', talentName: '郑明', talentIdNumber: '320109199211229123', createdAt: '2025-05-10', remark: '已结题验收' },
  { id: 'C20260010', type: 'consumption', status: 'distributed', amount: 800, threshold: 3000, merchant: '京东、天猫', validFrom: '2026-04-01', validTo: '2026-09-30', talentName: '黄丽', talentIdNumber: '320110199307159234', createdAt: '2026-03-15', remark: '人才慰问消费券' },
  { id: 'C20260011', type: 'housing', status: 'expired', amount: 30000, threshold: 150000, merchant: '龙湖地产、华润置地', validFrom: '2025-01-01', validTo: '2025-12-31', talentName: '许文', talentIdNumber: '320111198605209345', createdAt: '2024-12-01', remark: '' },
  { id: 'C20260012', type: 'rental', status: 'voided', amount: 1000, threshold: 0, merchant: '蛋壳公寓、自如', validFrom: '2025-07-01', validTo: '2025-12-31', talentName: '何静', talentIdNumber: '320112199803129456', createdAt: '2025-06-10', remark: '供应商变更已作废' },
  { id: 'C20260013', type: 'tech_innovation', status: 'distributed', amount: 15000, threshold: 80000, merchant: '国家级孵化器', validFrom: '2026-05-01', validTo: '2027-04-30', talentName: '马丁', talentIdNumber: '320113199009185678', createdAt: '2026-04-01', remark: '重点研发项目配套' },
  { id: 'C20260014', type: 'consumption', status: 'approved', amount: 1000, threshold: 5000, merchant: '盒马、山姆会员店', validFrom: '2026-06-01', validTo: '2026-11-30', talentName: '杨柳', talentIdNumber: '320114199211249012', createdAt: '2026-05-01', remark: '端午节日补贴' },
  { id: 'C20260015', type: 'rental', status: 'used', amount: 1800, threshold: 0, merchant: '贝壳租房、自如', validFrom: '2026-01-01', validTo: '2026-06-30', talentName: '唐磊', talentIdNumber: '320115199507159123', createdAt: '2025-12-25', remark: '已使用完毕' },
  { id: 'C20260016', type: 'housing', status: 'distributed', amount: 60000, threshold: 250000, merchant: '招商蛇口、绿城中国', validFrom: '2026-05-01', validTo: '2027-04-30', talentName: '沈冰', talentIdNumber: '320116198803279234', createdAt: '2026-04-10', remark: '引进人才安家补贴' },
];

function formatCurrency(n: number): string {
  return n.toLocaleString('zh-CN');
}

function StatusBadge({ status }: { status: CouponStatus }) {
  return (
    <span className={`coupon-status-badge coupon-status-badge--${status}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function TypeBadge({ type }: { type: CouponType }) {
  const Icon = TYPE_ICON[type];
  return (
    <span className={`coupon-type-badge coupon-type-badge--${type}`}>
      <Icon size={13} />
      {TYPE_LABEL[type]}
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
    <div className={`coupon-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function nextId(coupons: Coupon[]): string {
  const maxNum = coupons.reduce((max, c) => {
    const n = parseInt(c.id.replace('C2026', ''), 10);
    return n > max ? n : max;
  }, 0);
  return `C2026${String(maxNum + 1).padStart(4, '0')}`;
}

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

interface FormData {
  type: CouponType;
  amount: string;
  threshold: string;
  merchant: string;
  validFrom: string;
  validTo: string;
  talentName: string;
  talentIdNumber: string;
  remark: string;
}

const emptyForm: FormData = {
  type: 'consumption',
  amount: '',
  threshold: '',
  merchant: '',
  validFrom: generateDate(0),
  validTo: generateDate(180),
  talentName: '',
  talentIdNumber: '',
  remark: '',
};

function CouponFormModal({
  editing,
  initial,
  onSave,
  onClose,
}: {
  editing: Coupon | null;
  initial: FormData;
  onSave: (data: FormData) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<FormData>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const validate = useCallback((): boolean => {
    const errs: Partial<Record<keyof FormData, string>> = {};
    if (!form.amount || Number(form.amount) <= 0) errs.amount = '请输入有效金额';
    if (form.threshold && Number(form.threshold) < 0) errs.threshold = '门槛不能为负';
    if (!form.merchant.trim()) errs.merchant = '请输入可用商户';
    if (!form.validFrom) errs.validFrom = '请选择开始日期';
    if (!form.validTo) errs.validTo = '请选择结束日期';
    if (!form.talentName.trim()) errs.talentName = '请输入人才姓名';
    if (!form.talentIdNumber.trim()) errs.talentIdNumber = '请输入身份证号';
    else if (!/^\d{17}[\dXx]$/.test(form.talentIdNumber.trim())) errs.talentIdNumber = '身份证号格式不正确（18位）';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [form]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSave(form);
  };

  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  return (
    <div className="coupon-modal-overlay" onClick={onClose}>
      <div className="coupon-modal-content bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑优惠券' : '新增优惠券'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">优惠券类型</label>
              <select className="coupon-form-select" value={form.type} onChange={set('type')}>
                {TYPE_OPTIONS.filter((o) => o.value !== '').map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">状态</label>
              <input className="coupon-form-input bg-gray-50 text-gray-500" value={editing ? STATUS_LABEL[editing.status] : '新建'} disabled />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">券面金额（元）</label>
              <input className="coupon-form-input" type="number" min="0" placeholder="请输入金额" value={form.amount} onChange={set('amount')} />
              {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">使用门槛（元）</label>
              <input className="coupon-form-input" type="number" min="0" placeholder="满多少可用，0 表示无门槛" value={form.threshold} onChange={set('threshold')} />
              {errors.threshold && <p className="text-red-500 text-xs mt-1">{errors.threshold}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">可用商户</label>
              <input className="coupon-form-input" placeholder="多个商户用中文逗号分隔" value={form.merchant} onChange={set('merchant')} />
              {errors.merchant && <p className="text-red-500 text-xs mt-1">{errors.merchant}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">有效期开始</label>
              <input className="coupon-form-input" type="date" value={form.validFrom} onChange={set('validFrom')} />
              {errors.validFrom && <p className="text-red-500 text-xs mt-1">{errors.validFrom}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">有效期结束</label>
              <input className="coupon-form-input" type="date" value={form.validTo} onChange={set('validTo')} />
              {errors.validTo && <p className="text-red-500 text-xs mt-1">{errors.validTo}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">人才姓名</label>
              <input className="coupon-form-input" placeholder="请输入人才姓名" value={form.talentName} onChange={set('talentName')} />
              {errors.talentName && <p className="text-red-500 text-xs mt-1">{errors.talentName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">身份证号码</label>
              <input className="coupon-form-input" placeholder="18 位身份证号" maxLength={18} value={form.talentIdNumber} onChange={set('talentIdNumber')} />
              {errors.talentIdNumber && <p className="text-red-500 text-xs mt-1">{errors.talentIdNumber}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
              <textarea className="coupon-form-input" rows={2} placeholder="选填" value={form.remark} onChange={set('remark')} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="coupon-action-btn" onClick={onClose}>取消</button>
            <button type="submit" className="coupon-action-btn coupon-action-btn--primary">
              {editing ? '保存修改' : '创建优惠券'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ImportModal({
  onImport,
  onClose,
}: {
  onImport: (records: Partial<Coupon>[]) => void;
  onClose: () => void;
}) {
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      // parse CSV or Excel - here we simulate with a timeout
      setTimeout(() => {
        const demo: Partial<Coupon>[] = [
          { type: 'consumption', amount: 500, threshold: 2000, merchant: '示例商户', validFrom: generateDate(0), validTo: generateDate(180), talentName: '导入示例', talentIdNumber: '110101199001011234', remark: '批量导入' },
        ];
        onImport(demo);
      }, 800);
    }
  };

  const handleDownloadTemplate = () => {
    const headers = ['类型(consumption/housing/rental/tech_innovation)', '金额', '使用门槛', '可用商户', '有效期开始', '有效期结束', '人才姓名', '身份证号', '备注'];
    const sample = ['consumption', '500', '2000', '示例商户', '2026-01-01', '2026-06-30', '张三', '110101199001011234', '示例数据'];
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + sample.join(',') + '\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '优惠券导入模板.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="coupon-modal-overlay" onClick={onClose}>
      <div className="coupon-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">导入优惠券</h2>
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
            <button type="button" className="coupon-action-btn" onClick={handleDownloadTemplate}>
              <Download size={14} />
              下载模板
            </button>
          </div>

          <label className="coupon-import-zone block cursor-pointer">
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
              <li>类型字段填写：consumption / housing / rental / tech_innovation</li>
              <li>身份证号须为 18 位，导入时会校验格式</li>
              <li>批量导入最大支持 500 条记录</li>
            </ul>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="coupon-action-btn" onClick={onClose}>取消</button>
          <button type="button" className="coupon-action-btn coupon-action-btn--primary" disabled={!fileName}>
            <Upload size={14} />
            导入
          </button>
        </div>
      </div>
    </div>
  );
}

function CouponManageShell({ hideHeader }: { hideHeader?: boolean }) {
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [filterStatus, setFilterStatus] = useState<CouponStatus | ''>('');
  const [filterType, setFilterType] = useState<CouponType | ''>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return coupons.filter((c) => {
      if (filterStatus && c.status !== filterStatus) return false;
      if (filterType && c.type !== filterType) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!c.talentName.toLowerCase().includes(q) && !c.talentIdNumber.includes(q) && !c.id.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [coupons, filterStatus, filterType, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const handleSave = (data: FormData) => {
    if (editing) {
      setCoupons((prev) =>
        prev.map((c) => c.id === editing.id ? { ...c, ...data, amount: Number(data.amount), threshold: Number(data.threshold || '0') } : c)
      );
      showToast('优惠券已更新', 'success');
    } else {
      const newCoupon: Coupon = {
        id: nextId(coupons),
        type: data.type,
        status: 'approved',
        amount: Number(data.amount),
        threshold: Number(data.threshold || '0'),
        merchant: data.merchant,
        validFrom: data.validFrom,
        validTo: data.validTo,
        talentName: data.talentName,
        talentIdNumber: data.talentIdNumber,
        createdAt: generateDate(0),
        remark: data.remark,
      };
      setCoupons((prev) => [newCoupon, ...prev]);
      showToast('优惠券已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
    resetPage();
  };

  const handleImport = (records: Partial<Coupon>[]) => {
    const imported: Coupon[] = records.map((r, i) => ({
      id: nextId(coupons) + String(i).padStart(2, '0'),
      type: r.type as CouponType,
      status: 'approved' as CouponStatus,
      amount: r.amount ?? 0,
      threshold: r.threshold ?? 0,
      merchant: r.merchant ?? '',
      validFrom: r.validFrom ?? generateDate(0),
      validTo: r.validTo ?? generateDate(180),
      talentName: r.talentName ?? '',
      talentIdNumber: r.talentIdNumber ?? '',
      createdAt: generateDate(0),
      remark: r.remark ?? '',
    }));
    setCoupons((prev) => [...imported, ...prev]);
    setShowImport(false);
    showToast(`成功导入 ${imported.length} 条优惠券`, 'success');
    resetPage();
  };

  const handleDelete = (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    showToast('优惠券已删除', 'success');
  };

  const handleStatusChange = (id: string, newStatus: CouponStatus) => {
    setCoupons((prev) => prev.map((c) => c.id === id ? { ...c, status: newStatus } : c));
    setOpenMenuId(null);
    showToast(`状态已变更为「${STATUS_LABEL[newStatus]}」`, 'success');
  };

  const handleEdit = (coupon: Coupon) => {
    setEditing(coupon);
    setShowForm(true);
  };

  const handleCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleRefresh = () => {
    showToast('数据已刷新', 'success');
  };

  const stats = useMemo(() => {
    const total = coupons.length;
    const approved = coupons.filter((c) => c.status === 'approved').length;
    const distributed = coupons.filter((c) => c.status === 'distributed').length;
    const used = coupons.filter((c) => c.status === 'used').length;
    const expired = coupons.filter((c) => c.status === 'expired').length;
    const voided = coupons.filter((c) => c.status === 'voided').length;
    return { total, approved, distributed, used, expired, voided };
  }, [coupons]);

  return (
    <div className="coupon-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <CouponFormModal
          editing={editing}
          initial={editing ? {
            type: editing.type,
            amount: String(editing.amount),
            threshold: String(editing.threshold),
            merchant: editing.merchant,
            validFrom: editing.validFrom,
            validTo: editing.validTo,
            talentName: editing.talentName,
            talentIdNumber: editing.talentIdNumber,
            remark: editing.remark,
          } : emptyForm}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      {showImport && <ImportModal onImport={handleImport} onClose={() => setShowImport(false)} />}

      {!hideHeader && (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <DollarSign size={18} className="text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">人才优惠券管理</h1>
                <p className="text-xs text-gray-400">人才补贴系统 / 优惠券管理</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              系统运行中
            </div>
          </div>
        </header>
      )}

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: '优惠券总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', filter: '' as CouponStatus | '', ring: 'ring-gray-400' },
            { label: '已审核', value: stats.approved, color: 'text-emerald-600', bg: 'bg-emerald-50', filter: 'approved' as CouponStatus, ring: 'ring-emerald-400' },
            { label: '已发放', value: stats.distributed, color: 'text-blue-600', bg: 'bg-blue-50', filter: 'distributed' as CouponStatus, ring: 'ring-blue-400' },
            { label: '已使用', value: stats.used, color: 'text-gray-600', bg: 'bg-gray-50', filter: 'used' as CouponStatus, ring: 'ring-gray-400' },
            { label: '已过期', value: stats.expired, color: 'text-amber-600', bg: 'bg-amber-50', filter: 'expired' as CouponStatus, ring: 'ring-amber-400' },
            { label: '已作废', value: stats.voided, color: 'text-red-600', bg: 'bg-red-50', filter: 'voided' as CouponStatus, ring: 'ring-red-400' },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`coupon-stat-card rounded-xl p-4 ${stat.bg} cursor-pointer transition-shadow hover:shadow-md ${filterStatus === stat.filter ? `ring-2 ${stat.ring}` : 'border border-gray-100'}`}
              onClick={() => { setFilterStatus(stat.filter); setFilterType(''); resetPage(); }}
            >
              <p className="text-xs font-medium text-gray-400 mb-1">{stat.label}</p>
              <p className={`coupon-stat-value ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </section>

        {/* Filter + Action Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="coupon-filter-input" placeholder="搜索姓名 / 身份证 / 编号" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={15} className="text-gray-400" />
              <select className="coupon-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as CouponStatus | ''); resetPage(); }}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="coupon-form-select w-auto text-sm" value={filterType} onChange={(e) => { setFilterType(e.target.value as CouponType | ''); resetPage(); }}>
                {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="coupon-action-btn" onClick={handleRefresh}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="coupon-action-btn" onClick={() => setShowImport(true)}>
              <Upload size={14} />
              导入
            </button>
            <button type="button" className="coupon-action-btn coupon-action-btn--primary" onClick={handleCreate}>
              <Plus size={14} />
              新增优惠券
            </button>
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="coupon-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>编号</th>
                  <th>类型</th>
                  <th>金额</th>
                  <th>使用门槛</th>
                  <th>可用商户</th>
                  <th>有效期</th>
                  <th>人才姓名</th>
                  <th>身份证号</th>
                  <th>状态</th>
                  <th style={{ width: 140 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无符合条件的优惠券</p>
                      <p className="text-xs mt-1">试试调整筛选条件或新增优惠券</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((coupon) => (
                    <tr key={coupon.id}>
                      <td className="font-mono text-xs text-gray-500">{coupon.id}</td>
                      <td><TypeBadge type={coupon.type} /></td>
                      <td className="font-semibold text-gray-900">{formatCurrency(coupon.amount)}<span className="text-xs text-gray-400 font-normal">元</span></td>
                      <td className="text-gray-500 text-sm">{coupon.threshold === 0 ? '无门槛' : `满${formatCurrency(coupon.threshold)}元`}</td>
                      <td className="text-sm max-w-[160px] truncate" title={coupon.merchant}>{coupon.merchant}</td>
                      <td className="text-xs text-gray-500 whitespace-nowrap">{coupon.validFrom}<br />~ {coupon.validTo}</td>
                      <td className="font-medium text-sm">{coupon.talentName}</td>
                      <td className="font-mono text-xs text-gray-500">{coupon.talentIdNumber}</td>
                      <td><StatusBadge status={coupon.status} /></td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button type="button" className="coupon-action-btn" title="编辑" onClick={() => handleEdit(coupon)}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button" className="coupon-action-btn coupon-action-btn--danger" title="删除" onClick={() => handleDelete(coupon.id)}>
                            <Trash2 size={13} />
                          </button>
                          {coupon.status === 'approved' && (
                            <div style={{ position: 'relative' }}>
                              <button type="button" className="coupon-action-btn text-xs" title="变更状态" onClick={() => setOpenMenuId(openMenuId === coupon.id ? null : coupon.id)}>
                                发放 <ChevronDown size={12} />
                              </button>
                              {openMenuId === coupon.id && (
                                <div className="coupon-status-menu">
                                  <button type="button" onClick={() => handleStatusChange(coupon.id, 'distributed')}>发放给人才</button>
                                  <button type="button" onClick={() => handleStatusChange(coupon.id, 'voided')}>作废</button>
                                </div>
                              )}
                            </div>
                          )}
                          {coupon.status === 'distributed' && (
                            <div style={{ position: 'relative' }}>
                              <button type="button" className="coupon-action-btn text-xs" title="变更状态" onClick={() => setOpenMenuId(openMenuId === coupon.id ? null : coupon.id)}>
                                操作 <ChevronDown size={12} />
                              </button>
                              {openMenuId === coupon.id && (
                                <div className="coupon-status-menu">
                                  <button type="button" onClick={() => handleStatusChange(coupon.id, 'used')}>标记已使用</button>
                                  <button type="button" onClick={() => handleStatusChange(coupon.id, 'expired')}>标记已过期</button>
                                  <button type="button" onClick={() => handleStatusChange(coupon.id, 'voided')}>作废</button>
                                </div>
                              )}
                            </div>
                          )}
                          {(coupon.status === 'used' || coupon.status === 'expired' || coupon.status === 'voided') && (
                            <span className="text-xs text-gray-300 px-2">—</span>
                          )}
                        </div>
                      </td>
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
                <button type="button" className="coupon-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`coupon-pagination-btn ${safePage === pageNum ? 'coupon-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="coupon-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default CouponManageShell;
