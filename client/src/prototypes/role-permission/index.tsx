/**
 * @name 角色与权限管理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, Plus, Edit2, Trash2, X, CheckCircle2, AlertCircle,
  RefreshCw, Shield, Users, Building2, Globe, Lock, Key,
  UserCheck, ChevronRight, ChevronDown, Save,
} from 'lucide-react';
import './style.css';

type Department = 'talent_office' | 'hrss' | 'commerce' | 'soe' | 'all';
type DataScope = 'all' | 'dept' | 'self' | 'custom';

interface Permission {
  module: string;
  actions: string[];
}

interface Role {
  id: string;
  name: string;
  code: string;
  department: Department;
  description: string;
  userCount: number;
  status: 'active' | 'disabled';
  dataScope: DataScope;
  customDepts: string[];
  permissions: Permission[];
  createdAt: string;
}

const DEPARTMENT_LABEL: Record<Department, string> = {
  talent_office: '人才办',
  hrss: '人社局',
  commerce: '商务局',
  soe: '国企',
  all: '全部部门',
};

const DATA_SCOPE_LABEL: Record<DataScope, string> = {
  all: '全部数据',
  dept: '本部门数据',
  self: '本人数据',
  custom: '自定义部门',
};

const ALL_MODULES = [
  { module: '人才库管理', actions: ['查看', '新增', '编辑', '删除', '导入', '导出', '认定'] },
  { module: '商户管理', actions: ['查看', '新增', '编辑', '删除', '审核', '导入', '导出'] },
  { module: '补贴管理', actions: ['查看', '新增', '编辑', '删除', '发放', '作废'] },
  { module: '核销管理', actions: ['查看', '审核', '批量审核', '作废'] },
  { module: '对账管理', actions: ['查看', '生成报告', '导出', '差异处理'] },
  { module: '系统管理', actions: ['查看', '新增', '编辑', '删除', '角色管理', '权限分配'] },
  { module: '日志审计', actions: ['查看', '导出'] },
  { module: '统计分析', actions: ['查看', '导出报表'] },
];

const DEPARTMENT_OPTIONS: { value: Department; label: string }[] = [
  { value: 'talent_office', label: '人才办' },
  { value: 'hrss', label: '人社局' },
  { value: 'commerce', label: '商务局' },
  { value: 'soe', label: '国企' },
];

const INITIAL_ROLES: Role[] = [
  {
    id: 'R001', name: '人才办管理员', code: 'TALENT_ADMIN', department: 'talent_office',
    description: '人才办系统管理员，拥有全部模块的管理权限', userCount: 3, status: 'active',
    dataScope: 'all', customDepts: [],
    permissions: ALL_MODULES.map((m) => ({ module: m.module, actions: [...m.actions] })),
    createdAt: '2025-06-01',
  },
  {
    id: 'R002', name: '人社局审核员', code: 'HRSS_REVIEW', department: 'hrss',
    description: '负责人社局相关的人才认定和补贴审核', userCount: 5, status: 'active',
    dataScope: 'dept', customDepts: [],
    permissions: ALL_MODULES.map((m) => {
      if (m.module === '人才库管理') return { module: m.module, actions: ['查看', '编辑', '认定'] };
      if (m.module === '补贴管理') return { module: m.module, actions: ['查看', '编辑', '发放'] };
      if (m.module === '核销管理') return { module: m.module, actions: ['查看', '审核'] };
      return { module: m.module, actions: ['查看'] };
    }),
    createdAt: '2025-06-01',
  },
  {
    id: 'R003', name: '商务局操作员', code: 'COMMERCE_OP', department: 'commerce',
    description: '商务局日常业务操作人员', userCount: 8, status: 'active',
    dataScope: 'dept', customDepts: [],
    permissions: ALL_MODULES.map((m) => {
      if (m.module === '商户管理') return { module: m.module, actions: ['查看', '新增', '编辑', '审核'] };
      if (m.module === '核销管理') return { module: m.module, actions: ['查看'] };
      if (m.module === '对账管理') return { module: m.module, actions: ['查看'] };
      return { module: m.module, actions: ['查看'] };
    }),
    createdAt: '2025-07-15',
  },
  {
    id: 'R004', name: '国企管理员', code: 'SOE_ADMIN', department: 'soe',
    description: '国有企业补贴发放管理', userCount: 4, status: 'active',
    dataScope: 'custom', customDepts: ['soe'],
    permissions: ALL_MODULES.map((m) => {
      if (m.module === '补贴管理') return { module: m.module, actions: ['查看', '新增', '编辑', '发放'] };
      if (m.module === '商户管理') return { module: m.module, actions: ['查看'] };
      if (m.module === '人才库管理') return { module: m.module, actions: ['查看'] };
      return { module: m.module, actions: ['查看'] };
    }),
    createdAt: '2025-08-01',
  },
  {
    id: 'R005', name: '超级管理员', code: 'SUPER_ADMIN', department: 'all',
    description: '系统超级管理员，拥有所有权限', userCount: 2, status: 'active',
    dataScope: 'all', customDepts: [],
    permissions: ALL_MODULES.map((m) => ({ module: m.module, actions: [...m.actions] })),
    createdAt: '2025-01-01',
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
    <div className={`rp-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
        <X size={14} />
      </button>
    </div>
  );
}

function RoleFormModal({
  editing,
  onSave,
  onClose,
}: {
  editing: Role | null;
  onSave: (role: Role) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(editing?.name ?? '');
  const [code, setCode] = useState(editing?.code ?? '');
  const [department, setDepartment] = useState<Department>(editing?.department ?? 'talent_office');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [dataScope, setDataScope] = useState<DataScope>(editing?.dataScope ?? 'dept');
  const [status, setStatus] = useState<'active' | 'disabled'>(editing?.status ?? 'active');
  const [permissions, setPermissions] = useState<Permission[]>(
    editing?.permissions ?? ALL_MODULES.map((m) => ({ module: m.module, actions: ['查看'] }))
  );

  const toggleAction = (module: string, action: string) => {
    setPermissions((prev) =>
      prev.map((p) => {
        if (p.module !== module) return p;
        const has = p.actions.includes(action);
        return {
          ...p,
          actions: has ? p.actions.filter((a) => a !== action) : [...p.actions, action],
        };
      })
    );
  };

  const toggleAllActions = (module: string, checked: boolean) => {
    setPermissions((prev) =>
      prev.map((p) => {
        if (p.module !== module) return p;
        const modDef = ALL_MODULES.find((m) => m.module === module);
        return {
          ...p,
          actions: checked ? [...(modDef?.actions ?? [])] : [],
        };
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) return;
    onSave({
      id: editing?.id ?? `R${Date.now()}`,
      name,
      code,
      department,
      description,
      userCount: editing?.userCount ?? 0,
      status,
      dataScope,
      customDepts: editing?.customDepts ?? [],
      permissions,
      createdAt: editing?.createdAt ?? new Date().toISOString().slice(0, 10),
    });
  };

  const allChecked = (module: string) => {
    const modDef = ALL_MODULES.find((m) => m.module === module);
    if (!modDef) return false;
    const perm = permissions.find((p) => p.module === module);
    return modDef.actions.every((a) => perm?.actions.includes(a));
  };

  return (
    <div className="rp-modal-overlay" onClick={onClose}>
      <div className="rp-modal-content bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑角色' : '新增角色'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">角色名称</label>
              <input className="rp-input" placeholder="例如：人才办管理员" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">角色编码</label>
              <input className="rp-input" placeholder="例如：TALENT_ADMIN" value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">所属部门</label>
              <select className="rp-input" value={department} onChange={(e) => setDepartment(e.target.value as Department)}>
                {DEPARTMENT_OPTIONS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">状态</label>
              <select className="rp-input" value={status} onChange={(e) => setStatus(e.target.value as 'active' | 'disabled')}>
                <option value="active">启用</option>
                <option value="disabled">禁用</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">角色描述</label>
              <textarea className="rp-input" rows={2} placeholder="描述该角色的职责范围" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">数据权限范围</label>
              <div className="flex flex-wrap gap-4">
                {(['all', 'dept', 'self', 'custom'] as DataScope[]).map((scope) => (
                  <label key={scope} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input type="radio" name="dataScope" checked={dataScope === scope} onChange={() => setDataScope(scope)} className="accent-indigo-600" />
                    {DATA_SCOPE_LABEL[scope]}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Shield size={16} className="text-indigo-500" />
              功能权限配置
            </h3>
            <div className="space-y-3">
              {ALL_MODULES.map((mod) => {
                const perm = permissions.find((p) => p.module === mod.module);
                return (
                  <div key={mod.module} className="rp-permission-row">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">{mod.module}</span>
                      <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allChecked(mod.module)}
                          onChange={(e) => toggleAllActions(mod.module, e.target.checked)}
                          className="accent-indigo-600"
                        />
                        全选
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {mod.actions.map((action) => (
                        <label
                          key={action}
                          className={`rp-action-tag ${perm?.actions.includes(action) ? 'rp-action-tag--active' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={perm?.actions.includes(action) ?? false}
                            onChange={() => toggleAction(mod.module, action)}
                            className="hidden"
                          />
                          {action}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="rp-btn" onClick={onClose}>取消</button>
            <button type="submit" className="rp-btn rp-btn--primary">
              <Save size={14} />
              {editing ? '保存修改' : '创建角色'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function RolePermissionShell() {
  const [roles, setRoles] = useState<Role[]>(INITIAL_ROLES);
  const [selectedRole, setSelectedRole] = useState<Role | null>(INITIAL_ROLES[0]);
  const [searchText, setSearchText] = useState('');
  const [deptFilter, setDeptFilter] = useState<Department | ''>('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filteredRoles = useMemo(() => {
    return roles.filter((r) => {
      if (deptFilter && r.department !== deptFilter) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!r.name.toLowerCase().includes(q) && !r.code.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [roles, deptFilter, searchText]);

  const handleSave = (role: Role) => {
    if (editing) {
      setRoles((prev) => prev.map((r) => r.id === role.id ? role : r));
      if (selectedRole?.id === role.id) setSelectedRole(role);
      showToast('角色已更新', 'success');
    } else {
      setRoles((prev) => [...prev, role]);
      showToast('角色已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    setRoles((prev) => prev.filter((r) => r.id !== id));
    if (selectedRole?.id === id) setSelectedRole(null);
    showToast('角色已删除', 'success');
  };

  const handleToggleStatus = (id: string) => {
    setRoles((prev) =>
      prev.map((r) => r.id === id ? { ...r, status: r.status === 'active' ? 'disabled' as const : 'active' as const } : r)
    );
    showToast('状态已更新', 'success');
  };

  return (
    <div className="rp-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showForm && (
        <RoleFormModal
          editing={editing}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">角色与权限管理</h1>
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
            { label: '角色总数', value: roles.length, icon: Shield, color: 'text-gray-900', bg: 'bg-white' },
            { label: '已启用', value: roles.filter((r) => r.status === 'active').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: '已禁用', value: roles.filter((r) => r.status === 'disabled').length, icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: '总计用户', value: roles.reduce((s, r) => s + r.userCount, 0), icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`rp-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`rp-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Main Content: Left - Role List / Right - Permission Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Role List */}
          <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-900">角色列表</h3>
                <button
                  type="button"
                  className="rp-btn rp-btn--primary rp-btn--sm"
                  onClick={() => { setEditing(null); setShowForm(true); }}
                >
                  <Plus size={13} />
                  新增
                </button>
              </div>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input className="rp-filter-input" placeholder="搜索角色名称/编码" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
              </div>
            </div>
            <div className="divide-y divide-gray-50 max-h-[600px] overflow-y-auto">
              {filteredRoles.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-sm">暂无匹配角色</div>
              ) : (
                filteredRoles.map((role) => (
                  <div
                    key={role.id}
                    className={`rp-role-item ${selectedRole?.id === role.id ? 'rp-role-item--active' : ''}`}
                    onClick={() => setSelectedRole(role)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield size={16} className={role.status === 'active' ? 'text-indigo-500' : 'text-gray-300'} />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{role.name}</p>
                          <p className="text-xs text-gray-400">{role.code}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className={`w-2 h-2 rounded-full ${role.status === 'active' ? 'bg-emerald-400' : 'bg-gray-300'}`} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="rp-dept-tag">{DEPARTMENT_LABEL[role.department]}</span>
                      <span className="text-xs text-gray-400">{role.userCount} 人</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Permission Details */}
          <div className="lg:col-span-2">
            {selectedRole ? (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {/* Role Header */}
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900">{selectedRole.name}</h3>
                        <span className={`rp-status-badge ${selectedRole.status === 'active' ? 'rp-status-badge--active' : 'rp-status-badge--disabled'}`}>
                          {selectedRole.status === 'active' ? '已启用' : '已禁用'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{selectedRole.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="rp-btn rp-btn--sm"
                        onClick={() => handleToggleStatus(selectedRole.id)}
                      >
                        <Lock size={13} />
                        {selectedRole.status === 'active' ? '禁用' : '启用'}
                      </button>
                      <button
                        type="button"
                        className="rp-btn rp-btn--sm"
                        onClick={() => { setEditing(selectedRole); setShowForm(true); }}
                      >
                        <Edit2 size={13} />
                        编辑
                      </button>
                      <button
                        type="button"
                        className="rp-btn rp-btn--sm rp-btn--danger"
                        onClick={() => handleDelete(selectedRole.id)}
                      >
                        <Trash2 size={13} />
                        删除
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Building2 size={14} />
                      所属部门：{DEPARTMENT_LABEL[selectedRole.department]}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={14} />
                      关联用户：{selectedRole.userCount} 人
                    </span>
                    <span className="flex items-center gap-1">
                      <Globe size={14} />
                      数据权限：{DATA_SCOPE_LABEL[selectedRole.dataScope]}
                    </span>
                    <span className="flex items-center gap-1">
                      <Key size={14} />
                      角色编码：{selectedRole.code}
                    </span>
                  </div>
                </div>

                {/* Permissions Tree */}
                <div className="p-5">
                  <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Shield size={15} className="text-indigo-500" />
                    功能权限详情
                  </h4>
                  <div className="space-y-3">
                    {selectedRole.permissions.map((perm) => {
                      const modDef = ALL_MODULES.find((m) => m.module === perm.module);
                      const hasAll = modDef?.actions.every((a) => perm.actions.includes(a));
                      return (
                        <div key={perm.module} className="rp-permission-detail-row">
                          <div className="flex items-center gap-2 mb-1.5">
                            <div className={`w-2 h-2 rounded-full ${hasAll ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                            <span className="text-sm font-medium text-gray-700">{perm.module}</span>
                            <span className="text-xs text-gray-400">
                              {perm.actions.length}/{modDef?.actions.length ?? 0} 项权限
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 ml-4">
                            {modDef?.actions.map((action) => (
                              <span
                                key={action}
                                className={`rp-perm-tag ${perm.actions.includes(action) ? 'rp-perm-tag--granted' : 'rp-perm-tag--denied'}`}
                              >
                                {perm.actions.includes(action) ? <CheckCircle2 size={11} /> : <X size={11} />}
                                {action}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
                <Shield size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-base font-medium">请选择一个角色</p>
                <p className="text-sm mt-1">从左侧角色列表中选择以查看详细权限配置</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default RolePermissionShell;
