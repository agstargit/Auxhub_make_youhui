/**
 * @name 部门管理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Edit2, Trash2, X, CheckCircle2, AlertCircle,
  RefreshCw, Search, Download, Upload, ChevronDown,
  ChevronLeft, ChevronRight, ChevronRight as ChevronRightIcon,
  Building2, Users, Phone, Mail, User, TreePine,
  Save, MapPin, Briefcase,
} from 'lucide-react';
import './style.css';

interface Department {
  id: string;
  name: string;
  code: string;
  parentId: string | null;
  parentName: string;
  level: number;
  sort: number;
  director: string;
  phone: string;
  email: string;
  userCount: number;
  description: string;
  status: 'active' | 'disabled';
  createdAt: string;
}

interface DeptUser {
  id: string;
  name: string;
  username: string;
  role: string;
  status: 'active' | 'disabled';
}

const INITIAL_DEPARTMENTS: Department[] = [
  { id: 'D001', name: '人才办', code: 'TALENT_OFFICE', parentId: null, parentName: '', level: 1, sort: 1, director: '张明', phone: '0516-1111111', email: 'talent@xz.gov.cn', userCount: 8, description: '负责全市人才工作的统筹协调', status: 'active', createdAt: '2025-01-01' },
  { id: 'D002', name: '人社局', code: 'HRSS', parentId: null, parentName: '', level: 1, sort: 2, director: '李芳', phone: '0516-2222222', email: 'hrss@xz.gov.cn', userCount: 12, description: '负责人才认定和社保相关工作', status: 'active', createdAt: '2025-01-01' },
  { id: 'D003', name: '商务局', code: 'COMMERCE', parentId: null, parentName: '', level: 1, sort: 3, director: '王强', phone: '0516-3333333', email: 'commerce@xz.gov.cn', userCount: 10, description: '负责商户管理和商务促进', status: 'active', createdAt: '2025-01-01' },
  { id: 'D004', name: '国企管理中心', code: 'SOE_CENTER', parentId: null, parentName: '', level: 1, sort: 4, director: '赵雪', phone: '0516-4444444', email: 'soe@xz.gov.cn', userCount: 6, description: '负责国有企业相关事务管理', status: 'active', createdAt: '2025-02-01' },
  { id: 'D005', name: '财政局', code: 'FINANCE', parentId: null, parentName: '', level: 1, sort: 5, director: '陈浩', phone: '0516-5555555', email: 'finance@xz.gov.cn', userCount: 5, description: '负责补贴资金审核和拨付', status: 'active', createdAt: '2025-01-15' },
  { id: 'D006', name: '系统管理部', code: 'SYS_ADMIN', parentId: null, parentName: '', level: 1, sort: 6, director: '孙莉', phone: '0516-6666666', email: 'sys@axhub-make.com', userCount: 4, description: '负责系统运维和技术支持', status: 'active', createdAt: '2025-01-01' },
  { id: 'D007', name: '人才引进科', code: 'TALENT_RECRUIT', parentId: 'D001', parentName: '人才办', level: 2, sort: 1, director: '周涛', phone: '0516-1111112', email: 'recruit@xz.gov.cn', userCount: 3, description: '负责人才引进和招聘工作', status: 'active', createdAt: '2025-03-01' },
  { id: 'D008', name: '人才服务科', code: 'TALENT_SERVICE', parentId: 'D001', parentName: '人才办', level: 2, sort: 2, director: '吴迪', phone: '0516-1111113', email: 'service@xz.gov.cn', userCount: 3, description: '负责人才服务和权益保障', status: 'active', createdAt: '2025-03-01' },
  { id: 'D009', name: '劳动关系科', code: 'LABOR_RELATION', parentId: 'D002', parentName: '人社局', level: 2, sort: 1, director: '黄丽', phone: '0516-2222223', email: 'labor@xz.gov.cn', userCount: 4, description: '负责劳动关系的协调和管理', status: 'active', createdAt: '2025-03-15' },
  { id: 'D010', name: '社保管理科', code: 'SOCIAL_SECURITY', parentId: 'D002', parentName: '人社局', level: 2, sort: 2, director: '刘畅', phone: '0516-2222224', email: 'social@xz.gov.cn', userCount: 4, description: '负责社保管理和数据维护', status: 'active', createdAt: '2025-03-15' },
  { id: 'D011', name: '商户管理科', code: 'MERCHANT_MGMT', parentId: 'D003', parentName: '商务局', level: 2, sort: 1, director: '杨帆', phone: '0516-3333332', email: 'merchant@xz.gov.cn', userCount: 5, description: '负责商户的日常管理', status: 'active', createdAt: '2025-04-01' },
  { id: 'D012', name: '资金监管科', code: 'FUND_SUPERVISE', parentId: 'D005', parentName: '财政局', level: 2, sort: 1, director: '沈冰', phone: '0516-5555552', email: 'fund@xz.gov.cn', userCount: 3, description: '负责补贴资金使用的监管', status: 'disabled', createdAt: '2025-04-01' },
];

const DEPT_USERS: Record<string, DeptUser[]> = {
  D001: [
    { id: 'U001', name: '张明', username: 'zhangming', role: '部门负责人', status: 'active' },
    { id: 'U002', name: '周涛', username: 'zhoutao', role: '人才引进科科长', status: 'active' },
    { id: 'U003', name: '吴迪', username: 'wudi', role: '人才服务科科长', status: 'active' },
  ],
  D006: [
    { id: 'U004', name: '孙莉', username: 'sunli', role: '部门负责人', status: 'active' },
    { id: 'U005', name: '系统管理员', username: 'admin', role: '超级管理员', status: 'active' },
  ],
};

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);
  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div className={`dp-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
        <X size={14} />
      </button>
    </div>
  );
}

function DeptFormModal({
  editing,
  parentId,
  departments,
  onSave,
  onClose,
}: {
  editing: Department | null;
  parentId: string | null;
  departments: Department[];
  onSave: (dept: Department) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(editing?.name ?? '');
  const [code, setCode] = useState(editing?.code ?? '');
  const [parent, setParent] = useState(editing?.parentId ?? parentId ?? '');
  const [director, setDirector] = useState(editing?.director ?? '');
  const [phone, setPhone] = useState(editing?.phone ?? '');
  const [email, setEmail] = useState(editing?.email ?? '');
  const [sort, setSort] = useState(editing?.sort ?? 1);
  const [description, setDescription] = useState(editing?.description ?? '');
  const [status, setStatus] = useState<'active' | 'disabled'>(editing?.status ?? 'active');

  const topDepts = departments.filter((d) => d.level === 1 && d.id !== editing?.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    const parentDept = departments.find((d) => d.id === parent);
    onSave({
      id: editing?.id ?? `D${Date.now()}`,
      name, code,
      parentId: parent || null,
      parentName: parentDept?.name ?? '',
      level: parentDept ? parentDept.level + 1 : 1,
      sort, director, phone, email,
      userCount: editing?.userCount ?? 0,
      description, status,
      createdAt: editing?.createdAt ?? new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="dp-modal-overlay" onClick={onClose}>
      <div className="dp-modal-content bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑部门' : '新增部门'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">部门名称 *</label>
              <input className="dp-input" placeholder="例：人才办" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">部门编码 *</label>
              <input className="dp-input" placeholder="例：TALENT_OFFICE" value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">上级部门</label>
              <select className="dp-input" value={parent} onChange={(e) => setParent(e.target.value)}>
                <option value="">无（顶级部门）</option>
                {topDepts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">排序</label>
              <input className="dp-input" type="number" min={1} value={sort} onChange={(e) => setSort(Number(e.target.value))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">负责人</label>
              <input className="dp-input" placeholder="负责人姓名" value={director} onChange={(e) => setDirector(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">联系电话</label>
              <input className="dp-input" placeholder="0516-xxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">邮箱</label>
              <input className="dp-input" type="email" placeholder="dept@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">状态</label>
              <select className="dp-input" value={status} onChange={(e) => setStatus(e.target.value as 'active' | 'disabled')}>
                <option value="active">启用</option>
                <option value="disabled">禁用</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">部门描述</label>
              <textarea className="dp-input" rows={2} placeholder="描述该部门的职能定位" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="dp-btn" onClick={onClose}>取消</button>
            <button type="submit" className="dp-btn dp-btn--primary">
              <Save size={14} />
              {editing ? '保存修改' : '创建部门'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DepartmentShell() {
  const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS);
  const [searchText, setSearchText] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [parentId, setParentId] = useState<string | null>(null);
  const [expandedDepts, setExpandedDepts] = useState<Set<string>>(new Set(['D001', 'D002', 'D003', 'D005']));
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showImport, setShowImport] = useState(false);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    if (!searchText.trim()) return departments;
    const q = searchText.trim().toLowerCase();
    return departments.filter((d) =>
      d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q) || d.director.toLowerCase().includes(q)
    );
  }, [departments, searchText]);

  const topDepts = useMemo(() => filtered.filter((d) => d.level === 1).sort((a, b) => a.sort - b.sort), [filtered]);
  const childrenOf = useCallback((parentId: string) => filtered.filter((d) => d.parentId === parentId).sort((a, b) => a.sort - b.sort), [filtered]);

  const toggleExpand = (id: string) => {
    setExpandedDepts((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleSave = (dept: Department) => {
    if (editing) {
      setDepartments((prev) => prev.map((d) => d.id === dept.id ? dept : d));
      setSelectedDept(dept);
      showToast('部门已更新', 'success');
    } else {
      setDepartments((prev) => [...prev, dept]);
      showToast('部门已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
    setParentId(null);
  };

  const handleDelete = (id: string) => {
    if (departments.some((d) => d.parentId === id)) {
      showToast('该部门下存在子部门，无法删除', 'error');
      return;
    }
    setDepartments((prev) => prev.filter((d) => d.id !== id));
    if (selectedDept?.id === id) setSelectedDept(null);
    showToast('部门已删除', 'success');
  };

  const handleImportClick = () => {
    showToast('导入功能开发中', 'success');
  };

  const renderDeptNode = (dept: Department, depth: number = 0) => {
    const children = childrenOf(dept.id);
    const hasChildren = children.length > 0;
    const expanded = expandedDepts.has(dept.id);
    const active = selectedDept?.id === dept.id;

    return (
      <div key={dept.id}>
        <div
          className={`dp-tree-node ${active ? 'dp-tree-node--active' : ''}`}
          style={{ paddingLeft: 12 + depth * 20 }}
          onClick={() => setSelectedDept(dept)}
        >
          <button
            type="button"
            className={`dp-tree-toggle ${hasChildren ? '' : 'dp-tree-toggle--empty'}`}
            onClick={(e) => { e.stopPropagation(); if (hasChildren) toggleExpand(dept.id); }}
          >
            {hasChildren && <ChevronRightIcon size={14} className={`transition-transform ${expanded ? 'rotate-90' : ''}`} />}
          </button>
          <div className={`dp-tree-icon ${dept.level === 1 ? 'dp-tree-icon--top' : 'dp-tree-icon--sub'}`}>
            <Building2 size={15} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="dp-tree-name">{dept.name}</p>
            <p className="dp-tree-meta">{dept.director} · {dept.userCount} 人</p>
          </div>
          <span className={`dp-tree-status ${dept.status === 'active' ? 'dp-tree-status--active' : ''}`}>
            {dept.status === 'active' ? '启用' : '禁用'}
          </span>
        </div>
        {hasChildren && expanded && (
          <div>
            {children.map((child) => renderDeptNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="dp-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <DeptFormModal
          editing={editing}
          parentId={parentId}
          departments={departments}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); setParentId(null); }}
        />
      )}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Building2 size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">部门管理</h1>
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
            { label: '部门总数', value: departments.length, icon: Building2, color: 'text-gray-900', bg: 'bg-white' },
            { label: '一级部门', value: departments.filter((d) => d.level === 1).length, icon: TreePine, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: '子部门', value: departments.filter((d) => d.level > 1).length, icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: '总人数', value: departments.reduce((s, d) => s + d.userCount, 0), icon: Users, color: 'text-amber-600', bg: 'bg-amber-50' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`dp-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`dp-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Department Tree */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-900">组织架构</h3>
                <button
                  type="button"
                  className="dp-btn dp-btn--primary dp-btn--sm"
                  onClick={() => { setEditing(null); setParentId(null); setShowForm(true); }}
                >
                  <Plus size={13} />
                  新增
                </button>
              </div>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input className="dp-filter-input" placeholder="搜索部门名称/编码" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
              </div>
            </div>
            <div className="py-2 max-h-[600px] overflow-y-auto">
              {topDepts.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-sm">暂无部门</div>
              ) : (
                topDepts.map((dept) => renderDeptNode(dept))
              )}
            </div>
          </div>

          {/* Right: Department Detail */}
          <div className="lg:col-span-3">
            {selectedDept ? (
              <div className="space-y-4">
                {/* Info Card */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-xl ${selectedDept.level === 1 ? 'bg-indigo-50' : 'bg-blue-50'} flex items-center justify-center`}>
                          <Building2 size={28} className={selectedDept.level === 1 ? 'text-indigo-500' : 'text-blue-500'} />
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-lg font-semibold text-gray-900">{selectedDept.name}</h3>
                            <span className="dp-level-badge">
                              {selectedDept.level === 1 ? '一级部门' : '子部门'}
                            </span>
                            <span className={`dp-status-badge ${selectedDept.status === 'active' ? 'dp-status-badge--active' : 'dp-status-badge--disabled'}`}>
                              {selectedDept.status === 'active' ? '已启用' : '已禁用'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">{selectedDept.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button type="button" className="dp-icon-btn" title="编辑" onClick={() => { setEditing(selectedDept); setShowForm(true); }}>
                          <Edit2 size={14} />
                        </button>
                        <button type="button" className="dp-icon-btn dp-icon-btn--danger" title="删除" onClick={() => handleDelete(selectedDept.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-4 border-t border-gray-100">
                      <DetailItem icon={User} label="负责人" value={selectedDept.director} />
                      <DetailItem icon={Users} label="人员数量" value={`${selectedDept.userCount} 人`} />
                      <DetailItem icon={Phone} label="联系电话" value={selectedDept.phone} />
                      <DetailItem icon={Mail} label="邮箱" value={selectedDept.email} />
                      <DetailItem icon={MapPin} label="部门编码" value={selectedDept.code} />
                      <DetailItem icon={TreePine} label="上级部门" value={selectedDept.parentName || '无（顶级部门）'} />
                    </div>
                  </div>
                </div>

                {/* Department Users */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      <Users size={15} className="text-indigo-500" />
                      部门成员 {DEPT_USERS[selectedDept.id]?.length ?? 0} 人
                    </h4>
                  </div>
                  {(DEPT_USERS[selectedDept.id]?.length ?? 0) > 0 ? (
                    <div className="divide-y divide-gray-50">
                      {DEPT_USERS[selectedDept.id].map((u) => (
                        <div key={u.id} className="flex items-center justify-between px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center">
                              <User size={16} className="text-indigo-500" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{u.name}</p>
                              <p className="text-xs text-gray-400">{u.username} · {u.role}</p>
                            </div>
                          </div>
                          <span className={`bu-status-badge ${u.status === 'active' ? 'bu-status--active' : 'bu-status--disabled'}`}>
                            {u.status === 'active' ? '正常' : '禁用'}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-gray-400 text-sm">
                      <Users size={32} className="mx-auto mb-2 opacity-30" />
                      暂无部门成员
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
                <Building2 size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-base font-medium">请选择部门</p>
                <p className="text-sm mt-1">从左侧组织架构树中选择一个部门查看详情</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function DetailItem({ icon: Icon, label, value }: { icon: typeof User; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon size={14} className="text-gray-400 flex-shrink-0" />
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export default DepartmentShell;
