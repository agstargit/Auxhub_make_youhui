/**
 * @name 商户名录管理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Download, Upload, Search, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, CheckCircle2, AlertCircle, RefreshCw, FileText,
  Store, Building2, Ban, Briefcase, MapPin, KeyRound,
  Landmark, ToggleLeft, ToggleRight,
} from 'lucide-react';
import './style.css';

type DirectoryStatus = 'active' | 'disabled';

interface MerchantDirectory {
  id: string;
  name: string;
  creditCode: string;
  legalPerson: string;
  phone: string;
  district: string;
  industry: string;
  contactPerson: string;
  contactPhone: string;
  status: DirectoryStatus;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
  admittedAt: string;
  remark: string;
  createdAt: string;
  updatedAt: string;
}

const STATUS_OPTIONS: { value: DirectoryStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'active', label: '启用' },
  { value: 'disabled', label: '禁用' },
];

const STATUS_LABEL: Record<DirectoryStatus, string> = {
  active: '启用',
  disabled: '禁用',
};

const DISTRICT_OPTIONS = [
  '大泉街道', '老矿街道', '大吴街道', '潘安湖街道',
  '茱萸山街道', '青山泉镇', '紫庄镇', '塔山镇',
  '汴塘镇', '江庄镇',
];

const INDUSTRY_OPTIONS = [
  '餐饮服务', '零售百货', '住宿旅游', '教育培训', '医疗健康',
  '科技服务', '文化娱乐', '交通运输', '金融服务', '房地产',
];

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

const INITIAL_DIRECTORY: MerchantDirectory[] = [
  { id: 'MD20260001', name: '徐州瑞丰商贸有限公司', creditCode: '91320305MA1XXXXX32', legalPerson: '赵晓峰', phone: '0516-87710032', district: '老矿街道', industry: '零售百货', contactPerson: '赵晓峰', contactPhone: '13951800032', status: 'active', bankName: '江苏银行贾汪支行', bankAccount: '6222021106001234567', bankHolder: '徐州瑞丰商贸有限公司', admittedAt: '2026-05-20', remark: '', createdAt: '2026-05-15', updatedAt: '2026-05-28' },
  { id: 'MD20260002', name: '徐州雅居装饰工程有限公司', creditCode: '91320305MA1XXXXX39', legalPerson: '黄志强', phone: '0516-87710039', district: '茱萸山街道', industry: '房地产', contactPerson: '黄志强', contactPhone: '13951800039', status: 'active', bankName: '建设银行贾汪支行', bankAccount: '6217002680012345678', bankHolder: '徐州雅居装饰工程有限公司', admittedAt: '2026-05-22', remark: '', createdAt: '2026-05-10', updatedAt: '2026-05-28' },
  { id: 'MD20260003', name: '华润万家徐州贾汪店', creditCode: '91320305MA1XXXXX01', legalPerson: '陈建国', phone: '0516-87710001', district: '大泉街道', industry: '零售百货', contactPerson: '王晓明', contactPhone: '13951800001', status: 'active', bankName: '工商银行贾汪分行', bankAccount: '9558801106101234567', bankHolder: '华润万家徐州贾汪店', admittedAt: '2026-05-18', remark: '大型连锁超市', createdAt: '2026-05-05', updatedAt: '2026-05-29' },
  { id: 'MD20260004', name: '永辉超市徐州贾汪店', creditCode: '91320305MA1XXXXX07', legalPerson: '林永辉', phone: '0516-87710007', district: '大泉街道', industry: '零售百货', contactPerson: '黄婷', contactPhone: '13951800007', status: 'active', bankName: '农业银行贾汪支行', bankAccount: '6228480456789012345', bankHolder: '永辉超市徐州贾汪店', admittedAt: '2026-05-16', remark: '', createdAt: '2026-05-03', updatedAt: '2026-05-29' },
  { id: 'MD20260005', name: '徐州贾汪新东方职业技能培训学校', creditCode: '91320305MA1XXXXX09', legalPerson: '俞敏', phone: '0516-87710009', district: '老矿街道', industry: '教育培训', contactPerson: '周舟', contactPhone: '13951800009', status: 'active', bankName: '中国银行贾汪支行', bankAccount: '6013821200012345678', bankHolder: '徐州贾汪新东方职业技能培训学校', admittedAt: '2026-05-25', remark: '人才技能培训合作', createdAt: '2026-04-20', updatedAt: '2026-05-29' },
  { id: 'MD20260006', name: '徐州贾汪潘安湖旅游发展有限公司', creditCode: '91320305MA1XXXXX03', legalPerson: '刘洋', phone: '0516-87710003', district: '潘安湖街道', industry: '住宿旅游', contactPerson: '赵敏', contactPhone: '13951800003', status: 'active', bankName: '交通银行贾汪支行', bankAccount: '6222600910001234567', bankHolder: '徐州贾汪潘安湖旅游发展有限公司', admittedAt: '2026-05-30', remark: '人才旅游合作基地', createdAt: '2026-04-15', updatedAt: '2026-05-29' },
  { id: 'MD20260007', name: '徐州明芯半导体科技有限公司', creditCode: '91320305MA1XXXXX06', legalPerson: '张明', phone: '0516-87710006', district: '茱萸山街道', industry: '科技服务', contactPerson: '陈浩', contactPhone: '13951800006', status: 'active', bankName: '招商银行徐州分行', bankAccount: '6214850200123456789', bankHolder: '徐州明芯半导体科技有限公司', admittedAt: '2026-05-12', remark: '高新技术企业', createdAt: '2026-04-10', updatedAt: '2026-05-27' },
  { id: 'MD20260008', name: '徐州贾汪紫庄生态园管理有限公司', creditCode: '91320305MA1XXXXX11', legalPerson: '郭文鹏', phone: '0516-87710011', district: '紫庄镇', industry: '文化娱乐', contactPerson: '杨柳', contactPhone: '13951800011', status: 'active', bankName: '江苏银行贾汪支行', bankAccount: '6222021106002345678', bankHolder: '徐州贾汪紫庄生态园管理有限公司', admittedAt: '2026-05-08', remark: '人才休闲基地', createdAt: '2026-04-05', updatedAt: '2026-05-26' },
  { id: 'MD20260009', name: '徐州贾汪转型发展投资集团有限公司', creditCode: '91320305MA1XXXXX12', legalPerson: '狄嘉', phone: '0516-87710012', district: '大泉街道', industry: '住宿旅游', contactPerson: '何静', contactPhone: '13951800012', status: 'active', bankName: '工商银行贾汪分行', bankAccount: '9558801106103456789', bankHolder: '徐州贾汪转型发展投资集团有限公司', admittedAt: '2026-05-10', remark: '区属平台公司', createdAt: '2026-03-20', updatedAt: '2026-05-25' },
  { id: 'MD20260010', name: '徐州贾汪生物科技有限公司', creditCode: '91320305MA1XXXXX04', legalPerson: '周志强', phone: '0516-87710004', district: '青山泉镇', industry: '科技服务', contactPerson: '孙丽', contactPhone: '13951800004', status: 'disabled', bankName: '', bankAccount: '', bankHolder: '', admittedAt: '2026-04-28', remark: '资质审核中', createdAt: '2026-03-15', updatedAt: '2026-05-20' },
  { id: 'MD20260011', name: '徐州贾汪区人民医院', creditCode: '91320305MA1XXXXX10', legalPerson: '黄国英', phone: '0516-87710010', district: '大泉街道', industry: '医疗健康', contactPerson: '郑明', contactPhone: '13951800010', status: 'active', bankName: '建设银行贾汪支行', bankAccount: '6217002680098765432', bankHolder: '徐州贾汪区人民医院', admittedAt: '2026-04-20', remark: '二级甲等综合医院', createdAt: '2026-03-01', updatedAt: '2026-05-22' },
  { id: 'MD20260012', name: '徐州贾汪江庄镇工业科技有限公司', creditCode: '91320305MA1XXXXX18', legalPerson: '雷军', phone: '0516-87710018', district: '江庄镇', industry: '科技服务', contactPerson: '许文', contactPhone: '13951800018', status: 'disabled', bankName: '', bankAccount: '', bankHolder: '', admittedAt: '2026-04-15', remark: '信息待完善', createdAt: '2026-02-28', updatedAt: '2026-05-18' },
  { id: 'MD20260013', name: '徐州锦程国际旅行社贾汪分社', creditCode: '91320305MA1XXXXX43', legalPerson: '胡丽萍', phone: '0516-87710043', district: '老矿街道', industry: '文化娱乐', contactPerson: '胡丽萍', contactPhone: '13951800043', status: 'active', bankName: '中国银行贾汪支行', bankAccount: '6013821200098765432', bankHolder: '徐州锦程国际旅行社贾汪分社', admittedAt: '2026-05-30', remark: '', createdAt: '2026-04-25', updatedAt: '2026-05-29' },
  { id: 'MD20260014', name: '贾汪塔山惠农超市', creditCode: '91320305MA1XXXXX42', legalPerson: '高德福', phone: '0516-87710042', district: '塔山镇', industry: '零售百货', contactPerson: '高德福', contactPhone: '13951800042', status: 'active', bankName: '农业银行贾汪支行', bankAccount: '6228480456123456789', bankHolder: '贾汪塔山惠农超市', admittedAt: '2026-05-26', remark: '惠农示范点', createdAt: '2026-04-22', updatedAt: '2026-05-29' },
  { id: 'MD20260015', name: '徐州贾汪农村商业银行股份有限公司', creditCode: '91320305MA1XXXXX14', legalPerson: '谢宁', phone: '0516-87710014', district: '老矿街道', industry: '金融服务', contactPerson: '沈冰', contactPhone: '13951800014', status: 'active', bankName: '本行自有账户', bankAccount: '32050166000000000001', bankHolder: '徐州贾汪农村商业银行', admittedAt: '2026-05-02', remark: '地方法人银行', createdAt: '2026-02-01', updatedAt: '2026-05-24' },
  { id: 'MD20260016', name: '徐州贾汪公共交通有限公司', creditCode: '91320305MA1XXXXX13', legalPerson: '佘才高', phone: '0516-87710013', district: '大吴街道', industry: '交通运输', contactPerson: '马丁', contactPhone: '13951800013', status: 'active', bankName: '工商银行贾汪分行', bankAccount: '9558801106567890123', bankHolder: '徐州贾汪公共交通有限公司', admittedAt: '2026-04-30', remark: '公共交通服务', createdAt: '2026-01-15', updatedAt: '2026-05-20' },
  { id: 'MD20260017', name: '徐州贾汪潘安湖餐饮管理有限公司', creditCode: '91320305MA1XXXXX17', legalPerson: '吕良', phone: '0516-87710017', district: '潘安湖街道', industry: '餐饮服务', contactPerson: '刘佳', contactPhone: '13951800017', status: 'active', bankName: '江苏银行贾汪支行', bankAccount: '6222021106003456789', bankHolder: '徐州贾汪潘安湖餐饮管理有限公司', admittedAt: '2026-05-28', remark: '消费券合作商户', createdAt: '2026-04-18', updatedAt: '2026-05-29' },
  { id: 'MD20260018', name: '徐州创源信息技术有限公司', creditCode: '91320305MA1XXXXX41', legalPerson: '范志远', phone: '0516-87710041', district: '大泉街道', industry: '科技服务', contactPerson: '范志远', contactPhone: '13951800041', status: 'active', bankName: '', bankAccount: '', bankHolder: '', admittedAt: '2026-05-15', remark: '新入驻企业', createdAt: '2026-04-12', updatedAt: '2026-05-26' },
];

function nextId(records: MerchantDirectory[]): string {
  const maxNum = records.reduce((max, r) => {
    const n = parseInt(r.id.replace('MD2026', ''), 10);
    return n > max ? n : max;
  }, 0);
  return `MD2026${String(maxNum + 1).padStart(4, '0')}`;
}

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

function Toast({ message, type, onClose }: ToastProps) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div className={`directory-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function StatusBadge({ status }: { status: DirectoryStatus }) {
  return (
    <span className={`directory-status-badge directory-status-badge--${status}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function BankStatusBadge({ hasBank }: { hasBank: boolean }) {
  if (hasBank) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200">
        <Landmark size={12} />
        已绑定
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200">
      <AlertCircle size={12} />
      未绑定
    </span>
  );
}

function IndustryBadge({ label }: { label: string }) {
  return <span className="directory-industry-badge">{label}</span>;
}

interface FormData {
  name: string;
  creditCode: string;
  legalPerson: string;
  phone: string;
  district: string;
  industry: string;
  contactPerson: string;
  contactPhone: string;
  remark: string;
}

const emptyForm: FormData = {
  name: '',
  creditCode: '',
  legalPerson: '',
  phone: '',
  district: '',
  industry: '餐饮服务',
  contactPerson: '',
  contactPhone: '',
  remark: '',
};

function MerchantFormModal({
  editing,
  initial,
  onSave,
  onClose,
}: {
  editing: MerchantDirectory | null;
  initial: FormData;
  onSave: (data: FormData) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<FormData>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const validate = useCallback((): boolean => {
    const errs: Partial<Record<keyof FormData, string>> = {};
    if (!form.name.trim()) errs.name = '请输入商户名称';
    if (!form.creditCode.trim()) errs.creditCode = '请输入统一社会信用代码';
    else if (!/^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/.test(form.creditCode.trim())) errs.creditCode = '信用代码格式不正确（18位）';
    if (!form.legalPerson.trim()) errs.legalPerson = '请输入法定代表人';
    if (!form.phone.trim()) errs.phone = '请输入联系电话';
    if (!form.district) errs.district = '请选择所在地';
    if (!form.contactPerson.trim()) errs.contactPerson = '请输入联系人';
    if (!form.contactPhone.trim()) errs.contactPhone = '请输入联系人电话';
    else if (!/^1\d{10}$/.test(form.contactPhone.trim())) errs.contactPhone = '手机号格式不正确';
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
    <div className="directory-modal-overlay" onClick={onClose}>
      <div className="directory-modal-content bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑商户信息' : '新增商户'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">商户名称</label>
              <input className="directory-form-input" placeholder="请输入商户全称" value={form.name} onChange={set('name')} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">行业类别</label>
              <select className="directory-form-select" value={form.industry} onChange={set('industry')}>
                {INDUSTRY_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">统一社会信用代码</label>
              <input className="directory-form-input" placeholder="18 位统一社会信用代码" maxLength={18} value={form.creditCode} onChange={set('creditCode')} />
              {errors.creditCode && <p className="text-red-500 text-xs mt-1">{errors.creditCode}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">法定代表人</label>
              <input className="directory-form-input" placeholder="请输入法定代表人" value={form.legalPerson} onChange={set('legalPerson')} />
              {errors.legalPerson && <p className="text-red-500 text-xs mt-1">{errors.legalPerson}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">联系电话</label>
              <input className="directory-form-input" placeholder="请输入联系电话" value={form.phone} onChange={set('phone')} />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">所在地</label>
              <select className="directory-form-select" value={form.district} onChange={set('district')}>
                <option value="">请选择</option>
                {DISTRICT_OPTIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">联系人</label>
              <input className="directory-form-input" placeholder="请输入联系人姓名" value={form.contactPerson} onChange={set('contactPerson')} />
              {errors.contactPerson && <p className="text-red-500 text-xs mt-1">{errors.contactPerson}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">联系人电话</label>
              <input className="directory-form-input" placeholder="11 位手机号" maxLength={11} value={form.contactPhone} onChange={set('contactPhone')} />
              {errors.contactPhone && <p className="text-red-500 text-xs mt-1">{errors.contactPhone}</p>}
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
              <textarea className="directory-form-input" rows={2} placeholder="选填" value={form.remark} onChange={set('remark')} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="directory-action-btn" onClick={onClose}>取消</button>
            <button type="submit" className="directory-action-btn directory-action-btn--primary">
              {editing ? '保存修改' : '创建商户'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PasswordModal({
  merchant,
  onConfirm,
  onClose,
}: {
  merchant: MerchantDirectory;
  onConfirm: (id: string, password: string) => void;
  onClose: () => void;
}) {
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!password) { setError('请输入密码'); return; }
    if (password.length < 6) { setError('密码长度不能少于6位'); return; }
    if (password !== confirmPwd) { setError('两次密码输入不一致'); return; }
    onConfirm(merchant.id, password);
  };

  return (
    <div className="directory-modal-overlay" onClick={onClose}>
      <div className="directory-modal-content bg-white rounded-xl shadow-2xl w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">密码设置</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded-lg border border-indigo-100">
            <Store size={20} className="text-indigo-500 shrink-0" />
            <div>
              <p className="text-sm font-medium text-gray-800">{merchant.name}</p>
              <p className="text-xs text-gray-400">设置商户后台登录密码</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">新密码</label>
            <input className="directory-form-input" type="password" placeholder="至少6位字符" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">确认密码</label>
            <input className="directory-form-input" type="password" placeholder="再次输入新密码" value={confirmPwd} onChange={(e) => { setConfirmPwd(e.target.value); setError(''); }} />
          </div>
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500">密码重置后，商户需要使用新密码登录商户后台系统。</p>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="directory-action-btn" onClick={onClose}>取消</button>
          <button type="button" className="directory-action-btn directory-action-btn--primary" onClick={handleSubmit}>
            <KeyRound size={14} />
            确认修改
          </button>
        </div>
      </div>
    </div>
  );
}

function BankModal({
  merchant,
  onSave,
  onClose,
}: {
  merchant: MerchantDirectory;
  onSave: (id: string, bankName: string, bankAccount: string, bankHolder: string) => void;
  onClose: () => void;
}) {
  const [bankName, setBankName] = useState(merchant.bankName);
  const [bankAccount, setBankAccount] = useState(merchant.bankAccount);
  const [bankHolder, setBankHolder] = useState(merchant.bankHolder);
  const [errors, setErrors] = useState<{ bankName?: string; bankAccount?: string; bankHolder?: string }>({});

  const handleSubmit = () => {
    const errs: typeof errors = {};
    if (!bankName.trim()) errs.bankName = '请输入开户银行';
    if (!bankAccount.trim()) errs.bankAccount = '请输入银行账号';
    if (!bankHolder.trim()) errs.bankHolder = '请输入开户名称';
    setErrors(errs);
    if (Object.keys(errs).length === 0) onSave(merchant.id, bankName, bankAccount, bankHolder);
  };

  return (
    <div className="directory-modal-overlay" onClick={onClose}>
      <div className="directory-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">结算账户信息</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
            <Store size={20} className="text-emerald-500 shrink-0" />
            <div>
              <p className="text-sm font-medium text-gray-800">{merchant.name}</p>
              <p className="text-xs text-gray-400">{merchant.creditCode}</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">开户银行</label>
            <input className="directory-form-input" placeholder="如：工商银行贾汪分行" value={bankName} onChange={(e) => setBankName(e.target.value)} />
            {errors.bankName && <p className="text-red-500 text-xs mt-1">{errors.bankName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">银行账号</label>
            <input className="directory-form-input" placeholder="请输入银行账号" value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} />
            {errors.bankAccount && <p className="text-red-500 text-xs mt-1">{errors.bankAccount}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">开户名称</label>
            <input className="directory-form-input" placeholder="请输入开户名称（通常为企业全称）" value={bankHolder} onChange={(e) => setBankHolder(e.target.value)} />
            {errors.bankHolder && <p className="text-red-500 text-xs mt-1">{errors.bankHolder}</p>}
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="directory-action-btn" onClick={onClose}>取消</button>
          <button type="button" className="directory-action-btn directory-action-btn--primary" onClick={handleSubmit}>
            <Landmark size={14} />
            保存账户信息
          </button>
        </div>
      </div>
    </div>
  );
}

function ImportModal({
  onImport,
  onClose,
}: {
  onImport: (records: Partial<MerchantDirectory>[]) => void;
  onClose: () => void;
}) {
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setTimeout(() => {
        const demo: Partial<MerchantDirectory>[] = [
          { name: '导入示例商户', creditCode: '91320305MA1XXXXX99', legalPerson: '张三', phone: '0516-87719999', district: '大泉街道', industry: '餐饮服务', contactPerson: '李四', contactPhone: '13900009999', remark: '批量导入' },
        ];
        onImport(demo);
      }, 800);
    }
  };

  const handleDownloadTemplate = () => {
    const headers = ['商户名称', '统一社会信用代码', '法定代表人', '联系电话', '所在地', '行业类别', '联系人', '联系人电话', '备注'];
    const sample = ['示例商户', '91320305MA1XXXXX99', '张三', '0516-87719999', '大泉街道', '餐饮服务', '李四', '13900009999', '示例数据'];
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + sample.join(',') + '\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '商户名录导入模板.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="directory-modal-overlay" onClick={onClose}>
      <div className="directory-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">导入商户名录</h2>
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
            <button type="button" className="directory-action-btn" onClick={handleDownloadTemplate}>
              <Download size={14} />
              下载模板
            </button>
          </div>
          <label className="directory-import-zone block cursor-pointer">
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
              <li>统一社会信用代码须为 18 位</li>
              <li>联系人手机号须为 11 位</li>
              <li>批量导入最大支持 500 条记录</li>
              <li>导入后的商户默认为启用状态</li>
            </ul>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="directory-action-btn" onClick={onClose}>取消</button>
          <button type="button" className="directory-action-btn directory-action-btn--primary" disabled={!fileName}>
            <Upload size={14} />
            导入
          </button>
        </div>
      </div>
    </div>
  );
}

function MerchantDirectoryShell() {
  const [records, setRecords] = useState<MerchantDirectory[]>(INITIAL_DIRECTORY);
  const [filterStatus, setFilterStatus] = useState<DirectoryStatus | ''>('');
  const [filterIndustry, setFilterIndustry] = useState<string>('');
  const [filterDistrict, setFilterDistrict] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState<MerchantDirectory | null>(null);
  const [passwordTarget, setPasswordTarget] = useState<MerchantDirectory | null>(null);
  const [bankTarget, setBankTarget] = useState<MerchantDirectory | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const handleExport = () => {
    const headers = ['编号', '商户名称', '统一社会信用代码', '法定代表人', '联系电话', '所在地', '行业类别', '联系人', '联系人电话', '开户银行', '银行账号', '开户名称', '状态', '纳入名录时间', '备注', '创建时间', '更新时间'];
    const rows = records.map((r) => [
      r.id, r.name, r.creditCode, r.legalPerson, r.phone,
      r.district, r.industry, r.contactPerson, r.contactPhone,
      r.bankName, r.bankAccount, r.bankHolder,
      STATUS_LABEL[r.status], r.admittedAt, r.remark, r.createdAt, r.updatedAt,
    ]);
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `商户名录_${generateDate(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('导出成功', 'success');
  };

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (filterStatus && r.status !== filterStatus) return false;
      if (filterIndustry && r.industry !== filterIndustry) return false;
      if (filterDistrict && r.district !== filterDistrict) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!r.name.toLowerCase().includes(q) && !r.creditCode.includes(q) && !r.legalPerson.toLowerCase().includes(q) && !r.contactPhone.includes(q) && !r.id.includes(q)) return false;
      }
      return true;
    });
  }, [records, filterStatus, filterIndustry, filterDistrict, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const handleSave = (data: FormData) => {
    if (editing) {
      setRecords((prev) =>
        prev.map((r) => r.id === editing.id ? { ...r, ...data, updatedAt: generateDate(0) } : r)
      );
      showToast('商户信息已更新', 'success');
    } else {
      const newRecord: MerchantDirectory = {
        id: nextId(records),
        name: data.name,
        creditCode: data.creditCode,
        legalPerson: data.legalPerson,
        phone: data.phone,
        district: data.district,
        industry: data.industry,
        contactPerson: data.contactPerson,
        contactPhone: data.contactPhone,
        status: 'active',
        bankName: '',
        bankAccount: '',
        bankHolder: '',
        admittedAt: generateDate(0),
        remark: data.remark,
        createdAt: generateDate(0),
        updatedAt: generateDate(0),
      };
      setRecords((prev) => [newRecord, ...prev]);
      showToast('商户已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
    resetPage();
  };

  const handleImport = (imported: Partial<MerchantDirectory>[]) => {
    const newRecords: MerchantDirectory[] = imported.map((r, i) => ({
      id: nextId(records) + String(i).padStart(2, '0'),
      name: r.name ?? '',
      creditCode: r.creditCode ?? '',
      legalPerson: r.legalPerson ?? '',
      phone: r.phone ?? '',
      district: r.district ?? '',
      industry: r.industry ?? '餐饮服务',
      contactPerson: r.contactPerson ?? '',
      contactPhone: r.contactPhone ?? '',
      status: 'active',
      bankName: '',
      bankAccount: '',
      bankHolder: '',
      admittedAt: generateDate(0),
      remark: r.remark ?? '',
      createdAt: generateDate(0),
      updatedAt: generateDate(0),
    }));
    setRecords((prev) => [...newRecords, ...prev]);
    setShowImport(false);
    showToast(`成功导入 ${newRecords.length} 条记录`, 'success');
    resetPage();
  };

  const handleDelete = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('商户已删除', 'success');
  };

  const handleToggleStatus = (id: string) => {
    setRecords((prev) => prev.map((r) => {
      if (r.id !== id) return r;
      const newStatus: DirectoryStatus = r.status === 'active' ? 'disabled' : 'active';
      return { ...r, status: newStatus, updatedAt: generateDate(0) };
    }));
    const target = records.find((r) => r.id === id);
    const msg = target?.status === 'active' ? '商户已禁用' : '商户已启用';
    showToast(msg, 'success');
  };

  const handlePassword = (id: string, _password: string) => {
    setPasswordTarget(null);
    showToast('密码已重置', 'success');
  };

  const handleBankSave = (id: string, bankName: string, bankAccount: string, bankHolder: string) => {
    setRecords((prev) => prev.map((r) =>
      r.id === id ? { ...r, bankName, bankAccount, bankHolder, updatedAt: generateDate(0) } : r
    ));
    setBankTarget(null);
    showToast('结算账户信息已保存', 'success');
  };

  const handleEdit = (record: MerchantDirectory) => {
    setEditing(record);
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
    const total = records.length;
    const active = records.filter((r) => r.status === 'active').length;
    const disabled = records.filter((r) => r.status === 'disabled').length;
    const hasBank = records.filter((r) => r.bankName && r.bankAccount).length;
    const noBank = records.filter((r) => !r.bankName || !r.bankAccount).length;
    return { total, active, disabled, hasBank, noBank };
  }, [records]);

  return (
    <div className="directory-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <MerchantFormModal
          editing={editing}
          initial={editing ? {
            name: editing.name,
            creditCode: editing.creditCode,
            legalPerson: editing.legalPerson,
            phone: editing.phone,
            district: editing.district,
            industry: editing.industry,
            contactPerson: editing.contactPerson,
            contactPhone: editing.contactPhone,
            remark: editing.remark,
          } : emptyForm}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      {showImport && <ImportModal onImport={handleImport} onClose={() => setShowImport(false)} />}

      {passwordTarget && (
        <PasswordModal merchant={passwordTarget} onConfirm={handlePassword} onClose={() => setPasswordTarget(null)} />
      )}

      {bankTarget && (
        <BankModal merchant={bankTarget} onSave={handleBankSave} onClose={() => setBankTarget(null)} />
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Building2 size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">商户名录管理</h1>
              <p className="text-xs text-gray-400">商户入驻管理 / 商户名录管理</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            名录商户 {stats.total} 家
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: '名录总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Building2 },
            { label: '已启用', value: stats.active, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: ToggleRight },
            { label: '已禁用', value: stats.disabled, color: 'text-red-600', bg: 'bg-red-50', icon: Ban },
            { label: '已绑定账户', value: stats.hasBank, color: 'text-blue-600', bg: 'bg-blue-50', icon: Landmark },
            { label: '待绑定账户', value: stats.noBank, color: 'text-amber-600', bg: 'bg-amber-50', icon: AlertCircle },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`directory-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`directory-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter + Action Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="directory-filter-input" placeholder="搜索名称 / 信用代码 / 法人 / 编号" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <select className="directory-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as DirectoryStatus | ''); resetPage(); }}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="directory-form-select w-auto text-sm" value={filterIndustry} onChange={(e) => { setFilterIndustry(e.target.value); resetPage(); }}>
                <option value="">全部行业</option>
                {INDUSTRY_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select className="directory-form-select w-auto text-sm" value={filterDistrict} onChange={(e) => { setFilterDistrict(e.target.value); resetPage(); }}>
                <option value="">全部区域</option>
                {DISTRICT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="directory-action-btn" onClick={handleRefresh}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="directory-action-btn" onClick={() => setShowImport(true)}>
              <Upload size={14} />
              导入
            </button>
            <button type="button" className="directory-action-btn" onClick={handleExport}>
              <Download size={14} />
              导出
            </button>
            <button type="button" className="directory-action-btn directory-action-btn--primary" onClick={handleCreate}>
              <Plus size={14} />
              新增商户
            </button>
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="directory-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>编号</th>
                  <th>商户名称</th>
                  <th>统一社会信用代码</th>
                  <th>法定代表人</th>
                  <th>行业类别</th>
                  <th>所在地</th>
                  <th>联系人</th>
                  <th>结算账户</th>
                  <th>状态</th>
                  <th style={{ width: 180 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无名录商户</p>
                      <p className="text-xs mt-1">试试调整筛选条件或新增商户</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((record) => (
                    <tr key={record.id}>
                      <td className="font-mono text-xs text-gray-500">{record.id}</td>
                      <td className="font-medium text-sm max-w-[160px] truncate" title={record.name}>{record.name}</td>
                      <td className="font-mono text-xs text-gray-500">{record.creditCode}</td>
                      <td className="text-sm">{record.legalPerson}</td>
                      <td className="text-sm text-gray-500">
                        <IndustryBadge label={record.industry} />
                      </td>
                      <td className="text-sm text-gray-500">{record.district}</td>
                      <td className="text-sm">{record.contactPerson}</td>
                      <td>
                        <BankStatusBadge hasBank={!!record.bankName && !!record.bankAccount} />
                      </td>
                      <td><StatusBadge status={record.status} /></td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button type="button" className="directory-action-btn" title="编辑" onClick={() => handleEdit(record)}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button"
                            className={`directory-action-btn ${record.status === 'active' ? 'directory-action-btn--warning' : ''}`}
                            title={record.status === 'active' ? '禁用' : '启用'}
                            onClick={() => handleToggleStatus(record.id)}
                          >
                            {record.status === 'active' ? <ToggleLeft size={13} /> : <ToggleRight size={13} />}
                          </button>
                          <button type="button" className="directory-action-btn" title="密码设置" onClick={() => setPasswordTarget(record)}>
                            <KeyRound size={13} />
                          </button>
                          <button type="button" className="directory-action-btn" title="结算账户" onClick={() => setBankTarget(record)}>
                            <Landmark size={13} />
                          </button>
                          <button type="button" className="directory-action-btn directory-action-btn--danger" title="删除" onClick={() => handleDelete(record.id)}>
                            <Trash2 size={13} />
                          </button>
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
                <button type="button" className="directory-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`directory-pagination-btn ${safePage === pageNum ? 'directory-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="directory-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default MerchantDirectoryShell;
