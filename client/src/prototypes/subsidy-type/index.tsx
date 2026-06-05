/**
 * @name 补贴类型管理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Edit2, Trash2, X, CheckCircle2, AlertCircle,
  RefreshCw, DollarSign, Gift, Building2, Calendar,
  FileText, Clock, Users, Tag, Shield, Save, Search,
} from 'lucide-react';
import './style.css';

type SubsidyType = 'living' | 'coupon' | 'soe_benefit';

interface SubsidyRule {
  id: string;
  type: SubsidyType;
  name: string;
  code: string;
  description: string;
  amount: string;
  cycle: 'monthly' | 'quarterly' | 'yearly' | 'one_time';
  maxDuration: number;
  validDays: number;
  usageLimit: string;
  applicableTalentTypes: string[];
  requiredDocuments: string[];
  distributionMethod: 'auto' | 'manual' | 'application';
  status: 'active' | 'disabled';
  remark: string;
  createdAt: string;
}

const TYPE_CONFIG: Record<SubsidyType, { label: string; icon: typeof DollarSign; color: string; bg: string; desc: string }> = {
  living: { label: '生活补贴', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50', desc: '按月发放的人才生活补助' },
  coupon: { label: '消费券', icon: Gift, color: 'text-blue-600', bg: 'bg-blue-50', desc: '可消费使用的电子券' },
  soe_benefit: { label: '国企权益券', icon: Building2, color: 'text-purple-600', bg: 'bg-purple-50', desc: '国有企业提供的专项权益' },
};

const INITIAL_RULES: SubsidyRule[] = [
  {
    id: 'ST001', type: 'living', name: '高层次人才生活补贴', code: 'HIGH_LIVING',
    description: '高层次人才按月发放生活补贴，用于改善人才生活条件',
    amount: '5,000 元/月', cycle: 'monthly', maxDuration: 36, validDays: 30,
    usageLimit: '限本人使用，不可转让',
    applicableTalentTypes: ['高层次人才'],
    requiredDocuments: ['身份证', '人才认定证书', '银行账户信息'],
    distributionMethod: 'auto', status: 'active',
    remark: '适用人才办认定高层次人才',
    createdAt: '2025-01-01',
  },
  {
    id: 'ST002', type: 'living', name: '实用型人才生活补贴', code: 'PRAC_LIVING',
    description: '实用型人才生活补贴，按季度发放',
    amount: '2,000 元/月', cycle: 'quarterly', maxDuration: 24, validDays: 90,
    usageLimit: '限本人使用，不可转让',
    applicableTalentTypes: ['实用型人才'],
    requiredDocuments: ['身份证', '人才认定证书', '银行账户信息', '工作证明'],
    distributionMethod: 'auto', status: 'active',
    remark: '适用人社局认定实用型人才',
    createdAt: '2025-01-01',
  },
  {
    id: 'ST003', type: 'living', name: '普通型人才生活补贴', code: 'NORMAL_LIVING',
    description: '普通型人才生活补贴，按年度发放',
    amount: '800 元/月', cycle: 'yearly', maxDuration: 12, validDays: 365,
    usageLimit: '限本人使用',
    applicableTalentTypes: ['普通型人才'],
    requiredDocuments: ['身份证', '人才认定证书'],
    distributionMethod: 'manual', status: 'active',
    remark: '适用商务局认定普通型人才',
    createdAt: '2025-03-01',
  },
  {
    id: 'ST004', type: 'coupon', name: '人才消费券', code: 'TALENT_COUPON',
    description: '人才可在指定商户消费使用的电子券',
    amount: '500 元/张', cycle: 'one_time', maxDuration: 1, validDays: 180,
    usageLimit: '限指定商户使用，单笔消费满200元可用',
    applicableTalentTypes: ['高层次人才', '实用型人才'],
    requiredDocuments: ['人才认定证书'],
    distributionMethod: 'application', status: 'active',
    remark: '商户范围：餐饮、零售、住宿等',
    createdAt: '2025-02-15',
  },
  {
    id: 'ST005', type: 'coupon', name: '节日慰问券', code: 'FESTIVAL_COUPON',
    description: '春节、中秋等节日发放的慰问消费券',
    amount: '300 元/张', cycle: 'one_time', maxDuration: 1, validDays: 90,
    usageLimit: '限节日期间使用',
    applicableTalentTypes: ['高层次人才', '实用型人才', '普通型人才'],
    requiredDocuments: [],
    distributionMethod: 'auto', status: 'active',
    remark: '每年春节、中秋各发放一次',
    createdAt: '2025-02-01',
  },
  {
    id: 'ST006', type: 'soe_benefit', name: '国企购房优惠券', code: 'SOE_HOUSING',
    description: '国企提供的购房专项优惠权益',
    amount: '20,000-80,000 元', cycle: 'one_time', maxDuration: 1, validDays: 365,
    usageLimit: '限在参与优惠的国企楼盘使用',
    applicableTalentTypes: ['高层次人才'],
    requiredDocuments: ['身份证', '人才认定证书', '购房合同'],
    distributionMethod: 'application', status: 'active',
    remark: '适用房企：万科、保利、招商蛇口等',
    createdAt: '2025-04-01',
  },
  {
    id: 'ST007', type: 'soe_benefit', name: '国企医疗服务券', code: 'SOE_MEDICAL',
    description: '国企医疗机构提供的专属体检和医疗服务',
    amount: '2,000 元/年', cycle: 'yearly', maxDuration: 60, validDays: 365,
    usageLimit: '限本人及直系亲属使用',
    applicableTalentTypes: ['高层次人才', '实用型人才'],
    requiredDocuments: ['身份证', '人才认定证书'],
    distributionMethod: 'auto', status: 'active',
    remark: '合作医院：市第一人民医院、市中医院',
    createdAt: '2025-05-01',
  },
  {
    id: 'ST008', type: 'soe_benefit', name: '国企交通补贴', code: 'SOE_TRANSPORT',
    description: '国企提供的公共交通出行补贴',
    amount: '200 元/月', cycle: 'monthly', maxDuration: 12, validDays: 30,
    usageLimit: '限公共交通出行使用',
    applicableTalentTypes: ['高层次人才', '实用型人才', '普通型人才'],
    requiredDocuments: ['人才认定证书'],
    distributionMethod: 'auto', status: 'disabled',
    remark: '暂未开放',
    createdAt: '2025-06-01',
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
    <div className={`st-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
        <X size={14} />
      </button>
    </div>
  );
}

function SubsidyFormModal({
  editing,
  onSave,
  onClose,
}: {
  editing: SubsidyRule | null;
  onSave: (rule: SubsidyRule) => void;
  onClose: () => void;
}) {
  const [type, setType] = useState<SubsidyType>(editing?.type ?? 'living');
  const [name, setName] = useState(editing?.name ?? '');
  const [code, setCode] = useState(editing?.code ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [amount, setAmount] = useState(editing?.amount ?? '');
  const [cycle, setCycle] = useState<'monthly' | 'quarterly' | 'yearly' | 'one_time'>(editing?.cycle ?? 'monthly');
  const [maxDuration, setMaxDuration] = useState(editing?.maxDuration ?? 12);
  const [validDays, setValidDays] = useState(editing?.validDays ?? 180);
  const [usageLimit, setUsageLimit] = useState(editing?.usageLimit ?? '');
  const [distributionMethod, setDistributionMethod] = useState<'auto' | 'manual' | 'application'>(editing?.distributionMethod ?? 'auto');
  const [status, setStatus] = useState<'active' | 'disabled'>(editing?.status ?? 'active');
  const [remark, setRemark] = useState(editing?.remark ?? '');
  const [talentTypes, setTalentTypes] = useState<string[]>(editing?.applicableTalentTypes ?? []);

  const allTalentTypes = ['高层次人才', '实用型人才', '普通型人才'];

  const toggleTalentType = (t: string) => {
    setTalentTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim() || !amount.trim()) return;
    onSave({
      id: editing?.id ?? `ST${Date.now()}`,
      type, name, code, description, amount, cycle, maxDuration, validDays,
      usageLimit, applicableTalentTypes: talentTypes,
      requiredDocuments: editing?.requiredDocuments ?? [],
      distributionMethod, status, remark,
      createdAt: editing?.createdAt ?? new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="st-modal-overlay" onClick={onClose}>
      <div className="st-modal-content bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑补贴类型' : '新增补贴类型'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">补贴大类</label>
              <div className="flex gap-3">
                {(Object.entries(TYPE_CONFIG) as [SubsidyType, typeof TYPE_CONFIG['living']][]).map(([key, cfg]) => {
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`st-type-option flex items-center gap-2 px-4 py-3 rounded-lg border ${type === key ? 'st-type-option--active' : ''}`}
                      onClick={() => setType(key)}
                    >
                      <Icon size={18} className={cfg.color} />
                      <span className="text-sm font-medium">{cfg.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">补贴名称</label>
              <input className="st-input" placeholder="例：高层次人才生活补贴" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">补贴编码</label>
              <input className="st-input" placeholder="例：HIGH_LIVING" value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">规则说明</label>
              <textarea className="st-input" rows={2} placeholder="描述补贴的发放规则和适用条件" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">补贴金额/标准</label>
              <input className="st-input" placeholder="例：5,000 元/月" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">发放周期</label>
              <select className="st-input" value={cycle} onChange={(e) => setCycle(e.target.value as any)}>
                <option value="monthly">每月</option>
                <option value="quarterly">每季度</option>
                <option value="yearly">每年</option>
                <option value="one_time">一次性</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">最长发放次数</label>
              <input className="st-input" type="number" min={1} value={maxDuration} onChange={(e) => setMaxDuration(Number(e.target.value))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">有效期（天）</label>
              <input className="st-input" type="number" min={1} value={validDays} onChange={(e) => setValidDays(Number(e.target.value))} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">使用规则</label>
              <textarea className="st-input" rows={2} placeholder="描述使用限制条件" value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">发放方式</label>
              <select className="st-input" value={distributionMethod} onChange={(e) => setDistributionMethod(e.target.value as any)}>
                <option value="auto">自动发放</option>
                <option value="manual">手动发放</option>
                <option value="application">需人才申领</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">状态</label>
              <select className="st-input" value={status} onChange={(e) => setStatus(e.target.value as 'active' | 'disabled')}>
                <option value="active">启用</option>
                <option value="disabled">禁用</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">适用人才类型</label>
              <div className="flex flex-wrap gap-2">
                {allTalentTypes.map((t) => (
                  <label key={t} className={`st-talent-tag ${talentTypes.includes(t) ? 'st-talent-tag--active' : ''}`}>
                    <input type="checkbox" checked={talentTypes.includes(t)} onChange={() => toggleTalentType(t)} className="hidden" />
                    {t}
                  </label>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
              <textarea className="st-input" rows={2} placeholder="其他补充说明" value={remark} onChange={(e) => setRemark(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="st-btn" onClick={onClose}>取消</button>
            <button type="submit" className="st-btn st-btn--primary">
              <Save size={14} />
              {editing ? '保存修改' : '创建补贴类型'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SubsidyTypeShell() {
  const [rules, setRules] = useState<SubsidyRule[]>(INITIAL_RULES);
  const [filterType, setFilterType] = useState<SubsidyType | ''>('');
  const [searchText, setSearchText] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<SubsidyRule | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return rules.filter((r) => {
      if (filterType && r.type !== filterType) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!r.name.toLowerCase().includes(q) && !r.code.toLowerCase().includes(q) && !r.description.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [rules, filterType, searchText]);

  const handleSave = (rule: SubsidyRule) => {
    if (editing) {
      setRules((prev) => prev.map((r) => r.id === rule.id ? rule : r));
      showToast('补贴类型已更新', 'success');
    } else {
      setRules((prev) => [...prev, rule]);
      showToast('补贴类型已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
    showToast('补贴类型已删除', 'success');
  };

  const handleToggleStatus = (id: string) => {
    setRules((prev) =>
      prev.map((r) => r.id === id ? { ...r, status: r.status === 'active' ? 'disabled' as const : 'active' as const } : r)
    );
    showToast('状态已更新', 'success');
  };

  const grouped = useMemo(() => {
    const groups: Record<SubsidyType, SubsidyRule[]> = { living: [], coupon: [], soe_benefit: [] };
    filtered.forEach((r) => { if (groups[r.type]) groups[r.type].push(r); });
    return groups;
  }, [filtered]);

  return (
    <div className="st-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <SubsidyFormModal
          editing={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Tag size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">补贴类型管理</h1>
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
            { label: '补贴类型总数', value: rules.length, icon: Tag, color: 'text-gray-900', bg: 'bg-white' },
            { label: '生活补贴', value: rules.filter((r) => r.type === 'living').length, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: '消费券', value: rules.filter((r) => r.type === 'coupon').length, icon: Gift, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: '国企权益券', value: rules.filter((r) => r.type === 'soe_benefit').length, icon: Building2, color: 'text-purple-600', bg: 'bg-purple-50' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`st-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`st-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter + Action */}
        <section className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="st-filter-input" placeholder="搜索补贴名称/编码/说明" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
            </div>
            <div className="flex gap-2">
              {(['', 'living', 'coupon', 'soe_benefit'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`st-tab-btn ${filterType === t ? 'st-tab-btn--active' : ''}`}
                  onClick={() => setFilterType(t)}
                >
                  {t === '' ? '全部' : TYPE_CONFIG[t].label}
                </button>
              ))}
            </div>
            <div className="flex-1" />
            <button type="button" className="st-btn" onClick={() => showToast('数据已刷新', 'success')}>
              <RefreshCw size={14} />
              刷新
            </button>
            <button type="button" className="st-btn st-btn--primary" onClick={() => { setEditing(null); setShowForm(true); }}>
              <Plus size={14} />
              新增补贴类型
            </button>
          </div>
        </section>

        {/* Cards by type */}
        {(Object.entries(grouped) as [SubsidyType, SubsidyRule[]][]).filter(([_, items]) => items.length > 0).map(([type, items]) => {
          const cfg = TYPE_CONFIG[type];
          const Icon = cfg.icon;
          return (
            <section key={type} className="space-y-3">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg ${cfg.bg} flex items-center justify-center`}>
                  <Icon size={16} className={cfg.color} />
                </div>
                <h3 className="text-base font-semibold text-gray-900">{cfg.label}</h3>
                <span className="text-xs text-gray-400">{cfg.desc}</span>
                <span className="text-xs text-gray-400 ml-auto">{items.length} 项</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((rule) => {
                  const expanded = expandedId === rule.id;
                  return (
                    <div key={rule.id} className="st-card bg-white rounded-xl border border-gray-200 overflow-hidden">
                      <div className="p-5">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className={`st-type-icon ${cfg.bg} ${cfg.color} w-8 h-8 rounded-lg flex items-center justify-center`}>
                              <Icon size={15} />
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{rule.name}</p>
                              <p className="text-xs text-gray-400 font-mono">{rule.code}</p>
                            </div>
                          </div>
                          <span className={`st-status-dot ${rule.status === 'active' ? 'st-status-dot--active' : 'st-status-dot--disabled'}`}>
                            {rule.status === 'active' ? '启用' : '禁用'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mb-3 line-clamp-2">{rule.description}</p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          <span className="st-info-tag">
                            <DollarSign size={11} />
                            {rule.amount}
                          </span>
                          <span className="st-info-tag">
                            <Calendar size={11} />
                            {rule.cycle === 'monthly' ? '每月' : rule.cycle === 'quarterly' ? '每季度' : rule.cycle === 'yearly' ? '每年' : '一次性'}
                          </span>
                          <span className="st-info-tag">
                            <Clock size={11} />
                            有效期 {rule.validDays} 天
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {rule.applicableTalentTypes.map((t) => (
                            <span key={t} className="st-talent-chip">{t}</span>
                          ))}
                        </div>
                      </div>
                      {expanded && (
                        <div className="px-5 pb-5 border-t border-gray-50 pt-3 space-y-2 text-xs text-gray-600">
                          <div className="flex justify-between">
                            <span className="text-gray-400">发放方式</span>
                            <span>{rule.distributionMethod === 'auto' ? '自动发放' : rule.distributionMethod === 'manual' ? '手动发放' : '需人才申领'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">最长发放</span>
                            <span>{rule.maxDuration} 次{rule.maxDuration > 1 ? `（${rule.cycle === 'monthly' ? '月' : rule.cycle === 'quarterly' ? '季度' : '年'}）` : ''}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">使用限制</span>
                            <span className="text-right max-w-[200px]">{rule.usageLimit}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">备注</span>
                            <span>{rule.remark || '无'}</span>
                          </div>
                        </div>
                      )}
                      <div className="px-5 py-3 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
                        <button
                          type="button"
                          className="text-xs text-gray-400 hover:text-gray-600"
                          onClick={() => setExpandedId(expanded ? null : rule.id)}
                        >
                          {expanded ? '收起详情' : '展开详情'}
                        </button>
                        <div className="flex items-center gap-1">
                          <button type="button" className="st-icon-btn" title="编辑" onClick={() => { setEditing(rule); setShowForm(true); }}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button" className="st-icon-btn" title={rule.status === 'active' ? '禁用' : '启用'} onClick={() => handleToggleStatus(rule.id)}>
                            <Shield size={13} />
                          </button>
                          <button type="button" className="st-icon-btn st-icon-btn--danger" title="删除" onClick={() => handleDelete(rule.id)}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400 bg-white rounded-xl border border-gray-200">
            <Tag size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-base font-medium">暂无补贴类型</p>
            <p className="text-sm mt-1">点击「新增补贴类型」创建</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default SubsidyTypeShell;
