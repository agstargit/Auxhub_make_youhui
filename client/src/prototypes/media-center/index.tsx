/**
 * @name 媒体中心
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Download, Search, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, CheckCircle2, AlertCircle, RefreshCw,
  Send, EyeOff, Pin, Clock, Image, Video, Newspaper,
  Megaphone, FileText, Calendar, Globe, Star,
} from 'lucide-react';
import './style.css';

type ArticleStatus = 'draft' | 'published' | 'scheduled' | 'recalled';
type ArticleType = 'news' | 'notice' | 'activity' | 'ad';

interface Article {
  id: string;
  title: string;
  type: ArticleType;
  category: string;
  summary: string;
  content: string;
  coverImage: string;
  status: ArticleStatus;
  isPinned: boolean;
  author: string;
  publishTime: string;
  scheduledTime: string;
  recallTime: string;
  viewCount: number;
  likeCount: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

const TYPE_OPTIONS: { value: ArticleType | ''; label: string; icon: typeof Newspaper }[] = [
  { value: '', label: '全部类型', icon: Newspaper },
  { value: 'news', label: '新闻动态', icon: Newspaper },
  { value: 'notice', label: '公示公告', icon: Megaphone },
  { value: 'activity', label: '活动宣传', icon: Calendar },
  { value: 'ad', label: '广告推广', icon: Star },
];

const TYPE_LABEL: Record<ArticleType, string> = {
  news: '新闻动态',
  notice: '公示公告',
  activity: '活动宣传',
  ad: '广告推广',
};

const CATEGORY_OPTIONS = [
  '时政要闻', '行业资讯', '园区动态', '政策解读',
  '人才故事', '活动预告', '招商信息', '品牌推广',
];

const STATUS_OPTIONS: { value: ArticleStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'published', label: '已发布' },
  { value: 'draft', label: '草稿' },
  { value: 'scheduled', label: '定时发布' },
  { value: 'recalled', label: '已撤回' },
];

const STATUS_LABEL: Record<ArticleStatus, string> = {
  draft: '草稿',
  published: '已发布',
  scheduled: '定时发布',
  recalled: '已撤回',
};

const INITIAL_ARTICLES: Article[] = [
  { id: 'M20260001', title: '贾汪区成功举办2026年高层次人才创新创业大赛', type: 'news', category: '时政要闻', summary: '本次大赛吸引了来自海内外的86个高层次人才项目团队参赛，涵盖人工智能、生物医药、新材料等多个前沿领域...', content: '详细内容...', coverImage: '', status: 'published', isPinned: true, author: '宣传部', publishTime: '2026-06-02 10:00', scheduledTime: '', recallTime: '', viewCount: 3240, likeCount: 128, tags: ['人才大赛', '创新创业'], createdAt: '2026-05-28', updatedAt: '2026-06-02' },
  { id: 'M20260002', title: '关于开展2026年第二批人才公寓申请工作的通知', type: 'notice', category: '政策解读', summary: '根据《贾汪区人才安居工程实施办法》，现启动第二批人才公寓申请工作，面向符合条件的各类人才开放申请...', content: '详细内容...', coverImage: '', status: 'published', isPinned: true, author: '住房保障科', publishTime: '2026-06-01 09:00', scheduledTime: '', recallTime: '', viewCount: 2180, likeCount: 56, tags: ['人才公寓', '住房保障'], createdAt: '2026-05-25', updatedAt: '2026-06-01' },
  { id: 'M20260003', title: '智汇贾汪·才聚泉城——2026年人才招聘会即将举行', type: 'activity', category: '活动预告', summary: '为促进人才精准对接，贾汪区人才办联合区内50家重点企业举办夏季人才招聘会，提供岗位200余个...', content: '详细内容...', coverImage: '', status: 'published', isPinned: false, author: '人才市场', publishTime: '2026-05-30 14:00', scheduledTime: '', recallTime: '', viewCount: 1560, likeCount: 89, tags: ['招聘会', '人才对接'], createdAt: '2026-05-20', updatedAt: '2026-05-30' },
  { id: 'M20260004', title: '贾汪区人才工作宣传片正式发布', type: 'ad', category: '品牌推广', summary: '全方位展示贾汪区人才发展环境、产业优势和生活配套，诚邀天下英才汇聚贾汪、共创未来...', content: '详细内容...', coverImage: '', status: 'published', isPinned: false, author: '宣传部', publishTime: '2026-05-28 11:30', scheduledTime: '', recallTime: '', viewCount: 4890, likeCount: 234, tags: ['宣传片', '城市形象'], createdAt: '2026-05-15', updatedAt: '2026-05-28' },
  { id: 'M20260005', title: '2026年第二季度人才工作推进会议顺利召开', type: 'news', category: '园区动态', summary: '会议总结了第一季度人才工作成效，部署第二季度重点任务，各参会单位就人才引进、培养、服务等方面进行经验交流...', content: '详细内容...', coverImage: '', status: 'scheduled', isPinned: false, author: '办公室', publishTime: '', scheduledTime: '2026-06-10 08:00', recallTime: '', viewCount: 0, likeCount: 0, tags: ['工作会议', '季度总结'], createdAt: '2026-06-03', updatedAt: '2026-06-03' },
  { id: 'M20260006', title: '关于征集人才服务典型案例的通知', type: 'notice', category: '园区动态', summary: '为总结推广人才服务先进经验，现面向各单位征集人才服务典型案例，优秀案例将汇编成册并上报省市部门...', content: '详细内容...', coverImage: '', status: 'draft', isPinned: false, author: '人才服务科', publishTime: '', scheduledTime: '', recallTime: '', viewCount: 0, likeCount: 0, tags: ['案例征集'], createdAt: '2026-06-03', updatedAt: '2026-06-03' },
  { id: 'M20260007', title: '贾汪区新增两家省级博士后创新实践基地', type: 'news', category: '行业资讯', summary: '经省人社厅批准，贾汪区两家企业获批设立省级博士后创新实践基地，将有力推动产学研深度融合...', content: '详细内容...', coverImage: '', status: 'published', isPinned: false, author: '人才科', publishTime: '2026-05-25 16:00', scheduledTime: '', recallTime: '', viewCount: 1270, likeCount: 45, tags: ['博士后', '创新基地'], createdAt: '2026-05-22', updatedAt: '2026-05-25' },
  { id: 'M20260008', title: '人才消费券夏季惠民活动火热进行中', type: 'activity', category: '活动预告', summary: '夏季惠民消费券发放活动启动，涵盖餐饮、购物、旅游等多个品类，人才用户可领取最高500元消费券...', content: '详细内容...', coverImage: '', status: 'published', isPinned: false, author: '运营部', publishTime: '2026-05-20 10:00', scheduledTime: '', recallTime: '', viewCount: 5630, likeCount: 312, tags: ['消费券', '惠民活动'], createdAt: '2026-05-18', updatedAt: '2026-05-20' },
  { id: 'M20260009', title: '贾汪区人才发展指数位居全市前列', type: 'news', category: '时政要闻', summary: '据最新发布的人才发展指数报告显示，贾汪区综合人才发展指数排名全市第三，其中人才引育指数排名第一...', content: '详细内容...', coverImage: '', status: 'published', isPinned: false, author: '研究室', publishTime: '2026-05-18 09:00', scheduledTime: '', recallTime: '', viewCount: 2150, likeCount: 78, tags: ['人才发展', '指数排名'], createdAt: '2026-05-15', updatedAt: '2026-05-18' },
  { id: 'M20260010', title: '关于邀请第三方机构开展人才工作评估的公告', type: 'notice', category: '政策解读', summary: '为客观评价人才工作成效，现面向社会公开遴选第三方评估机构，负责对我区2026年度人才工作进行独立评估...', content: '详细内容...', coverImage: '', status: 'recalled', isPinned: false, author: '监督科', publishTime: '2026-05-10 08:00', scheduledTime: '', recallTime: '2026-05-12 14:00', viewCount: 890, likeCount: 12, tags: ['评估', '第三方'], createdAt: '2026-05-08', updatedAt: '2026-05-12' },
  { id: 'M20260011', title: '夏日送清凉——人才慰问活动预告', type: 'activity', category: '活动预告', summary: '为表达对各类人才的关心关爱，区人才办将组织开展"夏日送清凉"人才慰问活动...', content: '详细内容...', coverImage: '', status: 'draft', isPinned: false, author: '人才服务科', publishTime: '', scheduledTime: '', recallTime: '', viewCount: 0, likeCount: 0, tags: ['慰问活动'], createdAt: '2026-06-02', updatedAt: '2026-06-02' },
  { id: 'M20260012', title: '贾汪区智慧人才服务平台功能介绍', type: 'ad', category: '品牌推广', summary: '智慧人才服务平台集政策查询、补贴申领、活动报名、求职招聘等功能于一体，为人才提供一站式便捷服务...', content: '详细内容...', coverImage: '', status: 'published', isPinned: false, author: '技术部', publishTime: '2026-05-15 15:00', scheduledTime: '', recallTime: '', viewCount: 3420, likeCount: 167, tags: ['智慧平台', '功能介绍'], createdAt: '2026-05-12', updatedAt: '2026-05-15' },
];

function StatusBadge({ status }: { status: ArticleStatus }) {
  return (
    <span className={`media-status-badge media-status-badge--${status}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function TypeBadge({ type }: { type: ArticleType }) {
  return (
    <span className={`media-type-badge media-type-badge--${type}`}>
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
    <div className={`media-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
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

function nextId(articles: Article[]): string {
  const maxNum = articles.reduce((max, a) => {
    const num = parseInt(a.id.replace('M2026', ''), 10);
    return num > max ? num : max;
  }, 0);
  return `M2026${String(maxNum + 1).padStart(4, '0')}`;
}

function ArticleFormModal({
  editing,
  onSave,
  onClose,
}: {
  editing: Article | null;
  onSave: (data: Partial<Article>) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(editing?.title ?? '');
  const [type, setType] = useState<ArticleType>(editing?.type ?? 'news');
  const [category, setCategory] = useState(editing?.category ?? CATEGORY_OPTIONS[0]);
  const [summary, setSummary] = useState(editing?.summary ?? '');
  const [content, setContent] = useState(editing?.content ?? '');
  const [isPinned, setIsPinned] = useState(editing?.isPinned ?? false);
  const [scheduledPublish, setScheduledPublish] = useState(editing?.status === 'scheduled');
  const [scheduledTime, setScheduledTime] = useState(editing?.scheduledTime ?? '');
  const [tagsText, setTagsText] = useState(editing?.tags?.join(', ') ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const tags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);
    onSave({
      title: title.trim(),
      type,
      category,
      summary: summary.trim(),
      content: content.trim(),
      isPinned,
      scheduledTime: scheduledPublish ? scheduledTime : '',
      tags,
    });
  };

  return (
    <div className="media-modal-overlay" onClick={onClose}>
      <div className="media-modal-content bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑文章' : '新建文章'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">文章标题</label>
              <input className="media-form-input" placeholder="请输入文章标题" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">文章类型</label>
              <select className="media-form-select" value={type} onChange={(e) => setType(e.target.value as ArticleType)}>
                <option value="news">新闻动态</option>
                <option value="notice">公示公告</option>
                <option value="activity">活动宣传</option>
                <option value="ad">广告推广</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">所属分类</label>
              <select className="media-form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">文章摘要</label>
              <textarea className="media-form-input" rows={2} placeholder="请输入文章摘要" value={summary} onChange={(e) => setSummary(e.target.value)} />
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">正文内容（富文本）</label>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-200">
                  {['B', 'I', 'U', '|', 'H1', 'H2', '|', '图片', '视频', '链接', '|', '左对齐', '居中', '右对齐'].map((btn) => (
                    <button key={btn} type="button" className="media-editor-btn" onClick={(e) => e.preventDefault()}>{btn}</button>
                  ))}
                </div>
                <textarea
                  className="media-form-input border-0 rounded-none min-h-[240px] resize-y font-mono text-sm"
                  placeholder="请输入正文内容，支持 Markdown 格式..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">标签（逗号分隔）</label>
              <input className="media-form-input" placeholder="如：人才政策, 创新创业" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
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
                <input className="media-form-input" type="datetime-local" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} />
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="media-action-btn" onClick={onClose}>取消</button>
            <button type="submit" className="media-action-btn media-action-btn--primary" disabled={!title.trim() || !content.trim()}>
              {editing ? '保存修改' : '创建文章'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MediaCenterShell() {
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [filterStatus, setFilterStatus] = useState<ArticleStatus | ''>('');
  const [filterType, setFilterType] = useState<ArticleType | ''>('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Article | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      if (filterStatus && a.status !== filterStatus) return false;
      if (filterType && a.type !== filterType) return false;
      if (filterCategory && a.category !== filterCategory) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!a.title.toLowerCase().includes(q) && !a.summary.toLowerCase().includes(q) && !a.content.toLowerCase().includes(q) && !a.tags.some((t) => t.toLowerCase().includes(q))) return false;
      }
      return true;
    });
  }, [articles, filterStatus, filterType, filterCategory, searchText]);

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

  const handleSave = (data: Partial<Article>) => {
    if (editing) {
      setArticles((prev) =>
        prev.map((a) => a.id === editing.id ? {
          ...a,
          ...data,
          status: data.scheduledTime ? 'scheduled' : 'draft',
          updatedAt: generateDate(0),
        } : a)
      );
      showToast('文章已更新', 'success');
    } else {
      const newArticle: Article = {
        id: nextId(articles),
        title: data.title ?? '',
        type: data.type ?? 'news',
        category: data.category ?? CATEGORY_OPTIONS[0],
        summary: data.summary ?? '',
        content: data.content ?? '',
        coverImage: '',
        status: data.scheduledTime ? 'scheduled' : 'draft',
        isPinned: data.isPinned ?? false,
        author: '当前管理员',
        publishTime: '',
        scheduledTime: data.scheduledTime ?? '',
        recallTime: '',
        viewCount: 0,
        likeCount: 0,
        tags: data.tags ?? [],
        createdAt: generateDate(0),
        updatedAt: generateDate(0),
      };
      setArticles((prev) => [newArticle, ...prev]);
      showToast('文章已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
    resetPage();
  };

  const handlePublish = (id: string) => {
    const now = new Date();
    const timeStr = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    setArticles((prev) =>
      prev.map((a) => a.id === id ? { ...a, status: 'published', publishTime: timeStr, updatedAt: generateDate(0) } : a)
    );
    showToast('文章已发布', 'success');
  };

  const handleRecall = (id: string) => {
    const now = new Date();
    const timeStr = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
    setArticles((prev) =>
      prev.map((a) => a.id === id ? { ...a, status: 'recalled', recallTime: timeStr, updatedAt: generateDate(0) } : a)
    );
    showToast('文章已撤回', 'success');
  };

  const handleTogglePin = (id: string) => {
    setArticles((prev) =>
      prev.map((a) => a.id === id ? { ...a, isPinned: !a.isPinned, updatedAt: generateDate(0) } : a)
    );
  };

  const handleDelete = (id: string) => {
    setArticles((prev) => prev.filter((a) => a.id !== id));
    showToast('文章已删除', 'success');
  };

  const handleCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = (article: Article) => {
    if (article.status === 'published') {
      showToast('已发布的文章无法编辑，请先撤回', 'error');
      return;
    }
    setEditing(article);
    setShowForm(true);
  };

  const stats = useMemo(() => {
    const total = articles.length;
    const published = articles.filter((a) => a.status === 'published').length;
    const draft = articles.filter((a) => a.status === 'draft').length;
    const scheduled = articles.filter((a) => a.status === 'scheduled').length;
    const totalViews = articles.reduce((s, a) => s + a.viewCount, 0);
    const pinned = articles.filter((a) => a.isPinned).length;
    return { total, published, draft, scheduled, totalViews, pinned };
  }, [articles]);

  return (
    <div className="media-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <ArticleFormModal
          editing={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Newspaper size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">媒体中心</h1>
              <p className="text-xs text-gray-400">移动端管理 / 媒体中心</p>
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
            { label: '文章总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Newspaper },
            { label: '已发布', value: stats.published, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Send },
            { label: '草稿', value: stats.draft, color: 'text-gray-500', bg: 'bg-gray-100', icon: FileText },
            { label: '定时发布', value: stats.scheduled, color: 'text-blue-600', bg: 'bg-blue-50', icon: Clock },
            { label: '总阅读量', value: stats.totalViews.toLocaleString(), color: 'text-purple-600', bg: 'bg-purple-50', icon: Globe },
            { label: '置顶中', value: stats.pinned, color: 'text-amber-600', bg: 'bg-amber-50', icon: Pin },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`media-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`media-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="media-filter-input" placeholder="搜索标题 / 摘要 / 标签..." value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <select className="media-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as ArticleStatus | ''); resetPage(); }}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="media-form-select w-auto text-sm" value={filterType} onChange={(e) => { setFilterType(e.target.value as ArticleType | ''); resetPage(); }}>
                <option value="">全部类型</option>
                <option value="news">新闻动态</option>
                <option value="notice">公示公告</option>
                <option value="activity">活动宣传</option>
                <option value="ad">广告推广</option>
              </select>
              <select className="media-form-select w-auto text-sm" value={filterCategory} onChange={(e) => { setFilterCategory(e.target.value); resetPage(); }}>
                <option value="">全部分类</option>
                {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="media-action-btn" onClick={() => { showToast('数据已刷新', 'success'); }}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="media-action-btn media-action-btn--primary" onClick={handleCreate}>
              <Plus size={14} />
              新建文章
            </button>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="media-table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 30 }}></th>
                  <th>标题</th>
                  <th>类型</th>
                  <th>分类</th>
                  <th>状态</th>
                  <th>作者</th>
                  <th>发布时间</th>
                  <th>阅读</th>
                  <th>点赞</th>
                  <th style={{ width: 160 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无符合条件的文章</p>
                      <p className="text-xs mt-1">试试调整筛选条件或新建文章</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((article) => (
                    <tr key={article.id} className={`${article.isPinned ? 'media-row-pinned' : ''}`}>
                      <td>
                        {article.isPinned ? <Pin size={14} className="text-amber-500" /> : null}
                      </td>
                      <td className="font-medium text-sm max-w-[220px]">
                        <span className="truncate block" title={article.title}>{article.title}</span>
                      </td>
                      <td><TypeBadge type={article.type} /></td>
                      <td>
                        <span className="media-category-badge">{article.category}</span>
                      </td>
                      <td><StatusBadge status={article.status} /></td>
                      <td className="text-sm text-gray-500">{article.author}</td>
                      <td className="text-xs text-gray-400 font-mono">
                        {article.status === 'scheduled' ? `定时: ${article.scheduledTime}` : article.publishTime || '-'}
                      </td>
                      <td className="text-sm text-gray-500">{article.viewCount.toLocaleString() || '-'}</td>
                      <td className="text-sm text-gray-500">{article.likeCount || '-'}</td>
                      <td>
                        <div className="flex items-center gap-1">
                          {article.status === 'draft' || article.status === 'scheduled' ? (
                            <button type="button" className="media-action-btn" title="编辑" onClick={() => handleEdit(article)}>
                              <Edit2 size={13} />
                            </button>
                          ) : null}
                          {article.status === 'draft' ? (
                            <button type="button" className="media-action-btn media-action-btn--primary" title="发布" onClick={() => handlePublish(article.id)}>
                              <Send size={13} />
                            </button>
                          ) : null}
                          {article.status === 'published' ? (
                            <button type="button" className="media-action-btn" title="撤回" onClick={() => handleRecall(article.id)}>
                              <EyeOff size={13} />
                            </button>
                          ) : null}
                          <button type="button" className="media-action-btn" title={article.isPinned ? '取消置顶' : '置顶'} onClick={() => handleTogglePin(article.id)}>
                            <Pin size={13} />
                          </button>
                          <button type="button" className="media-action-btn media-action-btn--danger" title="删除" onClick={() => handleDelete(article.id)}>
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
                <button type="button" className="media-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`media-pagination-btn ${safePage === pageNum ? 'media-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="media-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default MediaCenterShell;
