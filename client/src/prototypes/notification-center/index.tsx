/**
 * @name 通知中心
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Download, Search, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, CheckCircle2, AlertCircle, RefreshCw,
  Bell, BellOff, Pin, Send, Clock, Eye, EyeOff,
  Megaphone, FileText, Tag, Filter, Calendar,
} from 'lucide-react';
import './style.css';

type NoticeStatus = 'draft' | 'published' | 'scheduled' | 'recalled';
type NoticePriority = 'normal' | 'important' | 'urgent';

interface Notice {
  id: string;
  title: string;
  category: string;
  content: string;
  status: NoticeStatus;
  priority: NoticePriority;
  isPinned: boolean;
  author: string;
  publishTime: string;
  scheduledTime: string;
  recallTime: string;
  readCount: number;
  createdAt: string;
  updatedAt: string;
}

const CATEGORY_OPTIONS = [
  '平台公告', '政策通知', '系统更新', '活动通知', '安全提醒',
];

const STATUS_OPTIONS: { value: NoticeStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'published', label: '已发布' },
  { value: 'draft', label: '草稿' },
  { value: 'scheduled', label: '定时发布' },
  { value: 'recalled', label: '已撤回' },
];

const STATUS_LABEL: Record<NoticeStatus, string> = {
  draft: '草稿',
  published: '已发布',
  scheduled: '定时发布',
  recalled: '已撤回',
};

const PRIORITY_LABEL: Record<NoticePriority, string> = {
  normal: '普通',
  important: '重要',
  urgent: '紧急',
};

const INITIAL_NOTICES: Notice[] = [
  { id: 'N20260001', title: '关于2026年度人才补贴申报工作的通知', category: '政策通知', content: '各有关单位：根据年度工作安排，现启动2026年度人才补贴申报工作...', status: 'published', priority: 'urgent', isPinned: true, author: '系统管理员', publishTime: '2026-06-01 09:00', scheduledTime: '', recallTime: '', readCount: 1256, createdAt: '2026-05-28', updatedAt: '2026-06-01' },
  { id: 'N20260002', title: '平台服务协议更新公告（2026年第2版）', category: '平台公告', content: '为了给您提供更优质的服务，我们对平台服务协议进行了修订...', status: 'published', priority: 'important', isPinned: true, author: '法务部', publishTime: '2026-05-25 10:30', scheduledTime: '', recallTime: '', readCount: 892, createdAt: '2026-05-20', updatedAt: '2026-05-25' },
  { id: 'N20260003', title: '关于系统维护升级的临时通知', category: '系统更新', content: '为提升系统稳定性，将于2026年6月10日凌晨2:00-6:00进行系统维护...', status: 'scheduled', priority: 'important', isPinned: false, author: '技术部', publishTime: '', scheduledTime: '2026-06-09 20:00', recallTime: '', readCount: 0, createdAt: '2026-06-03', updatedAt: '2026-06-03' },
  { id: 'N20260004', title: '端午节放假及值班安排', category: '平台公告', content: '根据国家法定节假日安排，现将2026年端午节放假事宜通知如下...', status: 'published', priority: 'normal', isPinned: false, author: '行政部', publishTime: '2026-06-02 14:00', scheduledTime: '', recallTime: '', readCount: 634, createdAt: '2026-06-01', updatedAt: '2026-06-02' },
  { id: 'N20260005', title: '关于开展2026年人才服务满意度调查的通知', category: '活动通知', content: '为进一步提升人才服务水平，现面向全区人才开展满意度调查...', status: 'draft', priority: 'normal', isPinned: false, author: '人才服务科', publishTime: '', scheduledTime: '', recallTime: '', readCount: 0, createdAt: '2026-06-03', updatedAt: '2026-06-03' },
  { id: 'N20260006', title: '关于防范电信诈骗的安全提醒', category: '安全提醒', content: '近期有不法分子冒充平台工作人员进行电信诈骗，请广大用户提高警惕...', status: 'published', priority: 'urgent', isPinned: false, author: '安全部', publishTime: '2026-05-28 11:00', scheduledTime: '', recallTime: '', readCount: 2108, createdAt: '2026-05-27', updatedAt: '2026-05-28' },
  { id: 'N20260007', title: '第三批人才公寓分配方案公示', category: '政策通知', content: '根据《贾汪区人才公寓管理办法》，现将第三批人才公寓分配方案予以公示...', status: 'published', priority: 'important', isPinned: false, author: '住房保障科', publishTime: '2026-05-20 09:30', scheduledTime: '', recallTime: '', readCount: 1567, createdAt: '2026-05-15', updatedAt: '2026-05-20' },
  { id: 'N20260008', title: '月度数据统计报告功能上线通知', category: '系统更新', content: '为了便于各单位掌握人才工作数据，平台新增月度数据统计报告功能...', status: 'published', priority: 'normal', isPinned: false, author: '产品部', publishTime: '2026-05-18 16:00', scheduledTime: '', recallTime: '', readCount: 445, createdAt: '2026-05-16', updatedAt: '2026-05-18' },
  { id: 'N20260009', title: '2026年上半年人才工作总结会议通知', category: '活动通知', content: '定于2026年7月15日召开上半年人才工作总结会议，请各单位做好准备...', status: 'draft', priority: 'normal', isPinned: false, author: '办公室', publishTime: '', scheduledTime: '', recallTime: '', readCount: 0, createdAt: '2026-06-02', updatedAt: '2026-06-02' },
  { id: 'N20260010', title: '关于调整人才认定流程的通知', category: '政策通知', content: '为进一步简化办事流程，自2026年7月1日起，人才认定流程调整如下...', status: 'recalled', priority: 'important', isPinned: false, author: '人才服务科', publishTime: '2026-05-10 08:00', scheduledTime: '', recallTime: '2026-05-12 15:00', readCount: 789, createdAt: '2026-05-08', updatedAt: '2026-05-12' },
  { id: 'N20260011', title: '关于举办2026年夏季人才招聘会的通知', category: '活动通知', content: '为促进人才就业，定于2026年6月20日在区人才市场举办夏季人才招聘会...', status: 'published', priority: 'important', isPinned: false, author: '人才市场', publishTime: '2026-06-01 08:00', scheduledTime: '', recallTime: '', readCount: 923, createdAt: '2026-05-28', updatedAt: '2026-06-01' },
  { id: 'N20260012', title: '关于开展安全生产月活动的通知', category: '安全提醒', content: '按照上级部门统一部署，2026年6月开展"安全生产月"系列活动...', status: 'draft', priority: 'normal', isPinned: false, author: '安全部', publishTime: '', scheduledTime: '', recallTime: '', readCount: 0, createdAt: '2026-06-03', updatedAt: '2026-06-03' },
];

function StatusBadge({ status }: { status: NoticeStatus }) {
  return (
    <span className={`notice-status-badge notice-status-badge--${status}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: NoticePriority }) {
  return (
    <span className={`notice-priority-badge notice-priority-badge--${priority}`}>
      {PRIORITY_LABEL[priority]}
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
    <div className={`notice-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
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

function nextId(notices: Notice[]): string {
  const maxNum = notices.reduce((max, n) => {
    const num = parseInt(n.id.replace('N2026', ''), 10);
    return num > max ? num : max;
  }, 0);
  return `N2026${String(maxNum + 1).padStart(4, '0')}`;
}

function NoticeFormModal({
  editing,
  onSave,
  onClose,
}: {
  editing: Notice | null;
  onSave: (data: Partial<Notice>) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(editing?.title ?? '');
  const [category, setCategory] = useState(editing?.category ?? CATEGORY_OPTIONS[0]);
  const [priority, setPriority] = useState<NoticePriority>(editing?.priority ?? 'normal');
  const [content, setContent] = useState(editing?.content ?? '');
  const [isPinned, setIsPinned] = useState(editing?.isPinned ?? false);
  const [scheduledPublish, setScheduledPublish] = useState(editing?.status === 'scheduled');
  const [scheduledTime, setScheduledTime] = useState(editing?.scheduledTime ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onSave({
      title: title.trim(),
      category,
      priority,
      content: content.trim(),
      isPinned,
      scheduledTime: scheduledPublish ? scheduledTime : '',
    });
  };

  return (
    <div className="notice-modal-overlay" onClick={onClose}>
      <div className="notice-modal-content bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑通知' : '新建通知'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">通知标题</label>
              <input className="notice-form-input" placeholder="请输入通知标题" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">分类</label>
              <select className="notice-form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">通知内容（富文本）</label>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-200">
                  {['B', 'I', 'U', '|', 'H1', 'H2', '|', 'UL', 'OL', '|', 'Link', 'Image'].map((btn) => (
                    <button key={btn} type="button" className="notice-editor-btn" onClick={(e) => e.preventDefault()}>{btn}</button>
                  ))}
                </div>
                <textarea
                  className="notice-form-input border-0 rounded-none min-h-[200px] resize-y font-mono text-sm"
                  placeholder="请输入通知内容，支持 Markdown 格式..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">紧急程度</label>
              <select className="notice-form-select" value={priority} onChange={(e) => setPriority(e.target.value as NoticePriority)}>
                <option value="normal">普通</option>
                <option value="important">重要</option>
                <option value="urgent">紧急</option>
              </select>
            </div>
            <div className="flex items-center gap-3 pt-6">
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600" />
              </label>
              <span className="text-sm text-gray-600">置顶展示</span>
            </div>
            <div className="flex items-center gap-3 pt-6">
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={scheduledPublish} onChange={(e) => setScheduledPublish(e.target.checked)} />
                <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600" />
              </label>
              <span className="text-sm text-gray-600">定时发布</span>
            </div>
            {scheduledPublish && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">计划发布时间</label>
                <input className="notice-form-input" type="datetime-local" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} />
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="notice-action-btn" onClick={onClose}>取消</button>
            <button type="submit" className="notice-action-btn notice-action-btn--primary" disabled={!title.trim() || !content.trim()}>
              {editing ? '保存修改' : '创建通知'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NotificationCenterShell() {
  const [notices, setNotices] = useState<Notice[]>(INITIAL_NOTICES);
  const [filterStatus, setFilterStatus] = useState<NoticeStatus | ''>('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterPriority, setFilterPriority] = useState<NoticePriority | ''>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Notice | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return notices.filter((n) => {
      if (filterStatus && n.status !== filterStatus) return false;
      if (filterCategory && n.category !== filterCategory) return false;
      if (filterPriority && n.priority !== filterPriority) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!n.title.toLowerCase().includes(q) && !n.content.toLowerCase().includes(q) && !n.category.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [notices, filterStatus, filterCategory, filterPriority, searchText]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return 0;
    });
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => sorted.slice((safePage - 1) * pageSize, safePage * pageSize), [sorted, safePage]);

  const resetPage = () => setPage(1);

  const handleSave = (data: Partial<Notice>) => {
    if (editing) {
      setNotices((prev) =>
        prev.map((n) => n.id === editing.id ? {
          ...n,
          ...data,
          status: data.scheduledTime ? 'scheduled' : 'draft',
          updatedAt: generateDate(0),
        } : n)
      );
      showToast('通知已更新', 'success');
    } else {
      const newNotice: Notice = {
        id: nextId(notices),
        title: data.title ?? '',
        category: data.category ?? CATEGORY_OPTIONS[0],
        content: data.content ?? '',
        status: data.scheduledTime ? 'scheduled' : 'draft',
        priority: data.priority ?? 'normal',
        isPinned: data.isPinned ?? false,
        author: '当前管理员',
        publishTime: '',
        scheduledTime: data.scheduledTime ?? '',
        recallTime: '',
        readCount: 0,
        createdAt: generateDate(0),
        updatedAt: generateDate(0),
      };
      setNotices((prev) => [newNotice, ...prev]);
      showToast('通知已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
    resetPage();
  };

  const handlePublish = (id: string) => {
    const now = new Date();
    const timeStr = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    setNotices((prev) =>
      prev.map((n) => n.id === id ? { ...n, status: 'published', publishTime: timeStr, updatedAt: generateDate(0) } : n)
    );
    showToast('通知已发布', 'success');
  };

  const handleRecall = (id: string) => {
    const now = new Date();
    const timeStr = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    setNotices((prev) =>
      prev.map((n) => n.id === id ? { ...n, status: 'recalled', recallTime: timeStr, updatedAt: generateDate(0) } : n)
    );
    showToast('通知已撤回', 'success');
  };

  const handleTogglePin = (id: string) => {
    setNotices((prev) =>
      prev.map((n) => n.id === id ? { ...n, isPinned: !n.isPinned, updatedAt: generateDate(0) } : n)
    );
  };

  const handleDelete = (id: string) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
    setSelectedIds((prev) => { const next = new Set(prev); next.delete(id); return next; });
    showToast('通知已删除', 'success');
  };

  const handleBatchDelete = () => {
    setNotices((prev) => prev.filter((n) => !selectedIds.has(n.id)));
    showToast(`已删除 ${selectedIds.size} 条通知`, 'success');
    setSelectedIds(new Set());
    resetPage();
  };

  const handleCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = (notice: Notice) => {
    if (notice.status === 'published') {
      showToast('已发布的通知无法编辑，请先撤回', 'error');
      return;
    }
    setEditing(notice);
    setShowForm(true);
  };

  const selectAll = useCallback((checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(paged.map((n) => n.id)));
    } else {
      setSelectedIds(new Set());
    }
  }, [paged]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const stats = useMemo(() => {
    const total = notices.length;
    const published = notices.filter((n) => n.status === 'published').length;
    const draft = notices.filter((n) => n.status === 'draft').length;
    const scheduled = notices.filter((n) => n.status === 'scheduled').length;
    const recalled = notices.filter((n) => n.status === 'recalled').length;
    const pinned = notices.filter((n) => n.isPinned).length;
    return { total, published, draft, scheduled, recalled, pinned };
  }, [notices]);

  return (
    <div className="notice-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <NoticeFormModal
          editing={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Bell size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">通知中心</h1>
              <p className="text-xs text-gray-400">移动端管理 / 通知中心</p>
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
            { label: '通知总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Bell },
            { label: '已发布', value: stats.published, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Send },
            { label: '草稿', value: stats.draft, color: 'text-gray-500', bg: 'bg-gray-100', icon: FileText },
            { label: '定时发布', value: stats.scheduled, color: 'text-blue-600', bg: 'bg-blue-50', icon: Clock },
            { label: '已撤回', value: stats.recalled, color: 'text-red-500', bg: 'bg-red-50', icon: BellOff },
            { label: '置顶中', value: stats.pinned, color: 'text-amber-600', bg: 'bg-amber-50', icon: Pin },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`notice-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`notice-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="notice-filter-input" placeholder="搜索标题 / 内容 / 分类..." value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <select className="notice-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as NoticeStatus | ''); resetPage(); }}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="notice-form-select w-auto text-sm" value={filterCategory} onChange={(e) => { setFilterCategory(e.target.value); resetPage(); }}>
                <option value="">全部分类</option>
                {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select className="notice-form-select w-auto text-sm" value={filterPriority} onChange={(e) => { setFilterPriority(e.target.value as NoticePriority | ''); resetPage(); }}>
                <option value="">全部紧急程度</option>
                <option value="urgent">紧急</option>
                <option value="important">重要</option>
                <option value="normal">普通</option>
              </select>
            </div>
            <div className="flex-1" />
            {selectedIds.size > 0 && (
              <button type="button" className="notice-action-btn notice-action-btn--danger" onClick={handleBatchDelete}>
                <Trash2 size={14} />
                删除所选 ({selectedIds.size})
              </button>
            )}
            <button type="button" className="notice-action-btn" onClick={() => { showToast('数据已刷新', 'success'); }}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="notice-action-btn notice-action-btn--primary" onClick={handleCreate}>
              <Plus size={14} />
              新建通知
            </button>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="notice-table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 40 }}>
                    <input type="checkbox" className="notice-checkbox" checked={paged.length > 0 && selectedIds.size === paged.length} onChange={(e) => selectAll(e.target.checked)} />
                  </th>
                  <th style={{ width: 30 }}></th>
                  <th>标题</th>
                  <th>分类</th>
                  <th>紧急程度</th>
                  <th>状态</th>
                  <th>作者</th>
                  <th>发布时间 / 计划时间</th>
                  <th>阅读</th>
                  <th style={{ width: 160 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无符合条件的通知</p>
                      <p className="text-xs mt-1">试试调整筛选条件或新建通知</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((notice) => (
                    <tr key={notice.id} className={`${notice.isPinned ? 'notice-row-pinned' : ''}`}>
                      <td>
                        <input type="checkbox" className="notice-checkbox" checked={selectedIds.has(notice.id)} onChange={() => toggleSelect(notice.id)} />
                      </td>
                      <td>
                        {notice.isPinned ? <Pin size={14} className="text-amber-500" /> : null}
                      </td>
                      <td className="font-medium text-sm max-w-[240px]">
                        <span className="truncate block" title={notice.title}>{notice.title}</span>
                      </td>
                      <td>
                        <span className="notice-category-badge">{notice.category}</span>
                      </td>
                      <td><PriorityBadge priority={notice.priority} /></td>
                      <td><StatusBadge status={notice.status} /></td>
                      <td className="text-sm text-gray-500">{notice.author}</td>
                      <td className="text-xs text-gray-400 font-mono">
                        {notice.status === 'scheduled' ? `定时: ${notice.scheduledTime}` : notice.publishTime || '-'}
                      </td>
                      <td className="text-sm text-gray-500">{notice.readCount || '-'}</td>
                      <td>
                        <div className="flex items-center gap-1">
                          {notice.status === 'draft' || notice.status === 'scheduled' ? (
                            <button type="button" className="notice-action-btn" title="编辑" onClick={() => handleEdit(notice)}>
                              <Edit2 size={13} />
                            </button>
                          ) : null}
                          {notice.status === 'draft' ? (
                            <button type="button" className="notice-action-btn notice-action-btn--primary" title="发布" onClick={() => handlePublish(notice.id)}>
                              <Send size={13} />
                            </button>
                          ) : null}
                          {notice.status === 'published' ? (
                            <button type="button" className="notice-action-btn" title="撤回" onClick={() => handleRecall(notice.id)}>
                              <EyeOff size={13} />
                            </button>
                          ) : null}
                          <button type="button" className="notice-action-btn" title={notice.isPinned ? '取消置顶' : '置顶'} onClick={() => handleTogglePin(notice.id)}>
                            <Pin size={13} />
                          </button>
                          <button type="button" className="notice-action-btn notice-action-btn--danger" title="删除" onClick={() => handleDelete(notice.id)}>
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
                <button type="button" className="notice-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`notice-pagination-btn ${safePage === pageNum ? 'notice-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="notice-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default NotificationCenterShell;
