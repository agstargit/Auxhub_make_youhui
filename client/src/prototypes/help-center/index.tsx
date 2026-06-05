/**
 * @name 帮助中心
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Download, Search, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, CheckCircle2, AlertCircle, RefreshCw,
  Send, EyeOff, Pin, Clock, FileText, BookOpen,
  HelpCircle, Lightbulb, Shield, FileQuestion, Layers,
} from 'lucide-react';
import './style.css';

type DocStatus = 'draft' | 'published' | 'recalled';

interface HelpDoc {
  id: string;
  title: string;
  category: string;
  subCategory: string;
  summary: string;
  content: string;
  status: DocStatus;
  isPinned: boolean;
  author: string;
  publishTime: string;
  recallTime: string;
  viewCount: number;
  helpfulCount: number;
  keywords: string[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

const CATEGORY_OPTIONS = [
  '常见问题FAQ', '操作指南', '政策解读', '平台介绍', '账户与安全',
];

const SUBCATEGORY_OPTIONS: Record<string, string[]> = {
  '常见问题FAQ': ['账户问题', '补贴申领', '核销问题', '认证问题', '其他问题'],
  '操作指南': ['人才端操作', '商户端操作', '管理后台操作', 'APP 下载与使用'],
  '政策解读': ['人才引进政策', '补贴政策', '住房保障政策', '创新创业政策'],
  '平台介绍': ['平台概述', '功能模块', '使用须知'],
  '账户与安全': ['注册登录', '密码管理', '权限设置', '隐私保护'],
};

const STATUS_OPTIONS: { value: DocStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'published', label: '已发布' },
  { value: 'draft', label: '草稿' },
  { value: 'recalled', label: '已撤回' },
];

const STATUS_LABEL: Record<DocStatus, string> = {
  draft: '草稿',
  published: '已发布',
  recalled: '已撤回',
};

const INITIAL_DOCS: HelpDoc[] = [
  { id: 'H20260001', title: '如何申领人才补贴？', category: '常见问题FAQ', subCategory: '补贴申领', summary: '详细说明人才补贴的申领条件、所需材料和操作步骤', content: '## 申领条件\n\n1. 经认定的人才\n2. 符合补贴类型的相关要求\n3. 提供真实有效的证明材料\n\n## 操作步骤\n\n1. 登录系统\n2. 进入"我的权益"页面\n3. 点击"补贴申领"\n4. 填写相关信息并上传材料\n5. 提交审核', status: 'published', isPinned: true, author: '客服部', publishTime: '2026-05-20 09:00', recallTime: '', viewCount: 5680, helpfulCount: 423, keywords: ['补贴', '申领', '条件'], sortOrder: 1, createdAt: '2026-05-15', updatedAt: '2026-05-20' },
  { id: 'H20260002', title: '商户如何核销人才消费券？', category: '常见问题FAQ', subCategory: '核销问题', summary: '指导商户正确核销人才消费券的操作流程和注意事项', content: '## 核销流程\n\n1. 打开商户端 APP\n2. 选择"消费券核销"\n3. 扫描人才出示的二维码\n4. 确认核销金额\n5. 完成核销\n\n## 注意事项\n\n- 核销前请确认消费券在有效期内\n- 单笔消费限用一张消费券\n- 核销后不可撤销', status: 'published', isPinned: true, author: '运营部', publishTime: '2026-05-18 14:00', recallTime: '', viewCount: 4320, helpfulCount: 356, keywords: ['商户', '核销', '消费券'], sortOrder: 2, createdAt: '2026-05-14', updatedAt: '2026-05-18' },
  { id: 'H20260003', title: '人才认定操作指南', category: '操作指南', subCategory: '人才端操作', summary: '从注册到完成人才认定的全流程操作指引', content: '## 第一步：注册账号\n\n在 APP 或网页端完成注册...\n\n## 第二步：填写信息\n\n如实填写个人基本信息、教育背景、工作经历等...\n\n## 第三步：上传材料\n\n上传身份证明、学历学位证书、职称证书等扫描件...\n\n## 第四步：提交审核\n\n确认信息无误后提交，等待审核结果...', status: 'published', isPinned: false, author: '产品部', publishTime: '2026-05-25 10:00', recallTime: '', viewCount: 3210, helpfulCount: 289, keywords: ['认定', '操作', '指南'], sortOrder: 3, createdAt: '2026-05-20', updatedAt: '2026-05-25' },
  { id: 'H20260004', title: '人才补贴政策解读（2026年版）', category: '政策解读', subCategory: '补贴政策', summary: '全面解读2026年人才补贴政策的变化要点和适用条件', content: '## 政策要点\n\n2026年人才补贴政策在以下方面进行了优化调整：\n\n1. 补贴范围扩大：新增技能人才补贴类别\n2. 补贴标准提高：高层次人才补贴额度上浮20%\n3. 申领流程简化：减少证明材料，推行告知承诺制\n...', status: 'published', isPinned: false, author: '政策研究室', publishTime: '2026-05-10 08:30', recallTime: '', viewCount: 7890, helpfulCount: 612, keywords: ['补贴', '政策', '2026'], sortOrder: 4, createdAt: '2026-05-05', updatedAt: '2026-05-10' },
  { id: 'H20260005', title: '如何重置登录密码？', category: '常见问题FAQ', subCategory: '账户问题', summary: '忘记密码时的密码重置步骤和注意事项', content: '## 密码重置步骤\n\n1. 在登录页面点击"忘记密码"\n2. 输入注册手机号或邮箱\n3. 获取验证码\n4. 输入新密码（8-20位，含字母和数字）\n5. 确认新密码\n6. 重置成功，使用新密码登录', status: 'published', isPinned: false, author: '技术部', publishTime: '2026-05-22 11:00', recallTime: '', viewCount: 2340, helpfulCount: 189, keywords: ['密码', '重置', '登录'], sortOrder: 5, createdAt: '2026-05-18', updatedAt: '2026-05-22' },
  { id: 'H20260006', title: '管理后台使用手册', category: '操作指南', subCategory: '管理后台操作', summary: '管理员使用后台系统的完整操作手册', content: '## 系统登录\n\n使用管理员账号登录后台系统...\n\n## 主要功能\n\n### 人才管理\n- 人才信息维护\n- 人才认定审核\n- 人才统计报表\n\n### 商户管理\n- 商户入驻审核\n- 商户信息管理\n- 商户监督预警\n\n### 财务管理\n- 补贴发放管理\n- 核销对账\n- 结算报表', status: 'draft', isPinned: false, author: '产品部', publishTime: '', recallTime: '', viewCount: 0, helpfulCount: 0, keywords: ['后台', '管理', '手册'], sortOrder: 6, createdAt: '2026-06-01', updatedAt: '2026-06-01' },
  { id: 'H20260007', title: '人才公寓申请条件与流程', category: '政策解读', subCategory: '住房保障政策', summary: '详解人才公寓的申请条件、所需材料和分配流程', content: '## 申请条件\n\n1. 经认定的各类人才\n2. 在贾汪区工作并缴纳社保\n3. 本人及配偶在本地无住房\n\n## 申请流程\n\n1. 提交申请\n2. 资格审核\n3. 积分排序\n4. 公示分配\n5. 签约入住', status: 'published', isPinned: false, author: '住房保障科', publishTime: '2026-05-15 09:00', recallTime: '', viewCount: 4560, helpfulCount: 378, keywords: ['公寓', '申请', '住房'], sortOrder: 7, createdAt: '2026-05-10', updatedAt: '2026-05-15' },
  { id: 'H20260008', title: 'APP 下载与安装说明', category: '操作指南', subCategory: 'APP 下载与使用', summary: '人才端和商户端 APP 的下载安装方法', content: '## 下载方式\n\n### iOS 用户\n在 App Store 搜索"贾汪人才"下载\n\n### Android 用户\n在应用宝、华为应用市场等搜索下载\n或扫描官网二维码下载\n\n## 系统要求\n\niOS 12.0 及以上 / Android 6.0 及以上', status: 'published', isPinned: false, author: '技术部', publishTime: '2026-05-12 16:00', recallTime: '', viewCount: 6780, helpfulCount: 534, keywords: ['APP', '下载', '安装'], sortOrder: 8, createdAt: '2026-05-08', updatedAt: '2026-05-12' },
  { id: 'H20260009', title: '人才积分制度说明', category: '政策解读', subCategory: '人才引进政策', summary: '人才积分计算规则及积分应用场景介绍', content: '## 积分构成\n\n1. 基础分：学历、职称、工作年限\n2. 附加分：专利、论文、获奖\n3. 贡献分：项目成果、社会服务\n\n## 积分应用\n\n- 补贴额度确定\n- 公寓分配排序\n- 评优评先参考', status: 'draft', isPinned: false, author: '政策研究室', publishTime: '', recallTime: '', viewCount: 0, helpfulCount: 0, keywords: ['积分', '制度', '说明'], sortOrder: 9, createdAt: '2026-06-02', updatedAt: '2026-06-02' },
  { id: 'H20260010', title: '商户入驻审核标准', category: '常见问题FAQ', subCategory: '认证问题', summary: '商户入驻的资质要求和审核标准说明', content: '## 入驻条件\n\n1. 具有独立法人资格\n2. 营业执照经营范围符合要求\n3. 信用记录良好\n4. 具备提供服务的能力\n\n## 所需材料\n\n- 营业执照扫描件\n- 法人身份证扫描件\n- 经营场所证明\n- 行业许可证（如需）', status: 'published', isPinned: false, author: '商户管理部', publishTime: '2026-05-08 10:00', recallTime: '', viewCount: 1890, helpfulCount: 145, keywords: ['商户', '入驻', '审核'], sortOrder: 10, createdAt: '2026-05-03', updatedAt: '2026-05-08' },
  { id: 'H20260011', title: '消费券使用规则详解', category: '常见问题FAQ', subCategory: '核销问题', summary: '人才消费券的使用范围、有效期限制和注意事项', content: '## 使用规则\n\n1. 消费券仅限本人使用\n2. 单笔消费限用一张\n3. 不找零、不兑现\n4. 过期作废\n\n## 适用范围\n\n- 签约合作商户\n- 指定商品或服务\n\n## 有效期\n\n自领取之日起30天内有效', status: 'published', isPinned: false, author: '运营部', publishTime: '2026-05-05 14:00', recallTime: '', viewCount: 3450, helpfulCount: 267, keywords: ['消费券', '使用', '规则'], sortOrder: 11, createdAt: '2026-04-30', updatedAt: '2026-05-05' },
  { id: 'H20260012', title: '第三方登录与账号绑定', category: '操作指南', subCategory: 'APP 下载与使用', summary: '如何使用微信/支付宝快捷登录并绑定已有账号', content: '## 第三方登录\n\n支持使用微信、支付宝快捷登录\n\n## 账号绑定\n\n1. 进入"我的-账号管理"\n2. 选择"绑定第三方账号"\n3. 授权确认\n4. 绑定成功', status: 'recalled', isPinned: false, author: '技术部', publishTime: '2026-04-20 09:00', recallTime: '2026-04-25 11:00', viewCount: 1560, helpfulCount: 98, keywords: ['登录', '绑定', '第三方'], sortOrder: 12, createdAt: '2026-04-15', updatedAt: '2026-04-25' },
];

function StatusBadge({ status }: { status: DocStatus }) {
  return (
    <span className={`help-status-badge help-status-badge--${status}`}>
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
    <div className={`help-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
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

function nextId(docs: HelpDoc[]): string {
  const maxNum = docs.reduce((max, d) => {
    const num = parseInt(d.id.replace('H2026', ''), 10);
    return num > max ? num : max;
  }, 0);
  return `H2026${String(maxNum + 1).padStart(4, '0')}`;
}

function DocFormModal({
  editing,
  onSave,
  onClose,
}: {
  editing: HelpDoc | null;
  onSave: (data: Partial<HelpDoc>) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(editing?.title ?? '');
  const [category, setCategory] = useState(editing?.category ?? CATEGORY_OPTIONS[0]);
  const [subCategory, setSubCategory] = useState(editing?.subCategory ?? '');
  const [summary, setSummary] = useState(editing?.summary ?? '');
  const [content, setContent] = useState(editing?.content ?? '');
  const [isPinned, setIsPinned] = useState(editing?.isPinned ?? false);
  const [keywordsText, setKeywordsText] = useState(editing?.keywords?.join(', ') ?? '');
  const [sortOrder, setSortOrder] = useState(editing?.sortOrder ?? 1);

  const subCategories = SUBCATEGORY_OPTIONS[category] || [];

  React.useEffect(() => {
    if (!subCategory || !subCategories.includes(subCategory)) {
      setSubCategory(subCategories[0] || '');
    }
  }, [category]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const keywords = keywordsText.split(',').map((k) => k.trim()).filter(Boolean);
    onSave({
      title: title.trim(),
      category,
      subCategory,
      summary: summary.trim(),
      content: content.trim(),
      isPinned,
      keywords,
      sortOrder,
    });
  };

  return (
    <div className="help-modal-overlay" onClick={onClose}>
      <div className="help-modal-content bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑文档' : '新建文档'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">文档标题</label>
              <input className="help-form-input" placeholder="请输入文档标题" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">排序权重</label>
              <input className="help-form-input" type="number" min={1} value={sortOrder} onChange={(e) => setSortOrder(parseInt(e.target.value) || 1)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">所属分类</label>
              <select className="help-form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">子分类</label>
              <select className="help-form-select" value={subCategory} onChange={(e) => setSubCategory(e.target.value)}>
                {subCategories.map((sc) => <option key={sc} value={sc}>{sc}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">摘要</label>
              <textarea className="help-form-input" rows={2} placeholder="请输入文档摘要" value={summary} onChange={(e) => setSummary(e.target.value)} />
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">正文内容（Markdown）</label>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-200">
                  {['B', 'I', 'U', '|', 'H1', 'H2', 'H3', '|', 'UL', 'OL', '|', '代码', '表格', '链接'].map((btn) => (
                    <button key={btn} type="button" className="help-editor-btn" onClick={(e) => e.preventDefault()}>{btn}</button>
                  ))}
                </div>
                <textarea
                  className="help-form-input border-0 rounded-none min-h-[240px] resize-y font-mono text-sm"
                  placeholder="请输入正文内容，支持 Markdown 格式..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">关键词（逗号分隔）</label>
              <input className="help-form-input" placeholder="如：补贴, 申领, 条件" value={keywordsText} onChange={(e) => setKeywordsText(e.target.value)} />
            </div>
            <div className="flex items-center gap-3 pt-6">
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600" />
              </label>
              <span className="text-sm text-gray-600">置顶展示</span>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="help-action-btn" onClick={onClose}>取消</button>
            <button type="submit" className="help-action-btn help-action-btn--primary" disabled={!title.trim() || !content.trim()}>
              {editing ? '保存修改' : '创建文档'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function HelpCenterShell() {
  const [docs, setDocs] = useState<HelpDoc[]>(INITIAL_DOCS);
  const [filterStatus, setFilterStatus] = useState<DocStatus | ''>('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterSubCategory, setFilterSubCategory] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<HelpDoc | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const activeSubCategories = filterCategory ? SUBCATEGORY_OPTIONS[filterCategory] || [] : [];

  const filtered = useMemo(() => {
    return docs.filter((d) => {
      if (filterStatus && d.status !== filterStatus) return false;
      if (filterCategory && d.category !== filterCategory) return false;
      if (filterSubCategory && d.subCategory !== filterSubCategory) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!d.title.toLowerCase().includes(q) && !d.summary.toLowerCase().includes(q) && !d.content.toLowerCase().includes(q) && !d.keywords.some((k) => k.toLowerCase().includes(q))) return false;
      }
      return true;
    });
  }, [docs, filterStatus, filterCategory, filterSubCategory, searchText]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return a.sortOrder - b.sortOrder;
    });
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => sorted.slice((safePage - 1) * pageSize, safePage * pageSize), [sorted, safePage]);

  const resetPage = () => setPage(1);

  const handleSave = (data: Partial<HelpDoc>) => {
    if (editing) {
      setDocs((prev) =>
        prev.map((d) => d.id === editing.id ? { ...d, ...data, updatedAt: generateDate(0) } : d)
      );
      showToast('文档已更新', 'success');
    } else {
      const newDoc: HelpDoc = {
        id: nextId(docs),
        title: data.title ?? '',
        category: data.category ?? CATEGORY_OPTIONS[0],
        subCategory: data.subCategory ?? '',
        summary: data.summary ?? '',
        content: data.content ?? '',
        status: 'draft',
        isPinned: data.isPinned ?? false,
        author: '当前管理员',
        publishTime: '',
        recallTime: '',
        viewCount: 0,
        helpfulCount: 0,
        keywords: data.keywords ?? [],
        sortOrder: data.sortOrder ?? 1,
        createdAt: generateDate(0),
        updatedAt: generateDate(0),
      };
      setDocs((prev) => [newDoc, ...prev]);
      showToast('文档已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
    resetPage();
  };

  const handlePublish = (id: string) => {
    const now = new Date();
    const timeStr = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    setDocs((prev) =>
      prev.map((d) => d.id === id ? { ...d, status: 'published', publishTime: timeStr, updatedAt: generateDate(0) } : d)
    );
    showToast('文档已发布', 'success');
  };

  const handleRecall = (id: string) => {
    const now = new Date();
    const timeStr = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    setDocs((prev) =>
      prev.map((d) => d.id === id ? { ...d, status: 'recalled', recallTime: timeStr, updatedAt: generateDate(0) } : d)
    );
    showToast('文档已撤回', 'success');
  };

  const handleTogglePin = (id: string) => {
    setDocs((prev) =>
      prev.map((d) => d.id === id ? { ...d, isPinned: !d.isPinned, updatedAt: generateDate(0) } : d)
    );
  };

  const handleDelete = (id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
    showToast('文档已删除', 'success');
  };

  const handleCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = (doc: HelpDoc) => {
    if (doc.status === 'published') {
      showToast('已发布的文档无法编辑，请先撤回', 'error');
      return;
    }
    setEditing(doc);
    setShowForm(true);
  };

  const stats = useMemo(() => {
    const total = docs.length;
    const published = docs.filter((d) => d.status === 'published').length;
    const draft = docs.filter((d) => d.status === 'draft').length;
    const totalViews = docs.reduce((s, d) => s + d.viewCount, 0);
    const totalHelpful = docs.reduce((s, d) => s + d.helpfulCount, 0);
    const pinned = docs.filter((d) => d.isPinned).length;
    return { total, published, draft, totalViews, totalHelpful, pinned };
  }, [docs]);

  return (
    <div className="help-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <DocFormModal
          editing={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <BookOpen size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">帮助中心</h1>
              <p className="text-xs text-gray-400">移动端管理 / 帮助中心</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: '文档总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: BookOpen },
            { label: '已发布', value: stats.published, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Send },
            { label: '草稿', value: stats.draft, color: 'text-gray-500', bg: 'bg-gray-100', icon: FileText },
            { label: '总阅读量', value: stats.totalViews.toLocaleString(), color: 'text-blue-600', bg: 'bg-blue-50', icon: FileQuestion },
            { label: '有帮助', value: stats.totalHelpful.toLocaleString(), color: 'text-purple-600', bg: 'bg-purple-50', icon: Lightbulb },
            { label: '置顶中', value: stats.pinned, color: 'text-amber-600', bg: 'bg-amber-50', icon: Pin },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`help-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`help-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="help-filter-input" placeholder="搜索标题 / 摘要 / 关键词..." value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <select className="help-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as DocStatus | ''); resetPage(); }}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="help-form-select w-auto text-sm" value={filterCategory} onChange={(e) => { setFilterCategory(e.target.value); setFilterSubCategory(''); resetPage(); }}>
                <option value="">全部分类</option>
                {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select className="help-form-select w-auto text-sm" value={filterSubCategory} onChange={(e) => { setFilterSubCategory(e.target.value); resetPage(); }} disabled={!filterCategory}>
                <option value="">全部子分类</option>
                {activeSubCategories.map((sc) => <option key={sc} value={sc}>{sc}</option>)}
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="help-action-btn" onClick={() => { showToast('数据已刷新', 'success'); }}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="help-action-btn help-action-btn--primary" onClick={handleCreate}>
              <Plus size={14} />
              新建文档
            </button>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="help-table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 30 }}></th>
                  <th>标题</th>
                  <th>分类</th>
                  <th>子分类</th>
                  <th>状态</th>
                  <th>作者</th>
                  <th>发布时间</th>
                  <th>阅读</th>
                  <th>有帮助</th>
                  <th>排序</th>
                  <th style={{ width: 160 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无符合条件的文档</p>
                      <p className="text-xs mt-1">试试调整筛选条件或新建文档</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((doc) => (
                    <tr key={doc.id} className={`${doc.isPinned ? 'help-row-pinned' : ''}`}>
                      <td>
                        {doc.isPinned ? <Pin size={14} className="text-amber-500" /> : null}
                      </td>
                      <td className="font-medium text-sm max-w-[200px]">
                        <span className="truncate block" title={doc.title}>{doc.title}</span>
                      </td>
                      <td>
                        <span className="help-category-badge">{doc.category}</span>
                      </td>
                      <td className="text-sm text-gray-500">{doc.subCategory}</td>
                      <td><StatusBadge status={doc.status} /></td>
                      <td className="text-sm text-gray-500">{doc.author}</td>
                      <td className="text-xs text-gray-400 font-mono">{doc.publishTime || '-'}</td>
                      <td className="text-sm text-gray-500">{doc.viewCount.toLocaleString() || '-'}</td>
                      <td className="text-sm text-gray-500">{doc.helpfulCount || '-'}</td>
                      <td className="text-sm text-gray-500">{doc.sortOrder}</td>
                      <td>
                        <div className="flex items-center gap-1">
                          {doc.status === 'draft' ? (
                            <button type="button" className="help-action-btn" title="编辑" onClick={() => handleEdit(doc)}>
                              <Edit2 size={13} />
                            </button>
                          ) : null}
                          {doc.status === 'draft' ? (
                            <button type="button" className="help-action-btn help-action-btn--primary" title="发布" onClick={() => handlePublish(doc.id)}>
                              <Send size={13} />
                            </button>
                          ) : null}
                          {doc.status === 'published' ? (
                            <button type="button" className="help-action-btn" title="撤回" onClick={() => handleRecall(doc.id)}>
                              <EyeOff size={13} />
                            </button>
                          ) : null}
                          <button type="button" className="help-action-btn" title={doc.isPinned ? '取消置顶' : '置顶'} onClick={() => handleTogglePin(doc.id)}>
                            <Pin size={13} />
                          </button>
                          <button type="button" className="help-action-btn help-action-btn--danger" title="删除" onClick={() => handleDelete(doc.id)}>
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

          {sorted.length > 0 && (
            <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/50">
              <p className="text-sm text-gray-400">共 {sorted.length} 条，第 {safePage}/{totalPages} 页</p>
              <div className="flex items-center gap-1.5">
                <button type="button" className="help-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`help-pagination-btn ${safePage === pageNum ? 'help-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="help-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default HelpCenterShell;
