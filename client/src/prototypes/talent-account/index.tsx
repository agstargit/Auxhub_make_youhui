/**
 * @name 人才权益账户
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Download, Upload, Search, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, CheckCircle2, AlertCircle, RefreshCw, FileText,
  Users, UserCheck, UserX, Clock, Lock, Unlock, Key,
  Wallet, IdCard, ShieldOff,
} from 'lucide-react';
import './style.css';

type AccountStatus = 'normal' | 'frozen' | 'disabled';
type Gender = 'male' | 'female';
type Education = 'phd' | 'master' | 'bachelor' | 'college' | 'other';
type TalentType = 'high_level' | 'urgent_need' | 'high_education' | 'skilled' | 'returned';
type OperationTab = 'account' | 'maintenance';

interface TalentAccount {
  id: string;
  name: string;
  phone: string;
  idNumber: string;
  email: string;
  gender: Gender;
  birthDate: string;
  education: Education;
  school: string;
  major: string;
  degree: string;
  title: string;
  position: string;
  company: string;
  talentType: TalentType;
  accountStatus: AccountStatus;
  passwordUpdatedAt: string;
  lastLoginAt: string;
  createdAt: string;
  updatedAt: string;
  remarks: string;
}

const STATUS_OPTIONS: { value: AccountStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'normal', label: '正常' },
  { value: 'frozen', label: '已冻结' },
  { value: 'disabled', label: '已停用' },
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

const STATUS_LABEL: Record<AccountStatus, string> = {
  normal: '正常',
  frozen: '已冻结',
  disabled: '已停用',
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

const INITIAL_ACCOUNTS: TalentAccount[] = [
  { id: 'TA20260001', name: '张明', phone: '13800001001', idNumber: '320305199001011234', email: 'zhangming@example.com', gender: 'male', birthDate: '1990-01-01', education: 'phd', school: '中国矿业大学', major: '计算机科学与技术', degree: '工学博士', title: '教授', position: '技术总监', company: '徐州明芯半导体科技有限公司', talentType: 'high_level', accountStatus: 'normal', passwordUpdatedAt: '2026-05-15', lastLoginAt: '2026-06-02 09:30:15', createdAt: '2025-01-15', updatedAt: '2026-05-20', remarks: '国家重点人才工程入选者' },
  { id: 'TA20260002', name: '李芳', phone: '13800001002', idNumber: '320305198805152345', email: 'lifang@example.com', gender: 'female', birthDate: '1988-05-15', education: 'master', school: '江苏师范大学', major: '通信工程', degree: '工学硕士', title: '高级工程师', position: '研发经理', company: '徐州贾汪网络科技有限公司', talentType: 'urgent_need', accountStatus: 'normal', passwordUpdatedAt: '2026-04-20', lastLoginAt: '2026-06-03 08:15:00', createdAt: '2025-03-10', updatedAt: '2026-05-18', remarks: '5G通信领域专家' },
  { id: 'TA20260003', name: '王强', phone: '13800001003', idNumber: '320305199212033456', email: 'wangqiang@example.com', gender: 'male', birthDate: '1992-12-03', education: 'bachelor', school: '徐州工程学院', major: '工商管理', degree: '管理学学士', title: '经济师', position: '运营总监', company: '贾汪区大吴街道产业园运营公司', talentType: 'skilled', accountStatus: 'frozen', passwordUpdatedAt: '2026-01-10', lastLoginAt: '2026-05-20 14:22:10', createdAt: '2025-02-20', updatedAt: '2026-05-15', remarks: '账户异常登录触发冻结' },
  { id: 'TA20260004', name: '赵雪', phone: '13800001004', idNumber: '320305198907214567', email: 'zhaoxue@example.com', gender: 'female', birthDate: '1989-07-21', education: 'phd', school: '徐州医科大学', major: '生物医药', degree: '理学博士', title: '研究员', position: '研发总监', company: '徐州贾汪生物科技有限公司', talentType: 'high_level', accountStatus: 'normal', passwordUpdatedAt: '2026-05-01', lastLoginAt: '2026-06-01 16:45:30', createdAt: '2024-11-01', updatedAt: '2026-05-22', remarks: '省双创人才' },
  { id: 'TA20260005', name: '陈浩', phone: '13800001005', idNumber: '320305199103115678', email: 'chenhao@example.com', gender: 'male', birthDate: '1991-03-11', education: 'master', school: '中国矿业大学', major: '水利工程', degree: '工程硕士', title: '高级工程师', position: '项目经理', company: '贾汪区水利规划设计院', talentType: 'urgent_need', accountStatus: 'disabled', passwordUpdatedAt: '2025-12-01', lastLoginAt: '2026-04-28 10:00:00', createdAt: '2025-06-01', updatedAt: '2026-04-30', remarks: '账户已注销' },
  { id: 'TA20260006', name: '孙莉', phone: '13800001006', idNumber: '320305199406256789', email: 'sunli@example.com', gender: 'female', birthDate: '1994-06-25', education: 'master', school: '江苏师范大学', major: '教育学', degree: '文学硕士', title: '副教授', position: '副院长', company: '徐州贾汪职业技术学院', talentType: 'skilled', accountStatus: 'normal', passwordUpdatedAt: '2026-03-15', lastLoginAt: '2026-06-02 11:30:00', createdAt: '2025-04-10', updatedAt: '2026-05-10', remarks: '技能人才培养项目负责人' },
  { id: 'TA20260007', name: '周涛', phone: '13800001007', idNumber: '320305198711187890', email: 'zhoutao@example.com', gender: 'male', birthDate: '1987-11-18', education: 'phd', school: '浙江大学', major: '人工智能', degree: '工学博士', title: '教授', position: '首席科学家', company: '徐州贾汪现代农业发展研究院', talentType: 'high_level', accountStatus: 'normal', passwordUpdatedAt: '2026-05-28', lastLoginAt: '2026-06-03 07:55:20', createdAt: '2024-09-15', updatedAt: '2026-05-25', remarks: '国家级领军人才' },
  { id: 'TA20260008', name: '吴迪', phone: '13800001008', idNumber: '320305199508129012', email: 'wudi@example.com', gender: 'male', birthDate: '1995-08-12', education: 'bachelor', school: '徐州工业职业技术学院', major: '机械工程', degree: '工学学士', title: '工程师', position: '技术主管', company: '徐州贾汪智能制造有限公司', talentType: 'skilled', accountStatus: 'normal', passwordUpdatedAt: '2026-04-01', lastLoginAt: '2026-06-01 14:10:45', createdAt: '2026-03-01', updatedAt: '2026-05-28', remarks: '新引进技能人才' },
  { id: 'TA20260009', name: '郑明', phone: '13800001009', idNumber: '320305199211229123', email: 'zhengming@example.com', gender: 'male', birthDate: '1992-11-22', education: 'phd', school: '中国矿业大学', major: '材料科学', degree: '理学博士', title: '研究员', position: '实验室主任', company: '徐州贾汪新材料重点实验室', talentType: 'high_level', accountStatus: 'frozen', passwordUpdatedAt: '2026-02-10', lastLoginAt: '2026-05-10 09:00:00', createdAt: '2024-06-01', updatedAt: '2026-04-01', remarks: '密码连续错误触发冻结' },
  { id: 'TA20260010', name: '黄丽', phone: '13800001010', idNumber: '320305199307159234', email: 'huangli@example.com', gender: 'female', birthDate: '1993-07-15', education: 'master', school: '江苏师范大学', major: '金融学', degree: '管理学硕士', title: '高级经济师', position: '投资总监', company: '贾汪区转型发展引导基金', talentType: 'urgent_need', accountStatus: 'normal', passwordUpdatedAt: '2026-05-20', lastLoginAt: '2026-06-02 17:00:00', createdAt: '2025-08-20', updatedAt: '2026-05-12', remarks: '金融人才引进计划' },
  { id: 'TA20260011', name: '许文', phone: '13800001011', idNumber: '320305198605209345', email: 'xuwen@example.com', gender: 'male', birthDate: '1986-05-20', education: 'college', school: '徐州工业职业技术大学', major: '数控技术', degree: '', title: '高级技师', position: '生产主管', company: '徐州贾汪精密机械制造公司', talentType: 'skilled', accountStatus: 'normal', passwordUpdatedAt: '2026-04-10', lastLoginAt: '2026-06-03 06:30:00', createdAt: '2025-01-05', updatedAt: '2026-05-08', remarks: '市技术能手' },
  { id: 'TA20260012', name: '何静', phone: '13800001012', idNumber: '320305199803129456', email: 'hejing@example.com', gender: 'female', birthDate: '1998-03-12', education: 'master', school: '江苏师范大学', major: '英语语言文学', degree: '文学硕士', title: '讲师', position: '国际部主管', company: '贾汪区人才交流服务中心', talentType: 'returned', accountStatus: 'normal', passwordUpdatedAt: '2026-05-10', lastLoginAt: '2026-06-01 10:20:00', createdAt: '2025-09-01', updatedAt: '2026-05-20', remarks: '英国留学归国' },
  { id: 'TA20260013', name: '马丁', phone: '13800001013', idNumber: '320305199009185678', email: 'mading@example.com', gender: 'male', birthDate: '1990-09-18', education: 'phd', school: '清华大学', major: '微电子', degree: '工学博士', title: '教授', position: '技术副总裁', company: '徐州贾汪芯片设计有限公司', talentType: 'high_education', accountStatus: 'frozen', passwordUpdatedAt: '2026-03-20', lastLoginAt: '2026-05-25 15:30:00', createdAt: '2025-11-10', updatedAt: '2026-05-26', remarks: '芯片产业重点引进，待补全资料' },
  { id: 'TA20260014', name: '杨柳', phone: '13800001014', idNumber: '320305199211249012', email: 'yangliu@example.com', gender: 'female', birthDate: '1992-11-24', education: 'phd', school: '上海交通大学', major: '环境工程', degree: '工学博士', title: '高级工程师', position: '环保技术顾问', company: '贾汪区环境科学研究所', talentType: 'high_education', accountStatus: 'disabled', passwordUpdatedAt: '2026-04-01', lastLoginAt: '2026-05-29 08:00:00', createdAt: '2026-04-01', updatedAt: '2026-05-29', remarks: '超期未激活已停用' },
  { id: 'TA20260015', name: '唐磊', phone: '13800001015', idNumber: '320305199507159123', email: 'tanglei@example.com', gender: 'male', birthDate: '1995-07-15', education: 'bachelor', school: '徐州工程学院', major: '数字媒体', degree: '艺术学学士', title: '设计师', position: '创意总监', company: '徐州贾汪汴塘镇文旅发展有限公司', talentType: 'returned', accountStatus: 'normal', passwordUpdatedAt: '2026-04-25', lastLoginAt: '2026-06-02 13:00:00', createdAt: '2025-07-15', updatedAt: '2026-05-22', remarks: '日本留学归国' },
];

function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return (
    <span className={`account-status-badge account-status-badge--${status}`}>
      {status === 'frozen' && <Lock size={12} />}
      {status === 'disabled' && <ShieldOff size={12} />}
      {status === 'normal' && <CheckCircle2 size={12} />}
      {STATUS_LABEL[status]}
    </span>
  );
}

function TypeBadge({ type }: { type: TalentType }) {
  return (
    <span className={`account-type-badge account-type-badge--${type}`}>
      {TYPE_LABEL[type]}
    </span>
  );
}

function GenderBadge({ gender }: { gender: Gender }) {
  return (
    <span className={`account-gender-badge account-gender-badge--${gender}`}>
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
    <div className={`account-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function nextId(accounts: TalentAccount[]): string {
  const maxNum = accounts.reduce((max, t) => {
    const n = parseInt(t.id.replace('TA2026', ''), 10);
    return n > max ? n : max;
  }, 0);
  return `TA2026${String(maxNum + 1).padStart(4, '0')}`;
}

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

interface AccountFormData {
  name: string;
  phone: string;
  idNumber: string;
  email: string;
  gender: Gender;
  birthDate: string;
  education: Education;
  school: string;
  major: string;
  degree: string;
  title: string;
  position: string;
  company: string;
  talentType: TalentType;
  accountStatus: AccountStatus;
  remarks: string;
}

const emptyForm: AccountFormData = {
  name: '',
  phone: '',
  idNumber: '',
  email: '',
  gender: 'male',
  birthDate: '',
  education: 'bachelor',
  school: '',
  major: '',
  degree: '',
  title: '',
  position: '',
  company: '',
  talentType: 'high_education',
  accountStatus: 'normal',
  remarks: '',
};

function AccountFormModal({
  editing,
  initial,
  onSave,
  onClose,
}: {
  editing: TalentAccount | null;
  initial: AccountFormData;
  onSave: (data: AccountFormData) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<AccountFormData>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof AccountFormData, string>>>({});

  const validate = useCallback((): boolean => {
    const errs: Partial<Record<keyof AccountFormData, string>> = {};
    if (!form.name.trim()) errs.name = '请输入姓名';
    if (!form.idNumber.trim()) errs.idNumber = '请输入身份证号';
    else if (!/^\d{17}[\dXx]$/.test(form.idNumber.trim())) errs.idNumber = '身份证号格式不正确（18位）';
    if (!form.phone.trim()) errs.phone = '请输入手机号';
    else if (!/^1\d{10}$/.test(form.phone.trim())) errs.phone = '手机号格式不正确';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = '邮箱格式不正确';
    if (!form.school.trim()) errs.school = '请输入毕业院校';
    if (!form.major.trim()) errs.major = '请输入专业';
    if (!form.company.trim()) errs.company = '请输入工作单位';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [form]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSave(form);
  };

  const set = (key: keyof AccountFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  return (
    <div className="account-modal-overlay" onClick={onClose}>
      <div className="account-modal-content bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑账户' : '新增账户'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* 基本信息 */}
          <div>
            <h3 className="text-sm font-semibold text-indigo-600 mb-3 flex items-center gap-2">
              <IdCard size={14} />
              基本信息
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">姓名</label>
                <input className="account-form-input" placeholder="请输入姓名" value={form.name} onChange={set('name')} />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">性别</label>
                <select className="account-form-select" value={form.gender} onChange={set('gender')}>
                  <option value="male">男</option>
                  <option value="female">女</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">出生日期</label>
                <input className="account-form-input" type="date" value={form.birthDate} onChange={set('birthDate')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">身份证号码</label>
                <input className="account-form-input" placeholder="18 位身份证号" maxLength={18} value={form.idNumber} onChange={set('idNumber')} />
                {errors.idNumber && <p className="text-red-500 text-xs mt-1">{errors.idNumber}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">手机号码</label>
                <input className="account-form-input" placeholder="11 位手机号" maxLength={11} value={form.phone} onChange={set('phone')} />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">电子邮箱</label>
                <input className="account-form-input" placeholder="请输入邮箱" value={form.email} onChange={set('email')} />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
            </div>
          </div>

          {/* 教育背景 */}
          <div className="border-t border-gray-100 pt-5">
            <h3 className="text-sm font-semibold text-indigo-600 mb-3 flex items-center gap-2">
              <Users size={14} />
              教育背景
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">最高学历</label>
                <select className="account-form-select" value={form.education} onChange={set('education')}>
                  {EDUCATION_OPTIONS.filter((o) => o.value !== '').map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">学位</label>
                <input className="account-form-input" placeholder="如：工学博士" value={form.degree} onChange={set('degree')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">毕业院校</label>
                <input className="account-form-input" placeholder="请输入院校" value={form.school} onChange={set('school')} />
                {errors.school && <p className="text-red-500 text-xs mt-1">{errors.school}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">专业</label>
                <input className="account-form-input" placeholder="请输入专业" value={form.major} onChange={set('major')} />
                {errors.major && <p className="text-red-500 text-xs mt-1">{errors.major}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">职称</label>
                <input className="account-form-input" placeholder="如：高级工程师" value={form.title} onChange={set('title')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">职务</label>
                <input className="account-form-input" placeholder="如：技术总监" value={form.position} onChange={set('position')} />
              </div>
            </div>
          </div>

          {/* 工作与账户信息 */}
          <div className="border-t border-gray-100 pt-5">
            <h3 className="text-sm font-semibold text-indigo-600 mb-3 flex items-center gap-2">
              <Wallet size={14} />
              工作与账户信息
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">工作单位</label>
                <input className="account-form-input" placeholder="请输入工作单位全称" value={form.company} onChange={set('company')} />
                {errors.company && <p className="text-red-500 text-xs mt-1">{errors.company}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">人才类型</label>
                <select className="account-form-select" value={form.talentType} onChange={set('talentType')}>
                  {TYPE_OPTIONS.filter((o) => o.value !== '').map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">账户状态</label>
                <select className="account-form-select" value={form.accountStatus} onChange={set('accountStatus')}>
                  <option value="normal">正常</option>
                  <option value="frozen">已冻结</option>
                  <option value="disabled">已停用</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
                <textarea className="account-form-input" rows={2} placeholder="选填" value={form.remarks} onChange={set('remarks')} />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="account-action-btn" onClick={onClose}>取消</button>
            <button type="submit" className="account-action-btn account-action-btn--primary">
              {editing ? '保存修改' : '创建账户'}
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
  onImport: (records: Partial<TalentAccount>[]) => void;
  onClose: () => void;
}) {
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setTimeout(() => {
        const demo: Partial<TalentAccount>[] = [
          { name: '导入示例', phone: '13900001111', idNumber: '320305199001011234', email: '', gender: 'male', birthDate: '1990-01-01', education: 'bachelor', school: '示例大学', major: '示例专业', company: '示例公司', talentType: 'high_education', accountStatus: 'normal', remarks: '批量导入' },
        ];
        onImport(demo);
      }, 800);
    }
  };

  const handleDownloadTemplate = () => {
    const headers = ['姓名', '手机号', '身份证号', '邮箱', '性别(male/female)', '出生日期', '学历(phd/master/bachelor/college/other)', '学位', '毕业院校', '专业', '职称', '职务', '工作单位', '人才类型(high_level/urgent_need/high_education/skilled/returned)', '备注'];
    const sample = ['张三', '13900001111', '320305199001011234', '', 'male', '1990-01-01', 'bachelor', '工学学士', '示例大学', '示例专业', '工程师', '技术主管', '示例公司', 'high_education', '示例数据'];
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + sample.join(',') + '\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '人才权益账户导入模板.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="account-modal-overlay" onClick={onClose}>
      <div className="account-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">导入账户</h2>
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
            <button type="button" className="account-action-btn" onClick={handleDownloadTemplate}>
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
              <li>性别字段填写：male（男）/ female（女）</li>
              <li>学历字段填写：phd / master / bachelor / college / other</li>
              <li>人才类型填写：high_level / urgent_need / high_education / skilled / returned</li>
              <li>身份证号须为 18 位，手机号须为 11 位</li>
              <li>批量导入最大支持 500 条记录</li>
            </ul>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="account-action-btn" onClick={onClose}>取消</button>
          <button type="button" className="account-action-btn account-action-btn--primary" disabled={!fileName}>
            <Upload size={14} />
            导入
          </button>
        </div>
      </div>
    </div>
  );
}

function PasswordModal({
  account,
  onSave,
  onClose,
}: {
  account: TalentAccount;
  onSave: (id: string, password: string) => void;
  onClose: () => void;
}) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('请输入新密码');
      return;
    }
    if (password.length < 8) {
      setError('密码长度不能少于8位');
      return;
    }
    if (password !== confirm) {
      setError('两次输入的密码不一致');
      return;
    }
    onSave(account.id, password);
  };

  return (
    <div className="account-modal-overlay" onClick={onClose}>
      <div className="account-modal-content bg-white rounded-xl shadow-2xl w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Key size={18} className="text-indigo-500" />
            密码设置 - {account.name}
          </h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">新密码</label>
            <input className="account-form-input" type="password" placeholder="至少8位密码" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">确认密码</label>
            <input className="account-form-input" type="password" placeholder="再次输入新密码" value={confirm} onChange={(e) => { setConfirm(e.target.value); setError(''); }} />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="bg-amber-50 rounded-lg p-3 text-xs text-amber-700">
            <p className="font-medium mb-1">密码规则</p>
            <ul className="space-y-0.5 list-disc list-inside text-amber-600">
              <li>密码长度至少 8 位</li>
              <li>建议包含字母、数字和特殊字符</li>
              <li>修改后账户将在下次登录时生效</li>
            </ul>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="account-action-btn" onClick={onClose}>取消</button>
            <button type="submit" className="account-action-btn account-action-btn--primary">
              <Key size={14} />
              确认修改
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MaintenanceModal({
  account,
  onSave,
  onClose,
}: {
  account: TalentAccount;
  onSave: (id: string, updates: Partial<TalentAccount>) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    company: account.company,
    position: account.position,
    title: account.title,
    phone: account.phone,
    email: account.email,
    remarks: account.remarks,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(account.id, form);
  };

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  return (
    <div className="account-modal-overlay" onClick={onClose}>
      <div className="account-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Edit2 size={18} className="text-indigo-500" />
            账户维护 - {account.name}
          </h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">工作单位</label>
              <input className="account-form-input" value={form.company} onChange={set('company')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">职务</label>
              <input className="account-form-input" value={form.position} onChange={set('position')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">职称</label>
              <input className="account-form-input" value={form.title} onChange={set('title')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">手机号</label>
              <input className="account-form-input" value={form.phone} onChange={set('phone')} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">电子邮箱</label>
              <input className="account-form-input" value={form.email} onChange={set('email')} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
              <textarea className="account-form-input" rows={2} value={form.remarks} onChange={set('remarks')} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="account-action-btn" onClick={onClose}>取消</button>
            <button type="submit" className="account-action-btn account-action-btn--primary">
              保存维护
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TalentAccountShell() {
  const [accounts, setAccounts] = useState<TalentAccount[]>(INITIAL_ACCOUNTS);
  const [filterStatus, setFilterStatus] = useState<AccountStatus | ''>('');
  const [filterType, setFilterType] = useState<TalentType | ''>('');
  const [filterEducation, setFilterEducation] = useState<Education | ''>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showPassword, setShowPassword] = useState<TalentAccount | null>(null);
  const [showMaintenance, setShowMaintenance] = useState<TalentAccount | null>(null);
  const [editing, setEditing] = useState<TalentAccount | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const handleExport = () => {
    const headers = ['编号', '姓名', '手机号', '身份证号', '邮箱', '性别', '出生日期', '学历', '学位', '毕业院校', '专业', '职称', '职务', '工作单位', '人才类型', '账户状态', '密码更新日期', '最近登录', '创建时间', '更新时间', '备注'];
    const rows = accounts.map((t) => [
      t.id, t.name, t.phone, t.idNumber, t.email, GENDER_LABEL[t.gender],
      t.birthDate, EDUCATION_LABEL[t.education], t.degree, t.school, t.major,
      t.title, t.position, t.company, TYPE_LABEL[t.talentType],
      STATUS_LABEL[t.accountStatus], t.passwordUpdatedAt, t.lastLoginAt,
      t.createdAt, t.updatedAt, t.remarks,
    ]);
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `人才权益账户_${generateDate(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('导出成功', 'success');
  };

  const filtered = useMemo(() => {
    return accounts.filter((t) => {
      if (filterStatus && t.accountStatus !== filterStatus) return false;
      if (filterType && t.talentType !== filterType) return false;
      if (filterEducation && t.education !== filterEducation) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!t.name.toLowerCase().includes(q) && !t.idNumber.includes(q) && !t.phone.includes(q) && !t.company.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [accounts, filterStatus, filterType, filterEducation, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const handleSave = (data: AccountFormData) => {
    if (editing) {
      setAccounts((prev) =>
        prev.map((t) => t.id === editing.id ? {
          ...t,
          ...data,
          updatedAt: generateDate(0),
          passwordUpdatedAt: t.passwordUpdatedAt,
          lastLoginAt: t.lastLoginAt,
          createdAt: t.createdAt,
        } : t)
      );
      showToast('账户信息已更新', 'success');
    } else {
      const newAccount: TalentAccount = {
        id: nextId(accounts),
        name: data.name,
        phone: data.phone,
        idNumber: data.idNumber,
        email: data.email,
        gender: data.gender,
        birthDate: data.birthDate,
        education: data.education,
        school: data.school,
        major: data.major,
        degree: data.degree,
        title: data.title,
        position: data.position,
        company: data.company,
        talentType: data.talentType,
        accountStatus: data.accountStatus,
        passwordUpdatedAt: '',
        lastLoginAt: '',
        createdAt: generateDate(0),
        updatedAt: generateDate(0),
        remarks: data.remarks,
      };
      setAccounts((prev) => [newAccount, ...prev]);
      showToast('账户已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
    resetPage();
  };

  const handleImport = (records: Partial<TalentAccount>[]) => {
    const imported: TalentAccount[] = records.map((r, i) => ({
      id: nextId(accounts) + String(i).padStart(2, '0'),
      name: r.name ?? '',
      phone: r.phone ?? '',
      idNumber: r.idNumber ?? '',
      email: r.email ?? '',
      gender: r.gender ?? 'male',
      birthDate: r.birthDate ?? '',
      education: r.education ?? 'bachelor',
      school: r.school ?? '',
      major: r.major ?? '',
      degree: r.degree ?? '',
      title: r.title ?? '',
      position: r.position ?? '',
      company: r.company ?? '',
      talentType: r.talentType ?? 'high_education',
      accountStatus: r.accountStatus ?? 'normal',
      passwordUpdatedAt: '',
      lastLoginAt: '',
      createdAt: generateDate(0),
      updatedAt: generateDate(0),
      remarks: r.remarks ?? '',
    }));
    setAccounts((prev) => [...imported, ...prev]);
    setShowImport(false);
    showToast(`成功导入 ${imported.length} 条账户`, 'success');
    resetPage();
  };

  const handleDelete = (id: string) => {
    setAccounts((prev) => prev.filter((t) => t.id !== id));
    showToast('账户已删除', 'success');
  };

  const handleEdit = (account: TalentAccount) => {
    setEditing(account);
    setShowForm(true);
  };

  const handleCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleRefresh = () => {
    showToast('数据已刷新', 'success');
  };

  const handleFreeze = (id: string) => {
    setAccounts((prev) =>
      prev.map((t) => t.id === id ? { ...t, accountStatus: 'frozen', updatedAt: generateDate(0) } : t)
    );
    showToast('账户已冻结', 'success');
  };

  const handleUnfreeze = (id: string) => {
    setAccounts((prev) =>
      prev.map((t) => t.id === id ? { ...t, accountStatus: 'normal', updatedAt: generateDate(0) } : t)
    );
    showToast('账户已解冻', 'success');
  };

  const handlePasswordSave = (id: string, _password: string) => {
    setAccounts((prev) =>
      prev.map((t) => t.id === id ? { ...t, passwordUpdatedAt: generateDate(0), updatedAt: generateDate(0) } : t)
    );
    setShowPassword(null);
    showToast('密码已重置', 'success');
  };

  const handleMaintenanceSave = (id: string, updates: Partial<TalentAccount>) => {
    setAccounts((prev) =>
      prev.map((t) => t.id === id ? { ...t, ...updates, updatedAt: generateDate(0) } : t)
    );
    setShowMaintenance(null);
    showToast('账户维护完成', 'success');
  };

  const stats = useMemo(() => {
    const total = accounts.length;
    const normal = accounts.filter((t) => t.accountStatus === 'normal').length;
    const frozen = accounts.filter((t) => t.accountStatus === 'frozen').length;
    const disabled = accounts.filter((t) => t.accountStatus === 'disabled').length;
    return { total, normal, frozen, disabled };
  }, [accounts]);

  return (
    <div className="account-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <AccountFormModal
          editing={editing}
          initial={editing ? {
            name: editing.name,
            phone: editing.phone,
            idNumber: editing.idNumber,
            email: editing.email,
            gender: editing.gender,
            birthDate: editing.birthDate,
            education: editing.education,
            school: editing.school,
            major: editing.major,
            degree: editing.degree,
            title: editing.title,
            position: editing.position,
            company: editing.company,
            talentType: editing.talentType,
            accountStatus: editing.accountStatus,
            remarks: editing.remarks,
          } : emptyForm}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      {showImport && <ImportModal onImport={handleImport} onClose={() => setShowImport(false)} />}

      {showPassword && <PasswordModal account={showPassword} onSave={handlePasswordSave} onClose={() => setShowPassword(null)} />}

      {showMaintenance && <MaintenanceModal account={showMaintenance} onSave={handleMaintenanceSave} onClose={() => setShowMaintenance(null)} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Wallet size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">人才权益账户</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 人才申审 / 人才权益账户</p>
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
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: '账户总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Wallet },
            { label: '正常', value: stats.normal, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: UserCheck },
            { label: '已冻结', value: stats.frozen, color: 'text-blue-600', bg: 'bg-blue-50', icon: Lock },
            { label: '已停用', value: stats.disabled, color: 'text-red-600', bg: 'bg-red-50', icon: ShieldOff },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`account-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`account-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter + Action Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="account-filter-input" placeholder="搜索姓名 / 身份证 / 手机号 / 单位" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <select className="account-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as AccountStatus | ''); resetPage(); }}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="account-form-select w-auto text-sm" value={filterType} onChange={(e) => { setFilterType(e.target.value as TalentType | ''); resetPage(); }}>
                {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="account-form-select w-auto text-sm" value={filterEducation} onChange={(e) => { setFilterEducation(e.target.value as Education | ''); resetPage(); }}>
                {EDUCATION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="account-action-btn" onClick={handleRefresh}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="account-action-btn" onClick={() => setShowImport(true)}>
              <Upload size={14} />
              导入
            </button>
            <button type="button" className="account-action-btn" onClick={handleExport}>
              <Download size={14} />
              导出
            </button>
            <button type="button" className="account-action-btn account-action-btn--primary" onClick={handleCreate}>
              <Plus size={14} />
              新增账户
            </button>
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="account-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>编号</th>
                  <th>姓名</th>
                  <th>性别</th>
                  <th>手机号</th>
                  <th>学历</th>
                  <th>人才类型</th>
                  <th>工作单位</th>
                  <th>账户状态</th>
                  <th>最近登录</th>
                  <th style={{ width: 200 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无符合条件的账户</p>
                      <p className="text-xs mt-1">试试调整筛选条件或新增账户</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((account) => (
                    <tr key={account.id}>
                      <td className="font-mono text-xs text-gray-500">{account.id}</td>
                      <td className="font-medium text-sm">{account.name}</td>
                      <td><GenderBadge gender={account.gender} /></td>
                      <td className="font-mono text-xs text-gray-500">{account.phone}</td>
                      <td className="text-sm">{EDUCATION_LABEL[account.education]}</td>
                      <td><TypeBadge type={account.talentType} /></td>
                      <td className="text-sm max-w-[140px] truncate" title={account.company}>{account.company}</td>
                      <td><AccountStatusBadge status={account.accountStatus} /></td>
                      <td className="text-xs text-gray-500 whitespace-nowrap">{account.lastLoginAt || '—'}</td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button type="button" className="account-action-btn" title="编辑" onClick={() => handleEdit(account)}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button" className="account-action-btn" title="密码设置" onClick={() => setShowPassword(account)}>
                            <Key size={13} />
                          </button>
                          <button type="button" className="account-action-btn" title="账户维护" onClick={() => setShowMaintenance(account)}>
                            <Users size={13} />
                          </button>
                          {account.accountStatus === 'frozen' ? (
                            <button type="button" className="account-action-btn account-action-btn--success" title="解冻" onClick={() => handleUnfreeze(account.id)}>
                              <Unlock size={13} />
                            </button>
                          ) : account.accountStatus === 'normal' ? (
                            <button type="button" className="account-action-btn" title="冻结" onClick={() => handleFreeze(account.id)}>
                              <Lock size={13} />
                            </button>
                          ) : null}
                          <button type="button" className="account-action-btn account-action-btn--danger" title="删除" onClick={() => handleDelete(account.id)}>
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
                <button type="button" className="account-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`account-pagination-btn ${safePage === pageNum ? 'account-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="account-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default TalentAccountShell;
