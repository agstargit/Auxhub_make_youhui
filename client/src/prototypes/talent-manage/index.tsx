/**
 * @name 人才管理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Download, Upload, Search, ChevronDown, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, CheckCircle2, AlertCircle, RefreshCw, FileText,
  Users, UserCheck, UserX, Clock, BookOpen, GraduationCap,
  LayoutDashboard, DollarSign, Store, Menu, Database,
  FileSearch, Wallet, AlertTriangle, Shield, FolderOpen, Building2,
  Gift, Archive, BarChart3, Receipt,   FileSpreadsheet,   ArrowUpDown,
} from 'lucide-react';
import CouponManageShell from '../coupon-manage/index.tsx';
import MerchantManageShell from '../merchant-manage/index.tsx';
import MerchantReviewShell from '../merchant-review/index.tsx';
import MerchantPublicityShell from '../merchant-publicity/index.tsx';
import TalentBenefitShell from '../talent-benefit/index.tsx';
import TalentPoolShell from '../talent-pool/index.tsx';
import TalentAccountShell from '../talent-account/index.tsx';
import AbnormalAlertShell from '../abnormal-alert/index.tsx';
import MerchantDirectoryShell from '../merchant-directory/index.tsx';
import MerchantSupervisionShell from '../merchant-supervision/index.tsx';
import MerchantEvaluationShell from '../merchant-evaluation/index.tsx';
import RedemptionRecordsShell from '../redemption-records/index.tsx';
import BatchApprovalShell from '../batch-approval/index.tsx';
import BatchReportShell from '../batch-report/index.tsx';
import MonthlyReconciliationShell from '../monthly-reconciliation/index.tsx';
import ReconciliationDiffShell from '../reconciliation-diff/index.tsx';
import MonthlySettlementShell from '../monthly-settlement/index.tsx';
import AnnualSettlementShell from '../annual-settlement/index.tsx';
import './style.css';

type TalentStatus = 'active' | 'probation' | 'inactive' | 'pending';
type TalentType = 'high_level' | 'urgent_need' | 'high_education' | 'skilled' | 'returned';
type Gender = 'male' | 'female';
type Education = 'phd' | 'master' | 'bachelor' | 'college' | 'other';

interface Talent {
  id: string;
  name: string;
  idNumber: string;
  gender: Gender;
  phone: string;
  education: Education;
  degree: string;
  school: string;
  major: string;
  title: string;
  position: string;
  company: string;
  talentType: TalentType;
  status: TalentStatus;
  district: string;
  remarks: string;
  createdAt: string;
  updatedAt: string;
}

const STATUS_OPTIONS: { value: TalentStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'active', label: '在职' },
  { value: 'probation', label: '试用期' },
  { value: 'inactive', label: '离职' },
  { value: 'pending', label: '待认定' },
];

const TYPE_OPTIONS: { value: TalentType | ''; label: string }[] = [
  { value: '', label: '全部类型' },
  { value: 'high_level', label: '高层次人才' },
  { value: 'urgent_need', label: '急需紧缺人才' },
  { value: 'high_education', label: '高学历人才' },
  { value: 'skilled', label: '技能人才' },
  { value: 'returned', label: '海归人才' },
];

const EDUCATION_OPTIONS: { value: Education | ''; label: string }[] = [
  { value: '', label: '全部学历' },
  { value: 'phd', label: '博士' },
  { value: 'master', label: '硕士' },
  { value: 'bachelor', label: '本科' },
  { value: 'college', label: '大专' },
  { value: 'other', label: '其他' },
];

const STATUS_LABEL: Record<TalentStatus, string> = {
  active: '在职',
  probation: '试用期',
  inactive: '离职',
  pending: '待认定',
};

const TYPE_LABEL: Record<TalentType, string> = {
  high_level: '高层次人才',
  urgent_need: '急需紧缺人才',
  high_education: '高学历人才',
  skilled: '技能人才',
  returned: '海归人才',
};

const GENDER_LABEL: Record<Gender, string> = {
  male: '男',
  female: '女',
};

const EDUCATION_LABEL: Record<Education, string> = {
  phd: '博士',
  master: '硕士',
  bachelor: '本科',
  college: '大专',
  other: '其他',
};

const INITIAL_TALENTS: Talent[] = [
  { id: 'T20260001', name: '张明', idNumber: '320305199001011234', gender: 'male', phone: '13800001001', education: 'phd', degree: '工学博士', school: '中国矿业大学', major: '计算机科学与技术', title: '教授', position: '技术总监', company: '徐州明芯半导体科技有限公司', talentType: 'high_level', status: 'active', district: '贾汪区茱萸山街道', remarks: '国家重点人才工程入选者', createdAt: '2025-01-15', updatedAt: '2026-05-20' },
  { id: 'T20260002', name: '李芳', idNumber: '320305198805152345', gender: 'female', phone: '13800001002', education: 'master', degree: '工学硕士', school: '江苏师范大学', major: '通信工程', title: '高级工程师', position: '研发经理', company: '徐州贾汪网络科技有限公司', talentType: 'urgent_need', status: 'active', district: '贾汪区大泉街道', remarks: '5G通信领域专家', createdAt: '2025-03-10', updatedAt: '2026-05-18' },
  { id: 'T20260003', name: '王强', idNumber: '320305199212033456', gender: 'male', phone: '13800001003', education: 'bachelor', degree: '管理学学士', school: '徐州工程学院', major: '工商管理', title: '经济师', position: '运营总监', company: '贾汪区大吴街道产业园运营公司', talentType: 'skilled', status: 'active', district: '贾汪区大吴街道', remarks: '园区运营管理骨干', createdAt: '2025-02-20', updatedAt: '2026-05-15' },
  { id: 'T20260004', name: '赵雪', idNumber: '320305198907214567', gender: 'female', phone: '13800001004', education: 'phd', degree: '理学博士', school: '徐州医科大学', major: '生物医药', title: '研究员', position: '研发总监', company: '徐州贾汪生物科技有限公司', talentType: 'high_level', status: 'active', district: '贾汪区青山泉镇', remarks: '省双创人才', createdAt: '2024-11-01', updatedAt: '2026-05-22' },
  { id: 'T20260005', name: '陈浩', idNumber: '320305199103115678', gender: 'male', phone: '13800001005', education: 'master', degree: '工程硕士', school: '中国矿业大学', major: '水利工程', title: '高级工程师', position: '项目经理', company: '贾汪区水利规划设计院', talentType: 'urgent_need', status: 'active', district: '贾汪区老矿街道', remarks: '', createdAt: '2025-06-01', updatedAt: '2026-04-30' },
  { id: 'T20260006', name: '孙莉', idNumber: '320305199406256789', gender: 'female', phone: '13800001006', education: 'master', degree: '文学硕士', school: '江苏师范大学', major: '教育学', title: '副教授', position: '副院长', company: '徐州贾汪职业技术学院', talentType: 'skilled', status: 'active', district: '贾汪区大泉街道', remarks: '技能人才培养项目负责人', createdAt: '2025-04-10', updatedAt: '2026-05-10' },
  { id: 'T20260007', name: '周涛', idNumber: '320305198711187890', gender: 'male', phone: '13800001007', education: 'phd', degree: '工学博士', school: '浙江大学', major: '人工智能', title: '教授', position: '首席科学家', company: '徐州贾汪现代农业发展研究院', talentType: 'high_level', status: 'active', district: '贾汪区塔山镇', remarks: '国家级领军人才', createdAt: '2024-09-15', updatedAt: '2026-05-25' },
  { id: 'T20260008', name: '吴迪', idNumber: '320305199508129012', gender: 'male', phone: '13800001008', education: 'bachelor', degree: '工学学士', school: '徐州工业职业技术学院', major: '机械工程', title: '工程师', position: '技术主管', company: '徐州贾汪智能制造有限公司', talentType: 'skilled', status: 'probation', district: '贾汪区紫庄镇', remarks: '新引进技能人才', createdAt: '2026-03-01', updatedAt: '2026-05-28' },
  { id: 'T20260009', name: '郑明', idNumber: '320305199211229123', gender: 'male', phone: '13800001009', education: 'phd', degree: '理学博士', school: '中国矿业大学', major: '材料科学', title: '研究员', position: '实验室主任', company: '徐州贾汪新材料重点实验室', talentType: 'high_level', status: 'inactive', district: '贾汪区江庄镇', remarks: '已离职赴海外深造', createdAt: '2024-06-01', updatedAt: '2026-04-01' },
  { id: 'T20260010', name: '黄丽', idNumber: '320305199307159234', gender: 'female', phone: '13800001010', education: 'master', degree: '管理学硕士', school: '江苏师范大学', major: '金融学', title: '高级经济师', position: '投资总监', company: '贾汪区转型发展引导基金', talentType: 'urgent_need', status: 'active', district: '贾汪区老矿街道', remarks: '金融人才引进计划', createdAt: '2025-08-20', updatedAt: '2026-05-12' },
  { id: 'T20260011', name: '许文', idNumber: '320305198605209345', gender: 'male', phone: '13800001011', education: 'college', degree: '', school: '徐州工业职业技术大学', major: '数控技术', title: '高级技师', position: '生产主管', company: '徐州贾汪精密机械制造公司', talentType: 'skilled', status: 'active', district: '贾汪区汴塘镇', remarks: '市技术能手', createdAt: '2025-01-05', updatedAt: '2026-05-08' },
  { id: 'T20260012', name: '何静', idNumber: '320305199803129456', gender: 'female', phone: '13800001012', education: 'master', degree: '文学硕士', school: '江苏师范大学', major: '英语语言文学', title: '讲师', position: '国际部主管', company: '贾汪区人才交流服务中心', talentType: 'returned', status: 'active', district: '贾汪区大泉街道', remarks: '英国留学归国', createdAt: '2025-09-01', updatedAt: '2026-05-20' },
  { id: 'T20260013', name: '马丁', idNumber: '320305199009185678', gender: 'male', phone: '13800001013', education: 'phd', degree: '工学博士', school: '清华大学', major: '微电子', title: '教授', position: '技术副总裁', company: '徐州贾汪芯片设计有限公司', talentType: 'high_education', status: 'active', district: '贾汪区潘安湖街道', remarks: '芯片产业重点引进', createdAt: '2025-11-10', updatedAt: '2026-05-26' },
  { id: 'T20260014', name: '杨柳', idNumber: '320305199211249012', gender: 'female', phone: '13800001014', education: 'phd', degree: '工学博士', school: '上海交通大学', major: '环境工程', title: '高级工程师', position: '环保技术顾问', company: '贾汪区环境科学研究所', talentType: 'high_education', status: 'probation', district: '贾汪区潘安湖街道', remarks: '博士后出站', createdAt: '2026-04-01', updatedAt: '2026-05-29' },
  { id: 'T20260015', name: '唐磊', idNumber: '320305199507159123', gender: 'male', phone: '13800001015', education: 'bachelor', degree: '艺术学学士', school: '徐州工程学院', major: '数字媒体', title: '设计师', position: '创意总监', company: '徐州贾汪汴塘镇文旅发展有限公司', talentType: 'returned', status: 'active', district: '贾汪区汴塘镇', remarks: '日本留学归国', createdAt: '2025-07-15', updatedAt: '2026-05-22' },
  { id: 'T20260016', name: '沈冰', idNumber: '320305198803279234', gender: 'female', phone: '13800001016', education: 'master', degree: '公共管理硕士', school: '复旦大学', major: '公共管理', title: '副研究员', position: '人才服务科科长', company: '贾汪区人才服务中心', talentType: 'urgent_need', status: 'active', district: '贾汪区大吴街道', remarks: '人才政策研究专家', createdAt: '2025-02-01', updatedAt: '2026-05-18' },
  { id: 'T20260017', name: '林峰', idNumber: '320305199308154567', gender: 'male', phone: '13800001017', education: 'phd', degree: '理学博士', school: '北京大学', major: '物理学', title: '教授', position: '研究院院长', company: '贾汪区转型发展研究院', talentType: 'high_level', status: 'active', district: '贾汪区大泉街道', remarks: '国家杰青', createdAt: '2024-12-01', updatedAt: '2026-05-28' },
  { id: 'T20260018', name: '陈思雨', idNumber: '320305199605187890', gender: 'female', phone: '13800001018', education: 'master', degree: '工学硕士', school: '徐州工程学院', major: '软件工程', title: '高级工程师', position: '技术经理', company: '贾汪区云计算科技有限公司', talentType: 'high_education', status: 'pending', district: '贾汪区青山泉镇', remarks: '待认定人才引进', createdAt: '2026-05-01', updatedAt: '2026-05-29' },
];

function StatusBadge({ status }: { status: TalentStatus }) {
  return (
    <span className={`talent-status-badge talent-status-badge--${status}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function TypeBadge({ type }: { type: TalentType }) {
  return (
    <span className={`talent-type-badge talent-type-badge--${type}`}>
      {TYPE_LABEL[type]}
    </span>
  );
}

function GenderBadge({ gender }: { gender: Gender }) {
  return (
    <span className={`talent-gender-badge talent-gender-badge--${gender}`}>
      {GENDER_LABEL[gender]}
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
    <div className={`talent-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function nextId(talents: Talent[]): string {
  const maxNum = talents.reduce((max, t) => {
    const n = parseInt(t.id.replace('T2026', ''), 10);
    return n > max ? n : max;
  }, 0);
  return `T2026${String(maxNum + 1).padStart(4, '0')}`;
}

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

interface FormData {
  name: string;
  idNumber: string;
  gender: Gender;
  phone: string;
  education: Education;
  degree: string;
  school: string;
  major: string;
  title: string;
  position: string;
  company: string;
  talentType: TalentType;
  status: TalentStatus;
  district: string;
  remarks: string;
}

const emptyForm: FormData = {
  name: '',
  idNumber: '',
  gender: 'male',
  phone: '',
  education: 'bachelor',
  degree: '',
  school: '',
  major: '',
  title: '',
  position: '',
  company: '',
  talentType: 'high_education',
  status: 'pending',
  district: '',
  remarks: '',
};

function TalentFormModal({
  editing,
  initial,
  onSave,
  onClose,
}: {
  editing: Talent | null;
  initial: FormData;
  onSave: (data: FormData) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<FormData>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const validate = useCallback((): boolean => {
    const errs: Partial<Record<keyof FormData, string>> = {};
    if (!form.name.trim()) errs.name = '请输入姓名';
    if (!form.idNumber.trim()) errs.idNumber = '请输入身份证号';
    else if (!/^\d{17}[\dXx]$/.test(form.idNumber.trim())) errs.idNumber = '身份证号格式不正确（18位）';
    if (!form.phone.trim()) errs.phone = '请输入手机号';
    else if (!/^1\d{10}$/.test(form.phone.trim())) errs.phone = '手机号格式不正确';
    if (!form.school.trim()) errs.school = '请输入毕业院校';
    if (!form.major.trim()) errs.major = '请输入专业';
    if (!form.company.trim()) errs.company = '请输入工作单位';
    if (!form.district.trim()) errs.district = '请输入所在地';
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
    <div className="talent-modal-overlay" onClick={onClose}>
      <div className="talent-modal-content bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑人才' : '新增人才'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">姓名</label>
              <input className="talent-form-input" placeholder="请输入姓名" value={form.name} onChange={set('name')} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">性别</label>
              <select className="talent-form-select" value={form.gender} onChange={set('gender')}>
                <option value="male">男</option>
                <option value="female">女</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">人才类型</label>
              <select className="talent-form-select" value={form.talentType} onChange={set('talentType')}>
                {TYPE_OPTIONS.filter((o) => o.value !== '').map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">身份证号码</label>
              <input className="talent-form-input" placeholder="18 位身份证号" maxLength={18} value={form.idNumber} onChange={set('idNumber')} />
              {errors.idNumber && <p className="text-red-500 text-xs mt-1">{errors.idNumber}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">手机号码</label>
              <input className="talent-form-input" placeholder="11 位手机号" maxLength={11} value={form.phone} onChange={set('phone')} />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">状态</label>
              <select className="talent-form-select" value={form.status} onChange={set('status')}>
                <option value="pending">待认定</option>
                <option value="probation">试用期</option>
                <option value="active">在职</option>
                <option value="inactive">离职</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">最高学历</label>
              <select className="talent-form-select" value={form.education} onChange={set('education')}>
                {EDUCATION_OPTIONS.filter((o) => o.value !== '').map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">学位</label>
              <input className="talent-form-input" placeholder="如：工学博士" value={form.degree} onChange={set('degree')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">毕业院校</label>
              <input className="talent-form-input" placeholder="请输入院校" value={form.school} onChange={set('school')} />
              {errors.school && <p className="text-red-500 text-xs mt-1">{errors.school}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">专业</label>
              <input className="talent-form-input" placeholder="请输入专业" value={form.major} onChange={set('major')} />
              {errors.major && <p className="text-red-500 text-xs mt-1">{errors.major}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">职称</label>
              <input className="talent-form-input" placeholder="如：高级工程师" value={form.title} onChange={set('title')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">职务</label>
              <input className="talent-form-input" placeholder="如：技术总监" value={form.position} onChange={set('position')} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">工作单位</label>
              <input className="talent-form-input" placeholder="请输入工作单位全称" value={form.company} onChange={set('company')} />
              {errors.company && <p className="text-red-500 text-xs mt-1">{errors.company}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">所在地</label>
              <select className="talent-form-select" value={form.district} onChange={set('district')}>
                <option value="">请选择</option>
                <option value="贾汪区大泉街道">贾汪区大泉街道</option>
                <option value="贾汪区老矿街道">贾汪区老矿街道</option>
                <option value="贾汪区大吴街道">贾汪区大吴街道</option>
                <option value="贾汪区潘安湖街道">贾汪区潘安湖街道</option>
                <option value="贾汪区茱萸山街道">贾汪区茱萸山街道</option>
                <option value="贾汪区青山泉镇">贾汪区青山泉镇</option>
                <option value="贾汪区紫庄镇">贾汪区紫庄镇</option>
                <option value="贾汪区塔山镇">贾汪区塔山镇</option>
                <option value="贾汪区汴塘镇">贾汪区汴塘镇</option>
                <option value="贾汪区江庄镇">贾汪区江庄镇</option>
              </select>
              {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
              <textarea className="talent-form-input" rows={2} placeholder="选填" value={form.remarks} onChange={set('remarks')} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="talent-action-btn" onClick={onClose}>取消</button>
            <button type="submit" className="talent-action-btn talent-action-btn--primary">
              {editing ? '保存修改' : '创建人才'}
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
  onImport: (records: Partial<Talent>[]) => void;
  onClose: () => void;
}) {
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setTimeout(() => {
        const demo: Partial<Talent>[] = [
          { name: '导入示例', idNumber: '320305199001011234', gender: 'male', phone: '13900001111', education: 'bachelor', school: '示例大学', major: '示例专业', company: '示例公司', talentType: 'high_education', status: 'pending', district: '贾汪区大泉街道', remarks: '批量导入' },
        ];
        onImport(demo);
      }, 800);
    }
  };

  const handleDownloadTemplate = () => {
    const headers = ['姓名', '身份证号', '性别(male/female)', '手机号', '学历(phd/master/bachelor/college/other)', '学位', '毕业院校', '专业', '职称', '职务', '工作单位', '人才类型(high_level/urgent_need/high_education/skilled/returned)', '所在地', '备注'];
    const sample = ['张三', '320305199001011234', 'male', '13900001111', 'bachelor', '工学学士', '示例大学', '示例专业', '工程师', '技术主管', '示例公司', 'high_education', '贾汪区大泉街道', '示例数据'];
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + sample.join(',') + '\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '人才导入模板.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="talent-modal-overlay" onClick={onClose}>
      <div className="talent-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">导入人才</h2>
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
            <button type="button" className="talent-action-btn" onClick={handleDownloadTemplate}>
              <Download size={14} />
              下载模板
            </button>
          </div>

          <label className="talent-import-zone block cursor-pointer">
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
              <li>性别字段填写：male（男）/ female（女）</li>
              <li>学历字段填写：phd / master / bachelor / college / other</li>
              <li>人才类型填写：high_level / urgent_need / high_education / skilled / returned</li>
              <li>身份证号须为 18 位，手机号须为 11 位</li>
              <li>批量导入最大支持 500 条记录</li>
            </ul>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="talent-action-btn" onClick={onClose}>取消</button>
          <button type="button" className="talent-action-btn talent-action-btn--primary" disabled={!fileName}>
            <Upload size={14} />
            导入
          </button>
        </div>
      </div>
    </div>
  );
}

function TalentManageShell() {
  const [talents, setTalents] = useState<Talent[]>(INITIAL_TALENTS);
  const [filterStatus, setFilterStatus] = useState<TalentStatus | ''>('');
  const [filterType, setFilterType] = useState<TalentType | ''>('');
  const [filterEducation, setFilterEducation] = useState<Education | ''>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState<Talent | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const handleExport = () => {
    const headers = ['编号', '姓名', '身份证号', '性别', '手机号', '学历', '学位', '毕业院校', '专业', '职称', '职务', '工作单位', '人才类型', '状态', '所在地', '备注', '创建时间', '更新时间'];
    const rows = talents.map((t) => [
      t.id, t.name, t.idNumber, GENDER_LABEL[t.gender], t.phone,
      EDUCATION_LABEL[t.education], t.degree, t.school, t.major, t.title,
      t.position, t.company, TYPE_LABEL[t.talentType], STATUS_LABEL[t.status],
      t.district, t.remarks, t.createdAt, t.updatedAt,
    ]);
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `人才数据_${generateDate(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('导出成功', 'success');
  };

  const filtered = useMemo(() => {
    return talents.filter((t) => {
      if (filterStatus && t.status !== filterStatus) return false;
      if (filterType && t.talentType !== filterType) return false;
      if (filterEducation && t.education !== filterEducation) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!t.name.toLowerCase().includes(q) && !t.idNumber.includes(q) && !t.phone.includes(q) && !t.company.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [talents, filterStatus, filterType, filterEducation, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const handleSave = (data: FormData) => {
    if (editing) {
      setTalents((prev) =>
        prev.map((t) => t.id === editing.id ? { ...t, ...data, updatedAt: generateDate(0) } : t)
      );
      showToast('人才信息已更新', 'success');
    } else {
      const newTalent: Talent = {
        id: nextId(talents),
        name: data.name,
        idNumber: data.idNumber,
        gender: data.gender,
        phone: data.phone,
        education: data.education,
        degree: data.degree,
        school: data.school,
        major: data.major,
        title: data.title,
        position: data.position,
        company: data.company,
        talentType: data.talentType,
        status: data.status,
        district: data.district,
        remarks: data.remarks,
        createdAt: generateDate(0),
        updatedAt: generateDate(0),
      };
      setTalents((prev) => [newTalent, ...prev]);
      showToast('人才已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
    resetPage();
  };

  const handleImport = (records: Partial<Talent>[]) => {
    const imported: Talent[] = records.map((r, i) => ({
      id: nextId(talents) + String(i).padStart(2, '0'),
      name: r.name ?? '',
      idNumber: r.idNumber ?? '',
      gender: r.gender ?? 'male',
      phone: r.phone ?? '',
      education: r.education ?? 'bachelor',
      degree: r.degree ?? '',
      school: r.school ?? '',
      major: r.major ?? '',
      title: r.title ?? '',
      position: r.position ?? '',
      company: r.company ?? '',
      talentType: r.talentType ?? 'high_education',
      status: r.status ?? 'pending',
      district: r.district ?? '',
      remarks: r.remarks ?? '',
      createdAt: generateDate(0),
      updatedAt: generateDate(0),
    }));
    setTalents((prev) => [...imported, ...prev]);
    setShowImport(false);
    showToast(`成功导入 ${imported.length} 条人才`, 'success');
    resetPage();
  };

  const handleDelete = (id: string) => {
    setTalents((prev) => prev.filter((t) => t.id !== id));
    showToast('人才已删除', 'success');
  };

  const handleEdit = (talent: Talent) => {
    setEditing(talent);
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
    const total = talents.length;
    const active = talents.filter((t) => t.status === 'active').length;
    const probation = talents.filter((t) => t.status === 'probation').length;
    const inactive = talents.filter((t) => t.status === 'inactive').length;
    const pending = talents.filter((t) => t.status === 'pending').length;
    return { total, active, probation, inactive, pending };
  }, [talents]);

  return (
    <div className="talent-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <TalentFormModal
          editing={editing}
          initial={editing ? {
            name: editing.name,
            idNumber: editing.idNumber,
            gender: editing.gender,
            phone: editing.phone,
            education: editing.education,
            degree: editing.degree,
            school: editing.school,
            major: editing.major,
            title: editing.title,
            position: editing.position,
            company: editing.company,
            talentType: editing.talentType,
            status: editing.status,
            district: editing.district,
            remarks: editing.remarks,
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
              <Users size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">人才管理</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 人才管理</p>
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
            { label: '人才总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Users },
            { label: '在职', value: stats.active, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: UserCheck },
            { label: '试用期', value: stats.probation, color: 'text-blue-600', bg: 'bg-blue-50', icon: Clock },
            { label: '离职', value: stats.inactive, color: 'text-red-600', bg: 'bg-red-50', icon: UserX },
            { label: '待认定', value: stats.pending, color: 'text-amber-600', bg: 'bg-amber-50', icon: BookOpen },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`talent-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`talent-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter + Action Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="talent-filter-input" placeholder="搜索姓名 / 身份证 / 手机号 / 单位" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <select className="talent-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as TalentStatus | ''); resetPage(); }}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="talent-form-select w-auto text-sm" value={filterType} onChange={(e) => { setFilterType(e.target.value as TalentType | ''); resetPage(); }}>
                {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="talent-form-select w-auto text-sm" value={filterEducation} onChange={(e) => { setFilterEducation(e.target.value as Education | ''); resetPage(); }}>
                {EDUCATION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="talent-action-btn" onClick={handleRefresh}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="talent-action-btn" onClick={() => setShowImport(true)}>
              <Upload size={14} />
              导入
            </button>
            <button type="button" className="talent-action-btn" onClick={handleExport}>
              <Download size={14} />
              导出
            </button>
            <button type="button" className="talent-action-btn talent-action-btn--primary" onClick={handleCreate}>
              <Plus size={14} />
              新增人才
            </button>
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="talent-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>编号</th>
                  <th>姓名</th>
                  <th>性别</th>
                  <th>身份证号</th>
                  <th>手机号</th>
                  <th>学历</th>
                  <th>人才类型</th>
                  <th>工作单位</th>
                  <th>所在地</th>
                  <th>状态</th>
                  <th style={{ width: 120 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无符合条件的人才</p>
                      <p className="text-xs mt-1">试试调整筛选条件或新增人才</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((talent) => (
                    <tr key={talent.id}>
                      <td className="font-mono text-xs text-gray-500">{talent.id}</td>
                      <td className="font-medium text-sm">{talent.name}</td>
                      <td><GenderBadge gender={talent.gender} /></td>
                      <td className="font-mono text-xs text-gray-500">{talent.idNumber}</td>
                      <td className="font-mono text-xs text-gray-500">{talent.phone}</td>
                      <td className="text-sm">{EDUCATION_LABEL[talent.education]}</td>
                      <td><TypeBadge type={talent.talentType} /></td>
                      <td className="text-sm max-w-[160px] truncate" title={talent.company}>{talent.company}</td>
                      <td className="text-sm text-gray-500">{talent.district}</td>
                      <td><StatusBadge status={talent.status} /></td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button type="button" className="talent-action-btn" title="编辑" onClick={() => handleEdit(talent)}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button" className="talent-action-btn talent-action-btn--danger" title="删除" onClick={() => handleDelete(talent.id)}>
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
                <button type="button" className="talent-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`talent-pagination-btn ${safePage === pageNum ? 'talent-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="talent-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

type AdminPage = 'talent' | 'coupon' | 'merchant' | 'benefit' | 'pool' | 'account' | 'alert' | 'review' | 'publicity' | 'directory' | 'supervision' | 'evaluation' | 'redemption' | 'batch-approval' | 'batch-report' | 'monthly-reconciliation' | 'reconciliation-diff' | 'monthly-settlement' | 'annual-settlement';

interface SubMenuItem {
  key: AdminPage;
  label: string;
  icon: typeof Users;
}

const MENU_ITEMS: ({ key: AdminPage; label: string; icon: typeof Users } | { label: string; icon: typeof Users; children: SubMenuItem[] })[] = [
  {
    label: '人才申审',
    icon: FileSearch,
    children: [
      { key: 'account', label: '人才权益账户', icon: Wallet },
      { key: 'alert', label: '异常行为预警与处理', icon: AlertTriangle },
    ],
  },
  {
    label: '人才与权益',
    icon: Users,
    children: [
      { key: 'benefit', label: '人才权益', icon: Gift },
      { key: 'pool', label: '人才库', icon: Archive },
    ],
  },
  {
    label: '商户入驻管理',
    icon: Store,
    children: [
      { key: 'review', label: '商户申报审核', icon: FileSearch },
      { key: 'publicity', label: '商户公示管理', icon: Shield },
      { key: 'directory', label: '商户名录管理', icon: Building2 },
      { key: 'supervision', label: '商户监管与预警', icon: Shield },
      { key: 'evaluation', label: '商户评价', icon: BarChart3 },
    ],
  },
  {
    label: '权益核销',
    icon: Receipt,
    children: [
      { key: 'redemption', label: '核销记录总览', icon: Receipt },
      { key: 'batch-approval', label: '批量核销审核', icon: FileSpreadsheet },
      { key: 'batch-report', label: '批量核销汇总报告', icon: BarChart3 },
    ],
  },
  {
    label: '对账结算',
    icon: BarChart3,
    children: [
      { key: 'monthly-reconciliation', label: '月度对账', icon: ArrowUpDown },
      { key: 'reconciliation-diff', label: '对账差异处理', icon: AlertCircle },
      { key: 'monthly-settlement', label: '月度结算报表生成', icon: FileSpreadsheet },
      { key: 'annual-settlement', label: '年度清算汇总', icon: BarChart3 },
    ],
  },
  {
    label: '冗余页面',
    icon: FolderOpen,
    children: [
      { key: 'talent', label: '人才管理', icon: Users },
      { key: 'merchant', label: '商户管理', icon: Store },
      { key: 'coupon', label: '人才优惠券管理', icon: DollarSign },
    ],
  },
];

function AdminLayout() {
  const [current, setCurrent] = useState<AdminPage>('talent');
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set());

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label); else next.add(label);
      return next;
    });
  };

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${collapsed ? 'admin-sidebar--collapsed' : ''}`}>
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-logo">
            <LayoutDashboard size={20} className="admin-sidebar-logo-icon" />
            {!collapsed && <span className="admin-sidebar-title">人才补贴系统</span>}
          </div>
          <button type="button" className="admin-collapse-btn" onClick={() => setCollapsed((v) => !v)}>
            <Menu size={16} />
          </button>
        </div>
        <nav className="admin-sidebar-nav">
          {MENU_ITEMS.map((item) => {
            if ('children' in item) {
              const Icon = item.icon;
              const isGroupActive = item.children.some((c) => current === c.key);
              const isOpen = openGroups.has(item.label);
              return (
                <div key={item.label}>
                  <button
                    type="button"
                    className={`admin-menu-item ${isGroupActive ? 'admin-menu-item--active' : ''}`}
                    onClick={() => toggleGroup(item.label)}
                  >
                    <Icon size={18} />
                    {!collapsed && <span>{item.label}</span>}
                    {!collapsed && <ChevronDown size={14} className={`ml-auto transition-transform ${isOpen ? '' : '-rotate-90'}`} />}
                  </button>
                  {!collapsed && isOpen && (
                    <div className="admin-submenu">
                      {item.children.map((child) => {
                        const ChildIcon = child.icon;
                        const active = current === child.key;
                        return (
                          <button
                            key={child.key}
                            type="button"
                            className={`admin-submenu-item ${active ? 'admin-submenu-item--active' : ''}`}
                            onClick={() => setCurrent(child.key)}
                          >
                            <ChildIcon size={16} />
                            <span>{child.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }
            const Icon = item.icon;
            const active = current === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`admin-menu-item ${active ? 'admin-menu-item--active' : ''}`}
                onClick={() => setCurrent(item.key)}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </aside>
      <div className="admin-main">
        {current === 'account' ? <TalentAccountShell /> : current === 'alert' ? <AbnormalAlertShell /> : current === 'benefit' ? <TalentBenefitShell /> : current === 'pool' ? <TalentPoolShell /> : current === 'redemption' ? <RedemptionRecordsShell /> : current === 'batch-approval' ? <BatchApprovalShell /> : current === 'batch-report' ? <BatchReportShell /> : current === 'monthly-reconciliation' ? <MonthlyReconciliationShell /> : current === 'reconciliation-diff' ? <ReconciliationDiffShell /> : current === 'monthly-settlement' ? <MonthlySettlementShell /> : current === 'annual-settlement' ? <AnnualSettlementShell /> : current === 'talent' ? <TalentManageShell /> : current === 'merchant' ? <MerchantManageShell /> : current === 'review' ? <MerchantReviewShell /> : current === 'publicity' ? <MerchantPublicityShell /> : current === 'directory' ? <MerchantDirectoryShell /> : current === 'supervision' ? <MerchantSupervisionShell /> : current === 'evaluation' ? <MerchantEvaluationShell /> : <CouponManageShell />}
      </div>
    </div>
  );
}

export { TalentManageShell };
export default AdminLayout;
