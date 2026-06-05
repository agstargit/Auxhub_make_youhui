/**
 * @name 人才类型管理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Edit2, Trash2, X, CheckCircle2, AlertCircle,
  RefreshCw, Search, Award, Users, UserCheck, BookOpen,
  DollarSign, Shield, ChevronLeft, ChevronRight, Save,
  GraduationCap, Briefcase, Star,
} from 'lucide-react';
import './style.css';

type TalentGrade = 'high' | 'practical' | 'normal';

interface SubsidyLevel {
  typeName: string;
  amount: string;
  cycle: string;
}

interface TalentType {
  id: string;
  grade: TalentGrade;
  name: string;
  code: string;
  description: string;
  criteria: string[];
  benefits: string[];
  subsidyLevels: SubsidyLevel[];
  userCount: number;
  status: 'active' | 'disabled';
  sort: number;
  createdAt: string;
}

const GRADE_CONFIG: Record<TalentGrade, { label: string; icon: typeof Award; color: string; bg: string }> = {
  high: { label: '高层次人才', icon: Award, color: 'text-amber-600', bg: 'bg-amber-50' },
  practical: { label: '实用型人才', icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
  normal: { label: '普通型人才', icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
};

const INITIAL_TYPES: TalentType[] = [
  {
    id: 'TT001', grade: 'high', name: '国家级领军人才', code: 'NATIONAL_LEADER',
    description: '国家重大人才工程入选者、两院院士等顶尖人才',
    criteria: [
      '中国科学院院士、中国工程院院士',
      '国家"万人计划"杰出人才',
      '国家自然科学奖一等奖获得者（前3位）',
      '国家科技重大专项总体组技术总师',
    ],
    benefits: [
      '享受最高等级生活补贴 5,000 元/月',
      '购房补贴最高 80,000 元',
      '每年免费高端体检',
      '子女教育优先安排',
    ],
    subsidyLevels: [
      { typeName: '生活补贴', amount: '5,000 元/月', cycle: '每月' },
      { typeName: '购房优惠券', amount: '80,000 元', cycle: '一次性' },
      { typeName: '国企医疗服务', amount: '2,000 元/年', cycle: '每年' },
    ],
    userCount: 12, status: 'active', sort: 1,
    createdAt: '2025-01-01',
  },
  {
    id: 'TT002', grade: 'high', name: '省级领军人才', code: 'PROV_LEADER',
    description: '省级重大人才工程入选者、省级学术技术带头人',
    criteria: [
      '省"双创计划"入选者',
      '省有突出贡献中青年专家',
      '省级重点实验室主任',
      '省自然科学奖一等奖获得者',
    ],
    benefits: [
      '享受高层次生活补贴 3,000 元/月',
      '购房补贴最高 50,000 元',
      '每年免费体检',
      '配偶就业协助',
    ],
    subsidyLevels: [
      { typeName: '生活补贴', amount: '3,000 元/月', cycle: '每月' },
      { typeName: '购房优惠券', amount: '50,000 元', cycle: '一次性' },
      { typeName: '人才消费券', amount: '500 元/张', cycle: '每季度' },
    ],
    userCount: 28, status: 'active', sort: 2,
    createdAt: '2025-01-01',
  },
  {
    id: 'TT003', grade: 'high', name: '市级领军人才', code: 'CITY_LEADER',
    description: '市级人才计划入选者、具有突出专业技术能力的人才',
    criteria: [
      '市"双创人才"入选者',
      '具有正高级专业技术职务任职资格',
      '获得省级以上科技奖励前3位',
      '年薪达到本市上年度社平工资5倍以上',
    ],
    benefits: [
      '生活补贴 2,000 元/月',
      '购房补贴最高 30,000 元',
      '人才消费券 500 元/季度',
    ],
    subsidyLevels: [
      { typeName: '生活补贴', amount: '2,000 元/月', cycle: '每月' },
      { typeName: '购房优惠券', amount: '30,000 元', cycle: '一次性' },
      { typeName: '人才消费券', amount: '500 元/张', cycle: '每季度' },
    ],
    userCount: 46, status: 'active', sort: 3,
    createdAt: '2025-02-01',
  },
  {
    id: 'TT004', grade: 'practical', name: '高级实用人才', code: 'SENIOR_PRAC',
    description: '具有高级职业技能或丰富实践经验的专业技术人才',
    criteria: [
      '具有副高级以上专业技术职务',
      '高级技师职业资格',
      '市级以上技能大师工作室领办人',
      '在本行业领域工作满10年',
    ],
    benefits: [
      '生活补贴 2,000 元/月',
      '人才消费券 300 元/季度',
      '职业培训补贴',
    ],
    subsidyLevels: [
      { typeName: '生活补贴', amount: '2,000 元/月', cycle: '每月' },
      { typeName: '人才消费券', amount: '300 元/张', cycle: '每季度' },
    ],
    userCount: 68, status: 'active', sort: 4,
    createdAt: '2025-01-15',
  },
  {
    id: 'TT005', grade: 'practical', name: '中级实用人才', code: 'MID_PRAC',
    description: '具备中级专业技术能力和一定工作经验的人才',
    criteria: [
      '具有中级以上专业技术职务',
      '技师职业资格',
      '本科以上学历且工作满5年',
      '获得市级以上技能竞赛奖项',
    ],
    benefits: [
      '生活补贴 1,000 元/月',
      '人才消费券 200 元/季度',
    ],
    subsidyLevels: [
      { typeName: '生活补贴', amount: '1,000 元/月', cycle: '每月' },
      { typeName: '人才消费券', amount: '200 元/张', cycle: '每季度' },
    ],
    userCount: 95, status: 'active', sort: 5,
    createdAt: '2025-02-01',
  },
  {
    id: 'TT006', grade: 'practical', name: '初级实用人才', code: 'JUNIOR_PRAC',
    description: '具有一定专业技能和培养潜力的青年人才',
    criteria: [
      '具有初级以上专业技术职务',
      '高级工职业资格',
      '大专以上学历',
      '年龄在35周岁以下',
    ],
    benefits: [
      '生活补贴 500 元/月',
      '节日慰问券 300 元/年',
    ],
    subsidyLevels: [
      { typeName: '生活补贴', amount: '500 元/月', cycle: '每月' },
      { typeName: '节日慰问券', amount: '300 元/年', cycle: '每年' },
    ],
    userCount: 156, status: 'active', sort: 6,
    createdAt: '2025-03-01',
  },
  {
    id: 'TT007', grade: 'normal', name: '普通型人才', code: 'NORMAL',
    description: '符合基本人才认定条件的各类人才',
    criteria: [
      '具有大专以上学历',
      '在本市缴纳社保满6个月',
      '与用人单位签订正式劳动合同',
      '无违法违纪记录',
    ],
    benefits: [
      '生活补贴 800 元/月（按年发放）',
      '节日慰问券 200 元/年',
    ],
    subsidyLevels: [
      { typeName: '生活补贴', amount: '800 元/月', cycle: '每年' },
      { typeName: '节日慰问券', amount: '200 元/年', cycle: '每年' },
    ],
    userCount: 421, status: 'active', sort: 7,
    createdAt: '2025-04-01',
  },
  {
    id: 'TT008', grade: 'normal', name: '应届毕业生', code: 'FRESH_GRAD',
    description: '毕业2年内来本市就业创业的高校毕业生',
    criteria: [
      '全日制大专以上学历应届毕业生',
      '毕业时间不超过2年',
      '在本市就业或自主创业',
      '缴纳社保或提供创业证明',
    ],
    benefits: [
      '生活补贴 500 元/月（共12个月）',
      '一次性租房补贴 1,000 元',
    ],
    subsidyLevels: [
      { typeName: '生活补贴', amount: '500 元/月', cycle: '每月（共12个月）' },
      { typeName: '租房补贴', amount: '1,000 元', cycle: '一次性' },
    ],
    userCount: 203, status: 'active', sort: 8,
    createdAt: '2025-05-01',
  },
];

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);
  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div className={`tt-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
        <X size={14} />
      </button>
    </div>
  );
}

function TalentTypeFormModal({
  editing,
  onSave,
  onClose,
}: {
  editing: TalentType | null;
  onSave: (type: TalentType) => void;
  onClose: () => void;
}) {
  const [grade, setGrade] = useState<TalentGrade>(editing?.grade ?? 'normal');
  const [name, setName] = useState(editing?.name ?? '');
  const [code, setCode] = useState(editing?.code ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [sort, setSort] = useState(editing?.sort ?? 1);
  const [status, setStatus] = useState<'active' | 'disabled'>(editing?.status ?? 'active');
  const [criteria, setCriteria] = useState<string[]>(editing?.criteria ?? ['']);
  const [benefits, setBenefits] = useState<string[]>(editing?.benefits ?? ['']);

  const addCriteria = () => setCriteria((prev) => [...prev, '']);
  const removeCriteria = (i: number) => setCriteria((prev) => prev.filter((_, idx) => idx !== i));
  const updateCriteria = (i: number, v: string) => setCriteria((prev) => prev.map((item, idx) => idx === i ? v : item));

  const addBenefit = () => setBenefits((prev) => [...prev, '']);
  const removeBenefit = (i: number) => setBenefits((prev) => prev.filter((_, idx) => idx !== i));
  const updateBenefit = (i: number, v: string) => setBenefits((prev) => prev.map((item, idx) => idx === i ? v : item));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    onSave({
      id: editing?.id ?? `TT${Date.now()}`,
      grade, name, code, description,
      criteria: criteria.filter(Boolean),
      benefits: benefits.filter(Boolean),
      subsidyLevels: editing?.subsidyLevels ?? [],
      userCount: editing?.userCount ?? 0,
      status, sort,
      createdAt: editing?.createdAt ?? new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="tt-modal-overlay" onClick={onClose}>
      <div className="tt-modal-content bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑人才类型' : '新增人才类型'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">人才等级</label>
              <div className="flex gap-3">
                {(Object.entries(GRADE_CONFIG) as [TalentGrade, typeof GRADE_CONFIG['high']][]).map(([key, cfg]) => {
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`tt-grade-option flex items-center gap-2 px-4 py-3 rounded-lg border ${grade === key ? 'tt-grade-option--active' : ''}`}
                      onClick={() => setGrade(key)}
                    >
                      <Icon size={18} className={cfg.color} />
                      <span className="text-sm font-medium">{cfg.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">类型名称</label>
              <input className="tt-input" placeholder="例：国家级领军人才" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">编码</label>
              <input className="tt-input" placeholder="例：NATIONAL_LEADER" value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">描述</label>
              <textarea className="tt-input" rows={2} placeholder="简要描述该类型人才的定位" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">排序</label>
              <input className="tt-input" type="number" min={1} value={sort} onChange={(e) => setSort(Number(e.target.value))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">状态</label>
              <select className="tt-input" value={status} onChange={(e) => setStatus(e.target.value as 'active' | 'disabled')}>
                <option value="active">启用</option>
                <option value="disabled">禁用</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">认定条件</label>
              <div className="space-y-2">
                {criteria.map((c, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input className="tt-input flex-1" placeholder={`条件 ${i + 1}`} value={c} onChange={(e) => updateCriteria(i, e.target.value)} />
                    <button type="button" className="tt-btn tt-btn--danger tt-btn--sm" onClick={() => removeCriteria(i)} disabled={criteria.length <= 1}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <button type="button" className="tt-btn tt-btn--sm" onClick={addCriteria}>
                  <Plus size={13} /> 添加条件
                </button>
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">享受待遇</label>
              <div className="space-y-2">
                {benefits.map((b, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input className="tt-input flex-1" placeholder={`待遇 ${i + 1}`} value={b} onChange={(e) => updateBenefit(i, e.target.value)} />
                    <button type="button" className="tt-btn tt-btn--danger tt-btn--sm" onClick={() => removeBenefit(i)} disabled={benefits.length <= 1}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <button type="button" className="tt-btn tt-btn--sm" onClick={addBenefit}>
                  <Plus size={13} /> 添加待遇
                </button>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="tt-btn" onClick={onClose}>取消</button>
            <button type="submit" className="tt-btn tt-btn--primary">
              <Save size={14} />
              {editing ? '保存修改' : '创建人才类型'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TalentTypeShell() {
  const [types, setTypes] = useState<TalentType[]>(INITIAL_TYPES);
  const [filterGrade, setFilterGrade] = useState<TalentGrade | ''>('');
  const [searchText, setSearchText] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<TalentType | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return types.filter((t) => {
      if (filterGrade && t.grade !== filterGrade) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!t.name.toLowerCase().includes(q) && !t.code.toLowerCase().includes(q)) return false;
      }
      return true;
    }).sort((a, b) => a.sort - b.sort);
  }, [types, filterGrade, searchText]);

  const handleSave = (t: TalentType) => {
    if (editing) {
      setTypes((prev) => prev.map((item) => item.id === t.id ? t : item));
      showToast('人才类型已更新', 'success');
    } else {
      setTypes((prev) => [...prev, t]);
      showToast('人才类型已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    setTypes((prev) => prev.filter((t) => t.id !== id));
    showToast('人才类型已删除', 'success');
  };

  const stats = useMemo(() => ({
    total: types.reduce((s, t) => s + t.userCount, 0),
    high: types.filter((t) => t.grade === 'high').reduce((s, t) => s + t.userCount, 0),
    practical: types.filter((t) => t.grade === 'practical').reduce((s, t) => s + t.userCount, 0),
    normal: types.filter((t) => t.grade === 'normal').reduce((s, t) => s + t.userCount, 0),
  }), [types]);

  return (
    <div className="tt-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <TalentTypeFormModal
          editing={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <GraduationCap size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">人才类型管理</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 系统管理</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: '人才总数', value: stats.total, icon: Users, color: 'text-gray-900', bg: 'bg-white' },
            { label: '高层次人才', value: stats.high, icon: Award, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: '实用型人才', value: stats.practical, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: '普通型人才', value: stats.normal, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`tt-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`tt-stat-value ${stat.color}`}>{stat.value.toLocaleString()}</p>
              </div>
            );
          })}
        </section>

        {/* Filter + Action */}
        <section className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="tt-filter-input" placeholder="搜索类型名称/编码" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
            </div>
            <div className="flex gap-2">
              {(['', 'high', 'practical', 'normal'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`tt-tab-btn ${filterGrade === g ? 'tt-tab-btn--active' : ''}`}
                  onClick={() => setFilterGrade(g)}
                >
                  {g === '' ? '全部等级' : GRADE_CONFIG[g].label}
                </button>
              ))}
            </div>
            <div className="flex-1" />
            <button type="button" className="tt-btn" onClick={() => showToast('数据已刷新', 'success')}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="tt-btn tt-btn--primary" onClick={() => { setEditing(null); setShowForm(true); }}>
              <Plus size={14} />
              新增人才类型
            </button>
          </div>
        </section>

        {/* Talent Type List */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400 bg-white rounded-xl border border-gray-200">
              <Award size={48} className="mx-auto mb-4 opacity-30" />
              <p className="text-base font-medium">暂无匹配的人才类型</p>
            </div>
          ) : (
            filtered.map((t) => {
              const cfg = GRADE_CONFIG[t.grade];
              const Icon = cfg.icon;
              return (
                <div key={t.id} className="tt-card bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                          <Icon size={24} className={cfg.color} />
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-base font-semibold text-gray-900">{t.name}</h3>
                            <span className="tt-grade-badge" style={{ color: cfg.color, background: cfg.bg }}>
                              {cfg.label}
                            </span>
                            <span className={`tt-status-dot ${t.status === 'active' ? 'tt-status-dot--active' : 'tt-status-dot--disabled'}`}>
                              {t.status === 'active' ? '已启用' : '已禁用'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 mb-3">{t.description}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><Users size={13} /> {t.userCount} 人</span>
                            <span className="flex items-center gap-1"><BookOpen size={13} /> 编码 {t.code}</span>
                            <span className="flex items-center gap-1"><Star size={13} /> 排序 {t.sort}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button type="button" className="tt-icon-btn" title="编辑" onClick={() => { setEditing(t); setShowForm(true); }}>
                          <Edit2 size={14} />
                        </button>
                        <button type="button" className="tt-icon-btn tt-icon-btn--danger" title="删除" onClick={() => handleDelete(t.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5 pt-4 border-t border-gray-100">
                      <div>
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                          <CheckCircle2 size={12} /> 认定条件
                        </h4>
                        <ul className="space-y-1">
                          {t.criteria.map((c, i) => (
                            <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                              <span className="text-indigo-400 mt-0.5">•</span>
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                          <DollarSign size={12} /> 享受补贴等级
                        </h4>
                        <div className="space-y-2">
                          {t.subsidyLevels.map((sl, i) => (
                            <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                              <span className="text-sm text-gray-700">{sl.typeName}</span>
                              <div className="text-right">
                                <p className="text-sm font-semibold text-gray-900">{sl.amount}</p>
                                <p className="text-xs text-gray-400">{sl.cycle}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}

export default TalentTypeShell;
