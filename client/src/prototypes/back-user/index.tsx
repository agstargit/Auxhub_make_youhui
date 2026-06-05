/**
 * @name 后台用户管理
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Edit2, Trash2, X, CheckCircle2, AlertCircle,
  RefreshCw, Search, Download, Upload, ChevronDown,
  ChevronLeft, ChevronRight, User, UserCog, Shield, Building2,
  Lock, Key, Mail, Phone, Save, Filter, FileText,
} from 'lucide-react';
import './style.css';

interface BackUser {
  id: string;
  username: string;
  realName: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  status: 'active' | 'disabled' | 'locked';
  lastLogin: string;
  createdAt: string;
  remark: string;
}

const DEPARTMENTS = ['人才办', '人社局', '商务局', '国企管理中心', '财政局', '系统管理部'];
const ROLES = ['超级管理员', '人才办管理员', '人社局审核员', '商务局操作员', '国企管理员', '财务审核员', '系统审计员'];

const generateUsers = (): BackUser[] => {
  const users: BackUser[] = [];
  const base = [
    { username: 'admin', realName: '系统管理员', email: 'admin@axhub-make.com', phone: '13800138001', department: '系统管理部', role: '超级管理员' },
    { username: 'zhangming', realName: '张明', email: 'zhangming@axhub-make.com', phone: '13800138002', department: '人才办', role: '人才办管理员' },
    { username: 'lifang', realName: '李芳', email: 'lifang@axhub-make.com', phone: '13800138003', department: '人社局', role: '人社局审核员' },
    { username: 'wangqiang', realName: '王强', email: 'wangqiang@axhub-make.com', phone: '13800138004', department: '商务局', role: '商务局操作员' },
    { username: 'zhaoxue', realName: '赵雪', email: 'zhaoxue@axhub-make.com', phone: '13800138005', department: '国企管理中心', role: '国企管理员' },
    { username: 'chenhao', realName: '陈浩', email: 'chenhao@axhub-make.com', phone: '13800138006', department: '财政局', role: '财务审核员' },
    { username: 'sunli', realName: '孙莉', email: 'sunli@axhub-make.com', phone: '13800138007', department: '人社局', role: '人社局审核员' },
    { username: 'zhouwei', realName: '周伟', email: 'zhouwei@axhub-make.com', phone: '13800138008', department: '系统管理部', role: '系统审计员' },
    { username: 'wudi', realName: '吴迪', email: 'wudi@axhub-make.com', phone: '13800138009', department: '商务局', role: '商务局操作员' },
    { username: 'huangli', realName: '黄丽', email: 'huangli@axhub-make.com', phone: '13800138010', department: '人才办', role: '人才办管理员' },
    { username: 'liuting', realName: '刘婷', email: 'liuting@axhub-make.com', phone: '13800138011', department: '国企管理中心', role: '国企管理员' },
    { username: 'yangfan', realName: '杨帆', email: 'yangfan@axhub-make.com', phone: '13800138012', department: '财政局', role: '财务审核员' },
  ];
  base.forEach((b, i) => {
    const d = new Date('2026-01-01');
    d.setDate(d.getDate() + i * 15);
    const lastLogin = new Date('2026-06-01');
    lastLogin.setHours(lastLogin.getHours() - i * 12);
    users.push({
      id: `U${String(2026001 + i).padStart(7, '0')}`,
      ...b,
      status: i === 2 ? 'disabled' : i === 8 ? 'locked' : 'active',
      lastLogin: lastLogin.toISOString().slice(0, 19).replace('T', ' '),
      createdAt: d.toISOString().slice(0, 10),
      remark: '',
    });
  });
  return users;
};

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);
  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div className={`bu-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
        <X size={14} />
      </button>
    </div>
  );
}

function UserFormModal({
  editing,
  onSave,
  onClose,
}: {
  editing: BackUser | null;
  onSave: (user: BackUser) => void;
  onClose: () => void;
}) {
  const [username, setUsername] = useState(editing?.username ?? '');
  const [realName, setRealName] = useState(editing?.realName ?? '');
  const [email, setEmail] = useState(editing?.email ?? '');
  const [phone, setPhone] = useState(editing?.phone ?? '');
  const [department, setDepartment] = useState(editing?.department ?? DEPARTMENTS[0]);
  const [role, setRole] = useState(editing?.role ?? ROLES[1]);
  const [status, setStatus] = useState<'active' | 'disabled' | 'locked'>(editing?.status ?? 'active');
  const [remark, setRemark] = useState(editing?.remark ?? '');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !realName.trim()) return;
    onSave({
      id: editing?.id ?? `U${Date.now()}`,
      username, realName, email, phone, department, role, status,
      lastLogin: editing?.lastLogin ?? '',
      createdAt: editing?.createdAt ?? new Date().toISOString().slice(0, 10),
      remark,
    });
  };

  return (
    <div className="bu-modal-overlay" onClick={onClose}>
      <div className="bu-modal-content bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? '编辑用户' : '新增用户'}</h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">用户名 *</label>
              <input className="bu-input" placeholder="登录用户名" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">真实姓名 *</label>
              <input className="bu-input" placeholder="真实姓名" value={realName} onChange={(e) => setRealName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">邮箱</label>
              <input className="bu-input" type="email" placeholder="email@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">手机号</label>
              <input className="bu-input" placeholder="11 位手机号" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">所属部门</label>
              <select className="bu-input" value={department} onChange={(e) => setDepartment(e.target.value)}>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">角色</label>
              <select className="bu-input" value={role} onChange={(e) => setRole(e.target.value)}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{editing ? '新密码（留空不修改）' : '密码'}</label>
              <input className="bu-input" type="password" placeholder={editing ? '留空则不修改密码' : '设置登录密码'} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">状态</label>
              <select className="bu-input" value={status} onChange={(e) => setStatus(e.target.value as 'active' | 'disabled' | 'locked')}>
                <option value="active">启用</option>
                <option value="disabled">禁用</option>
                <option value="locked">锁定</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
              <textarea className="bu-input" rows={2} placeholder="选填" value={remark} onChange={(e) => setRemark(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" className="bu-btn" onClick={onClose}>取消</button>
            <button type="submit" className="bu-btn bu-btn--primary">
              <Save size={14} />
              {editing ? '保存修改' : '创建用户'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ImportModal({
  onClose,
  onImport,
}: {
  onClose: () => void;
  onImport: (users: Partial<BackUser>[]) => void;
}) {
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setTimeout(() => {
        onImport([
          { username: 'import_user1', realName: '导入用户1', email: 'u1@test.com', phone: '13900000001', department: '人才办', role: '人才办管理员' },
          { username: 'import_user2', realName: '导入用户2', email: 'u2@test.com', phone: '13900000002', department: '人社局', role: '人社局审核员' },
        ]);
      }, 800);
    }
  };

  const handleDownloadTemplate = () => {
    const headers = ['用户名', '真实姓名', '邮箱', '手机号', '所属部门', '角色', '备注'];
    const sample = ['template_user', '示例用户', 'user@example.com', '13800000000', '人才办', '人才办管理员', '示例数据'];
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + sample.join(',') + '\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '用户导入模板.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bu-modal-overlay" onClick={onClose}>
      <div className="bu-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">导入用户</h2>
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
            <button type="button" className="bu-btn" onClick={handleDownloadTemplate}>
              <Download size={14} />
              下载模板
            </button>
          </div>
          <div className="bu-import-zone">
            <Upload size={36} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm font-medium text-gray-600">点击或拖拽文件到此区域</p>
            <p className="text-xs text-gray-400 mt-1">支持 .csv 格式</p>
            {fileName && <p className="text-xs text-indigo-600 mt-2 font-medium">已选择: {fileName}</p>}
            <input type="file" accept=".csv,.xlsx" className="hidden" onChange={handleFileChange} />
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs font-medium text-gray-500 mb-2">导入说明</p>
            <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
              <li>请先下载模板，按模板格式填写数据</li>
              <li>用户名为必填项，不可重复</li>
              <li>部门填写：人才办/人社局/商务局/国企管理中心</li>
              <li>批量导入最大支持 500 条记录</li>
            </ul>
          </div>
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button type="button" className="bu-btn" onClick={onClose}>取消</button>
          <button type="button" className="bu-btn bu-btn--primary" disabled={!fileName}>
            <Upload size={14} />
            导入
          </button>
        </div>
      </div>
    </div>
  );
}

function BackUserShell() {
  const [users, setUsers] = useState<BackUser[]>(generateUsers);
  const [searchText, setSearchText] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState<BackUser | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (deptFilter && u.department !== deptFilter) return false;
      if (roleFilter && u.role !== roleFilter) return false;
      if (statusFilter && u.status !== statusFilter) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!u.username.toLowerCase().includes(q) && !u.realName.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q) && !u.phone.includes(q)) return false;
      }
      return true;
    });
  }, [users, deptFilter, roleFilter, statusFilter, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);
  const resetPage = () => setPage(1);

  const handleSave = (user: BackUser) => {
    if (editing) {
      setUsers((prev) => prev.map((u) => u.id === user.id ? user : u));
      showToast('用户已更新', 'success');
    } else {
      setUsers((prev) => [user, ...prev]);
      showToast('用户已创建', 'success');
    }
    setShowForm(false);
    setEditing(null);
    resetPage();
  };

  const handleDelete = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    showToast('用户已删除', 'success');
  };

  const handleResetPassword = (id: string) => {
    showToast('密码已重置为默认密码 123456', 'success');
  };

  const handleImport = (imported: Partial<BackUser>[]) => {
    const newUsers: BackUser[] = imported.map((r, i) => ({
      id: `U${String(2027000 + i).padStart(7, '0')}`,
      username: r.username ?? '',
      realName: r.realName ?? '',
      email: r.email ?? '',
      phone: r.phone ?? '',
      department: r.department ?? '人才办',
      role: r.role ?? '普通操作员',
      status: 'active',
      lastLogin: '',
      createdAt: new Date().toISOString().slice(0, 10),
      remark: '',
    }));
    setUsers((prev) => [...newUsers, ...prev]);
    setShowImport(false);
    showToast(`成功导入 ${newUsers.length} 个用户`, 'success');
    resetPage();
  };

  const handleExport = () => {
    showToast('导出任务已提交，文件将发送至您的邮箱', 'success');
  };

  const STATUS_LABEL: Record<string, string> = { active: '正常', disabled: '禁用', locked: '锁定' };
  const STATUS_CLASS: Record<string, string> = { active: 'bu-status--active', disabled: 'bu-status--disabled', locked: 'bu-status--locked' };

  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter((u) => u.status === 'active').length,
    disabled: users.filter((u) => u.status === 'disabled').length,
    locked: users.filter((u) => u.status === 'locked').length,
  }), [users]);

  return (
    <div className="bu-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {showForm && (
        <UserFormModal editing={editing} onSave={handleSave} onClose={() => { setShowForm(false); setEditing(null); }} />
      )}
      {showImport && <ImportModal onClose={() => setShowImport(false)} onImport={handleImport} />}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <UserCog size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">后台用户管理</h1>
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
            { label: '用户总数', value: stats.total, icon: User, color: 'text-gray-900', bg: 'bg-white' },
            { label: '正常', value: stats.active, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: '禁用', value: stats.disabled, icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: '锁定', value: stats.locked, icon: Lock, color: 'text-red-600', bg: 'bg-red-50' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`bu-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`bu-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="bu-filter-input" placeholder="搜索用户名 / 姓名 / 邮箱 / 手机号" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={15} className="text-gray-400" />
              <select className="bu-select" value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); resetPage(); }}>
                <option value="">全部部门</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select className="bu-select" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); resetPage(); }}>
                <option value="">全部角色</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <select className="bu-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); resetPage(); }}>
                <option value="">全部状态</option>
                <option value="active">正常</option>
                <option value="disabled">禁用</option>
                <option value="locked">锁定</option>
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="bu-btn" onClick={handleExport}>
              <Download size={14} />
              导出
            </button>
            <button type="button" className="bu-btn" onClick={() => setShowImport(true)}>
              <Upload size={14} />
              导入
            </button>
            <button type="button" className="bu-btn bu-btn--primary" onClick={() => { setEditing(null); setShowForm(true); }}>
              <Plus size={14} />
              新增用户
            </button>
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bu-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>用户名</th>
                  <th>姓名</th>
                  <th>邮箱</th>
                  <th>手机号</th>
                  <th>部门</th>
                  <th>角色</th>
                  <th>状态</th>
                  <th>上次登录</th>
                  <th style={{ width: 180 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无匹配的用户</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((user) => (
                    <tr key={user.id}>
                      <td className="font-mono text-xs font-medium text-gray-900">{user.username}</td>
                      <td className="font-medium text-sm">{user.realName}</td>
                      <td className="text-xs text-gray-500">{user.email}</td>
                      <td className="text-xs font-mono text-gray-500">{user.phone}</td>
                      <td>
                        <span className="bu-dept-tag">{user.department}</span>
                      </td>
                      <td className="text-xs">
                        <span className="bu-role-tag">{user.role}</span>
                      </td>
                      <td>
                        <span className={`bu-status-badge ${STATUS_CLASS[user.status]}`}>
                          {STATUS_LABEL[user.status]}
                        </span>
                      </td>
                      <td className="text-xs text-gray-400 font-mono">{user.lastLogin || '从未登录'}</td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button type="button" className="bu-action-btn" title="编辑" onClick={() => { setEditing(user); setShowForm(true); }}>
                            <Edit2 size={13} />
                          </button>
                          <button type="button" className="bu-action-btn" title="重置密码" onClick={() => handleResetPassword(user.id)}>
                            <Key size={13} />
                          </button>
                          <button type="button" className="bu-action-btn bu-action-btn--danger" title="删除" onClick={() => handleDelete(user.id)}>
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

          {filtered.length > 0 && (
            <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/50">
              <p className="text-sm text-gray-400">共 {filtered.length} 条，第 {safePage}/{totalPages} 页</p>
              <div className="flex items-center gap-1.5">
                <button type="button" className="bu-page-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 7) pageNum = i + 1;
                  else if (safePage <= 4) pageNum = i + 1;
                  else if (safePage >= totalPages - 3) pageNum = totalPages - 6 + i;
                  else pageNum = safePage - 3 + i;
                  return (
                    <button key={pageNum} type="button" className={`bu-page-btn ${safePage === pageNum ? 'bu-page-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="bu-page-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default BackUserShell;
