/**
 * @name 商户管理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Download, Upload, Search, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, CheckCircle2, AlertCircle, RefreshCw, FileText,
  Store, Building2, Building, Ban, Briefcase, MapPin,
} from 'lucide-react';
import './style.css';

type MerchantStatus = 'active' | 'inactive' | 'suspended';

interface Merchant {
  id: string;
  name: string;
  creditCode: string;
  legalPerson: string;
  phone: string;
  address: string;
  district: string;
  businessScope: string;
  registeredCapital: string;
  status: MerchantStatus;
  industry: string;
  contactPerson: string;
  contactPhone: string;
  couponCount: number;
  remark: string;
  createdAt: string;
  updatedAt: string;
}

const STATUS_OPTIONS: { value: MerchantStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'active', label: '营业中' },
  { value: 'inactive', label: '已停业' },
  { value: 'suspended', label: '暂停营业' },
];

const STATUS_LABEL: Record<MerchantStatus, string> = {
  active: '营业中',
  inactive: '已停业',
  suspended: '暂停营业',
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

const INITIAL_MERCHANTS: Merchant[] = [
  { id: 'M20260001', name: '华润万家徐州贾汪店', creditCode: '91320305MA1XXXXX01', legalPerson: '陈建国', phone: '0516-87710001', address: '贾汪区大泉街道泉城路168号', district: '大泉街道', businessScope: '日用百货、食品、烟酒零售', registeredCapital: '500万', status: 'active', industry: '零售百货', contactPerson: '王晓明', contactPhone: '13951800001', couponCount: 3, remark: '大型连锁超市', createdAt: '2024-06-01', updatedAt: '2026-05-28' },
  { id: 'M20260002', name: '徐州贾汪城市建设投资有限公司', creditCode: '91320305MA1XXXXX02', legalPerson: '张伟', phone: '0516-87710002', address: '贾汪区老矿街道前委路89号', district: '老矿街道', businessScope: '房地产开发经营、物业管理', registeredCapital: '5000万', status: 'active', industry: '房地产', contactPerson: '李雪', contactPhone: '13951800002', couponCount: 2, remark: '区属重点国企', createdAt: '2024-03-15', updatedAt: '2026-05-25' },
  { id: 'M20260003', name: '徐州贾汪潘安湖生态旅游发展有限公司', creditCode: '91320305MA1XXXXX03', legalPerson: '刘洋', phone: '0516-87710003', address: '贾汪区潘安湖街道湿地公园路1号', district: '潘安湖街道', businessScope: '旅游开发、景区管理、住宿服务', registeredCapital: '1000万', status: 'active', industry: '住宿旅游', contactPerson: '赵敏', contactPhone: '13951800003', couponCount: 4, remark: '人才旅游合作基地', createdAt: '2024-08-20', updatedAt: '2026-05-29' },
  { id: 'M20260004', name: '徐州贾汪生物科技有限公司', creditCode: '91320305MA1XXXXX04', legalPerson: '周志强', phone: '0516-87710004', address: '贾汪区青山泉镇工业园88号', district: '青山泉镇', businessScope: '生物技术研发、技术转让、检测服务', registeredCapital: '2000万', status: 'active', industry: '科技服务', contactPerson: '孙丽', contactPhone: '13951800004', couponCount: 1, remark: '省级科技型企业', createdAt: '2023-11-01', updatedAt: '2026-05-20' },
  { id: 'M20260005', name: '美团徐州贾汪分公司', creditCode: '91320305MA1XXXXX05', legalPerson: '王磊', phone: '0516-87710005', address: '贾汪区大吴街道吴中路188号', district: '大吴街道', businessScope: '互联网餐饮配送、本地生活服务', registeredCapital: '3000万', status: 'active', industry: '科技服务', contactPerson: '钱峰', contactPhone: '13951800005', couponCount: 2, remark: '人才消费券合作平台', createdAt: '2024-01-10', updatedAt: '2026-05-27' },
  { id: 'M20260006', name: '徐州明芯半导体科技有限公司', creditCode: '91320305MA1XXXXX06', legalPerson: '张明', phone: '0516-87710006', address: '贾汪区茱萸山街道山水大道168号', district: '茱萸山街道', businessScope: '芯片设计、半导体技术开发', registeredCapital: '2000万', status: 'active', industry: '科技服务', contactPerson: '陈浩', contactPhone: '13951800006', couponCount: 0, remark: '高新技术企业', createdAt: '2025-01-15', updatedAt: '2026-05-22' },
  { id: 'M20260007', name: '永辉超市徐州贾汪店', creditCode: '91320305MA1XXXXX07', legalPerson: '林永辉', phone: '0516-87710007', address: '贾汪区大泉街道中旺路48号', district: '大泉街道', businessScope: '生鲜蔬果、日用百货零售', registeredCapital: '300万', status: 'active', industry: '零售百货', contactPerson: '黄婷', contactPhone: '13951800007', couponCount: 1, remark: '', createdAt: '2024-09-01', updatedAt: '2026-05-18' },
  { id: 'M20260008', name: '徐州贾汪现代农业发展研究院', creditCode: '91320305MA1XXXXX08', legalPerson: '周涛', phone: '0516-87710008', address: '贾汪区塔山镇农科路12号', district: '塔山镇', businessScope: '农业技术研发、成果转化、推广服务', registeredCapital: '5000万', status: 'active', industry: '科技服务', contactPerson: '吴迪', contactPhone: '13951800008', couponCount: 1, remark: '省级研发平台', createdAt: '2024-09-15', updatedAt: '2026-05-26' },
  { id: 'M20260009', name: '徐州贾汪新东方职业技能培训学校', creditCode: '91320305MA1XXXXX09', legalPerson: '俞敏', phone: '0516-87710009', address: '贾汪区老矿街道转型大道98号', district: '老矿街道', businessScope: '职业技能培训、创业培训、继续教育', registeredCapital: '500万', status: 'active', industry: '教育培训', contactPerson: '周舟', contactPhone: '13951800009', couponCount: 0, remark: '人才技能培训合作', createdAt: '2024-05-20', updatedAt: '2026-05-15' },
  { id: 'M20260010', name: '徐州贾汪区人民医院', creditCode: '91320305MA1XXXXX10', legalPerson: '黄国英', phone: '0516-87710010', address: '贾汪区大泉街道泉城路72号', district: '大泉街道', businessScope: '综合诊疗、医疗保健、科研教学', registeredCapital: '事业单位', status: 'active', industry: '医疗健康', contactPerson: '郑明', contactPhone: '13951800010', couponCount: 0, remark: '二级甲等综合医院', createdAt: '2023-06-01', updatedAt: '2026-05-10' },
  { id: 'M20260011', name: '徐州贾汪紫庄生态园管理有限公司', creditCode: '91320305MA1XXXXX11', legalPerson: '郭文鹏', phone: '0516-87710011', address: '贾汪区紫庄镇生态大道8号', district: '紫庄镇', businessScope: '生态农业、休闲旅游、园区管理', registeredCapital: '1000万', status: 'active', industry: '文化娱乐', contactPerson: '杨柳', contactPhone: '13951800011', couponCount: 0, remark: '人才休闲基地', createdAt: '2024-04-01', updatedAt: '2026-05-12' },
  { id: 'M20260012', name: '徐州贾汪转型发展投资集团有限公司', creditCode: '91320305MA1XXXXX12', legalPerson: '狄嘉', phone: '0516-87710012', address: '贾汪区大泉街道府西路2号', district: '大泉街道', businessScope: '股权投资、园区开发、基础设施建设', registeredCapital: '1亿', status: 'active', industry: '住宿旅游', contactPerson: '何静', contactPhone: '13951800012', couponCount: 0, remark: '区属平台公司', createdAt: '2023-01-01', updatedAt: '2026-05-08' },
  { id: 'M20260013', name: '徐州贾汪公共交通有限公司', creditCode: '91320305MA1XXXXX13', legalPerson: '佘才高', phone: '0516-87710013', address: '贾汪区大吴街道交通路18号', district: '大吴街道', businessScope: '城市公共交通运输服务', registeredCapital: '10亿', status: 'active', industry: '交通运输', contactPerson: '马丁', contactPhone: '13951800013', couponCount: 0, remark: '公共交通服务', createdAt: '2024-02-01', updatedAt: '2026-05-05' },
  { id: 'M20260014', name: '徐州贾汪农村商业银行股份有限公司', creditCode: '91320305MA1XXXXX14', legalPerson: '谢宁', phone: '0516-87710014', address: '贾汪区老矿街道前委路88号', district: '老矿街道', businessScope: '商业银行业务、金融理财、信贷服务', registeredCapital: '10亿', status: 'active', industry: '金融服务', contactPerson: '沈冰', contactPhone: '13951800014', couponCount: 0, remark: '地方法人银行', createdAt: '2022-12-01', updatedAt: '2026-05-02' },
  { id: 'M20260015', name: '徐州贾汪汴塘镇文化旅游发展有限公司', creditCode: '91320305MA1XXXXX15', legalPerson: '唐磊', phone: '0516-87710015', address: '贾汪区汴塘镇汴塘老街88号', district: '汴塘镇', businessScope: '文化旅游开发、文创产品、非遗传承', registeredCapital: '500万', status: 'active', industry: '文化娱乐', contactPerson: '唐磊', contactPhone: '13951800015', couponCount: 0, remark: '返乡创业企业', createdAt: '2025-07-15', updatedAt: '2026-04-28' },
  { id: 'M20260016', name: '徐州贾汪区第二人民医院', creditCode: '91320305MA1XXXXX16', legalPerson: '穆耕林', phone: '0516-87710016', address: '贾汪区青山泉镇健康路21号', district: '青山泉镇', businessScope: '综合医疗、公共卫生、预防保健', registeredCapital: '事业单位', status: 'active', industry: '医疗健康', contactPerson: '林峰', contactPhone: '13951800016', couponCount: 0, remark: '二级综合医院', createdAt: '2022-10-01', updatedAt: '2026-04-20' },
  { id: 'M20260017', name: '徐州贾汪潘安湖餐饮管理有限公司', creditCode: '91320305MA1XXXXX17', legalPerson: '吕良', phone: '0516-87710017', address: '贾汪区潘安湖街道湖畔路58号', district: '潘安湖街道', businessScope: '餐饮服务、特色小吃、连锁经营', registeredCapital: '200万', status: 'active', industry: '餐饮服务', contactPerson: '刘佳', contactPhone: '13951800017', couponCount: 0, remark: '消费券合作商户', createdAt: '2025-03-01', updatedAt: '2026-04-15' },
  { id: 'M20260018', name: '徐州贾汪江庄镇工业科技有限公司', creditCode: '91320305MA1XXXXX18', legalPerson: '雷军', phone: '0516-87710018', address: '贾汪区江庄镇工业路12号', district: '江庄镇', businessScope: '智能装备研发、新材料开发、技术服务', registeredCapital: '1亿', status: 'active', industry: '科技服务', contactPerson: '许文', contactPhone: '13951800018', couponCount: 0, remark: '省级工业园区企业', createdAt: '2024-07-01', updatedAt: '2026-04-10' },
  { id: 'M20260019', name: '徐州贾汪大吴农贸市场管理有限公司', creditCode: '91320305MA1XXXXX19', legalPerson: '张德才', phone: '0516-87710019', address: '贾汪区大吴街道建平路19号', district: '大吴街道', businessScope: '农贸市场管理、生鲜配送、摊位租赁', registeredCapital: '100万', status: 'suspended', industry: '餐饮服务', contactPerson: '王厨', contactPhone: '13951800019', couponCount: 0, remark: '改造升级中', createdAt: '2024-11-01', updatedAt: '2026-03-20' },
  { id: 'M20260020', name: '徐州贾汪紫庄大酒店', creditCode: '91320305MA1XXXXX20', legalPerson: '陈立', phone: '0516-87710020', address: '贾汪区紫庄镇紫庄大道18号', district: '紫庄镇', businessScope: '住宿、餐饮、会议、健身', registeredCapital: '3000万', status: 'inactive', industry: '住宿旅游', contactPerson: '赵强', contactPhone: '13951800020', couponCount: 0, remark: '已停业转型', createdAt: '2023-04-01', updatedAt: '2026-03-01' },
];

function formatCurrency(n: string): string {
  return n;
}

function StatusBadge({ status }: { status: MerchantStatus }) {
  return (
    <span className={`merchant-status-badge merchant-status-badge--${status}`}>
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
    <div className={`merchant-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function nextId(merchants: Merchant[]): string {
  const maxNum = merchants.reduce((max, m) => {
    const n = parseInt(m.id.replace('M2026', ''), 10);
    return n > max ? n : max;
  }, 0);
  return `M2026${String(maxNum + 1).padStart(4, '0')}`;
}

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

interface FormData {
  name: string;
  creditCode: string;
  legalPerson: string;
  phone: string;
  address: string;
  district: string;
  businessScope: string;
  registeredCapital: string;
  status: MerchantStatus;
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
  address: '',
  district: '',
  businessScope: '',
  registeredCapital: '',
  status: 'active',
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
  editing: Merchant | null;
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
    if (!form.address.trim()) errs.address = '请输入注册地址';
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
    <div className="merchant-modal-overlay" onClick={onClose}>
      <div className="merchant-modal-content bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑商户' : '新增商户'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">商户名称</label>
              <input className="merchant-form-input" placeholder="请输入商户全称" value={form.name} onChange={set('name')} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">商户状态</label>
              <select className="merchant-form-select" value={form.status} onChange={set('status')}>
                <option value="active">营业中</option>
                <option value="suspended">暂停营业</option>
                <option value="inactive">已停业</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">统一社会信用代码</label>
              <input className="merchant-form-input" placeholder="18 位统一社会信用代码" maxLength={18} value={form.creditCode} onChange={set('creditCode')} />
              {errors.creditCode && <p className="text-red-500 text-xs mt-1">{errors.creditCode}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">行业类别</label>
              <select className="merchant-form-select" value={form.industry} onChange={set('industry')}>
                {INDUSTRY_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">法定代表人</label>
              <input className="merchant-form-input" placeholder="请输入法定代表人" value={form.legalPerson} onChange={set('legalPerson')} />
              {errors.legalPerson && <p className="text-red-500 text-xs mt-1">{errors.legalPerson}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">联系电话</label>
              <input className="merchant-form-input" placeholder="请输入联系电话" value={form.phone} onChange={set('phone')} />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">注册地址</label>
              <input className="merchant-form-input" placeholder="请输入注册地址" value={form.address} onChange={set('address')} />
              {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">所在地</label>
              <select className="merchant-form-select" value={form.district} onChange={set('district')}>
                <option value="">请选择</option>
                {DISTRICT_OPTIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">经营范围</label>
              <input className="merchant-form-input" placeholder="请输入经营范围" value={form.businessScope} onChange={set('businessScope')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">注册资本</label>
              <input className="merchant-form-input" placeholder="如：500万" value={form.registeredCapital} onChange={set('registeredCapital')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">联系人</label>
              <input className="merchant-form-input" placeholder="请输入联系人姓名" value={form.contactPerson} onChange={set('contactPerson')} />
              {errors.contactPerson && <p className="text-red-500 text-xs mt-1">{errors.contactPerson}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">联系人电话</label>
              <input className="merchant-form-input" placeholder="11 位手机号" maxLength={11} value={form.contactPhone} onChange={set('contactPhone')} />
              {errors.contactPhone && <p className="text-red-500 text-xs mt-1">{errors.contactPhone}</p>}
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
              <textarea className="merchant-form-input" rows={2} placeholder="选填" value={form.remark} onChange={set('remark')} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="merchant-action-btn" onClick={onClose}>取消</button>
            <button type="submit" className="merchant-action-btn merchant-action-btn--primary">
              {editing ? '保存修改' : '创建商户'}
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
  onImport: (records: Partial<Merchant>[]) => void;
  onClose: () => void;
}) {
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setTimeout(() => {
        const demo: Partial<Merchant>[] = [
          { name: '导入示例商户', creditCode: '91320305MA1XXXXX99', legalPerson: '张三', phone: '0516-87719999', address: '示例地址', district: '大泉街道', businessScope: '示例经营', registeredCapital: '100万', status: 'active', industry: '餐饮服务', contactPerson: '李四', contactPhone: '13900009999', remark: '批量导入' },
        ];
        onImport(demo);
      }, 800);
    }
  };

  const handleDownloadTemplate = () => {
    const headers = ['商户名称', '统一社会信用代码', '法定代表人', '联系电话', '注册地址', '所在地', '经营范围', '注册资本', '行业类别', '联系人', '联系人电话', '备注'];
    const sample = ['示例商户', '91320305MA1XXXXX99', '张三', '0516-87719999', '示例地址', '大泉街道', '示例经营', '100万', '餐饮服务', '李四', '13900009999', '示例数据'];
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + sample.join(',') + '\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '商户导入模板.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="merchant-modal-overlay" onClick={onClose}>
      <div className="merchant-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">导入商户</h2>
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
            <button type="button" className="merchant-action-btn" onClick={handleDownloadTemplate}>
              <Download size={14} />
              下载模板
            </button>
          </div>

          <label className="merchant-import-zone block cursor-pointer">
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
            </ul>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="merchant-action-btn" onClick={onClose}>取消</button>
          <button type="button" className="merchant-action-btn merchant-action-btn--primary" disabled={!fileName}>
            <Upload size={14} />
            导入
          </button>
        </div>
      </div>
    </div>
  );
}

function MerchantManageShell() {
  const [merchants, setMerchants] = useState<Merchant[]>(INITIAL_MERCHANTS);
  const [filterStatus, setFilterStatus] = useState<MerchantStatus | ''>('');
  const [filterIndustry, setFilterIndustry] = useState<string>('');
  const [filterDistrict, setFilterDistrict] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState<Merchant | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const handleExport = () => {
    const headers = ['编号', '商户名称', '统一社会信用代码', '法定代表人', '联系电话', '注册地址', '所在地', '经营范围', '注册资本', '行业类别', '联系人', '联系人电话', '状态', '关联优惠券', '备注', '创建时间', '更新时间'];
    const rows = merchants.map((m) => [
      m.id, m.name, m.creditCode, m.legalPerson, m.phone,
      m.address, m.district, m.businessScope, m.registeredCapital,
      m.industry, m.contactPerson, m.contactPhone, STATUS_LABEL[m.status],
      m.couponCount, m.remark, m.createdAt, m.updatedAt,
    ]);
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `商户数据_${generateDate(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('导出成功', 'success');
  };

  const filtered = useMemo(() => {
    return merchants.filter((m) => {
      if (filterStatus && m.status !== filterStatus) return false;
      if (filterIndustry && m.industry !== filterIndustry) return false;
      if (filterDistrict && m.district !== filterDistrict) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!m.name.toLowerCase().includes(q) && !m.creditCode.includes(q) && !m.legalPerson.toLowerCase().includes(q) && !m.contactPhone.includes(q)) return false;
      }
      return true;
    });
  }, [merchants, filterStatus, filterIndustry, filterDistrict, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const handleSave = (data: FormData) => {
    if (editing) {
      setMerchants((prev) =>
        prev.map((m) => m.id === editing.id ? { ...m, ...data, updatedAt: generateDate(0) } : m)
      );
      showToast('商户信息已更新', 'success');
    } else {
      const newMerchant: Merchant = {
        id: nextId(merchants),
        name: data.name,
        creditCode: data.creditCode,
        legalPerson: data.legalPerson,
        phone: data.phone,
        address: data.address,
        district: data.district,
        businessScope: data.businessScope,
        registeredCapital: data.registeredCapital,
        status: data.status,
        industry: data.industry,
        contactPerson: data.contactPerson,
        contactPhone: data.contactPhone,
        couponCount: 0,
        remark: data.remark,
        createdAt: generateDate(0),
        updatedAt: generateDate(0),
      };
      setMerchants((prev) => [newMerchant, ...prev]);
      showToast('商户已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
    resetPage();
  };

  const handleImport = (records: Partial<Merchant>[]) => {
    const imported: Merchant[] = records.map((r, i) => ({
      id: nextId(merchants) + String(i).padStart(2, '0'),
      name: r.name ?? '',
      creditCode: r.creditCode ?? '',
      legalPerson: r.legalPerson ?? '',
      phone: r.phone ?? '',
      address: r.address ?? '',
      district: r.district ?? '',
      businessScope: r.businessScope ?? '',
      registeredCapital: r.registeredCapital ?? '',
      status: r.status ?? 'active',
      industry: r.industry ?? '餐饮服务',
      contactPerson: r.contactPerson ?? '',
      contactPhone: r.contactPhone ?? '',
      couponCount: 0,
      remark: r.remark ?? '',
      createdAt: generateDate(0),
      updatedAt: generateDate(0),
    }));
    setMerchants((prev) => [...imported, ...prev]);
    setShowImport(false);
    showToast(`成功导入 ${imported.length} 条商户`, 'success');
    resetPage();
  };

  const handleDelete = (id: string) => {
    setMerchants((prev) => prev.filter((m) => m.id !== id));
    showToast('商户已删除', 'success');
  };

  const handleEdit = (merchant: Merchant) => {
    setEditing(merchant);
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
    const total = merchants.length;
    const active = merchants.filter((m) => m.status === 'active').length;
    const inactive = merchants.filter((m) => m.status === 'inactive').length;
    const suspended = merchants.filter((m) => m.status === 'suspended').length;
    const totalCoupons = merchants.reduce((s, m) => s + m.couponCount, 0);
    return { total, active, inactive, suspended, totalCoupons };
  }, [merchants]);

  return (
    <div className="merchant-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <MerchantFormModal
          editing={editing}
          initial={editing ? {
            name: editing.name,
            creditCode: editing.creditCode,
            legalPerson: editing.legalPerson,
            phone: editing.phone,
            address: editing.address,
            district: editing.district,
            businessScope: editing.businessScope,
            registeredCapital: editing.registeredCapital,
            status: editing.status,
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

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Store size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">商户管理</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 商户管理</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: '商户总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Store },
            { label: '营业中', value: stats.active, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Building2 },
            { label: '暂停营业', value: stats.suspended, color: 'text-amber-600', bg: 'bg-amber-50', icon: Ban },
            { label: '已停业', value: stats.inactive, color: 'text-red-600', bg: 'bg-red-50', icon: Building },
            { label: '关联优惠券', value: stats.totalCoupons, color: 'text-blue-600', bg: 'bg-blue-50', icon: Briefcase },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`merchant-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`merchant-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter + Action Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="merchant-filter-input" placeholder="搜索名称 / 信用代码 / 法人 / 联系人" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <select className="merchant-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as MerchantStatus | ''); resetPage(); }}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="merchant-form-select w-auto text-sm" value={filterIndustry} onChange={(e) => { setFilterIndustry(e.target.value); resetPage(); }}>
                <option value="">全部行业</option>
                {INDUSTRY_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select className="merchant-form-select w-auto text-sm" value={filterDistrict} onChange={(e) => { setFilterDistrict(e.target.value); resetPage(); }}>
                <option value="">全部区域</option>
                {DISTRICT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="merchant-action-btn" onClick={handleRefresh}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="merchant-action-btn" onClick={() => setShowImport(true)}>
              <Upload size={14} />
              导入
            </button>
            <button type="button" className="merchant-action-btn" onClick={handleExport}>
              <Download size={14} />
              导出
            </button>
            <button type="button" className="merchant-action-btn merchant-action-btn--primary" onClick={handleCreate}>
              <Plus size={14} />
              新增商户
            </button>
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="merchant-table-wrap">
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
                  <th>联系人电话</th>
                  <th>关联券数</th>
                  <th>状态</th>
                  <th style={{ width: 120 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无符合条件的商户</p>
                      <p className="text-xs mt-1">试试调整筛选条件或新增商户</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((merchant) => (
                    <tr key={merchant.id}>
                      <td className="font-mono text-xs text-gray-500">{merchant.id}</td>
                      <td className="font-medium text-sm max-w-[180px] truncate" title={merchant.name}>{merchant.name}</td>
                      <td className="font-mono text-xs text-gray-500">{merchant.creditCode}</td>
                      <td className="text-sm">{merchant.legalPerson}</td>
                      <td className="text-sm text-gray-500">
                        <span className="merchant-industry-badge">{merchant.industry}</span>
                      </td>
                      <td className="text-sm text-gray-500">{merchant.district}</td>
                      <td className="text-sm">{merchant.contactPerson}</td>
                      <td className="font-mono text-xs text-gray-500">{merchant.contactPhone}</td>
                      <td>
                        <span className={`text-sm font-medium ${merchant.couponCount > 0 ? 'text-indigo-600' : 'text-gray-300'}`}>
                          {merchant.couponCount}
                        </span>
                      </td>
                      <td><StatusBadge status={merchant.status} /></td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button type="button" className="merchant-action-btn" title="编辑" onClick={() => handleEdit(merchant)}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button" className="merchant-action-btn merchant-action-btn--danger" title="删除" onClick={() => handleDelete(merchant.id)}>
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
                <button type="button" className="merchant-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`merchant-pagination-btn ${safePage === pageNum ? 'merchant-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="merchant-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default MerchantManageShell;
