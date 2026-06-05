/**
 * @name 商户移动端
 */

import React, { useState } from 'react';
import {
  Home, Scan, BarChart3, User, Store, QrCode, Upload, ClipboardList,
  CheckCircle, AlertCircle, Clock, TrendingUp, DollarSign, Users,
  ShoppingCart, Settings, Bell, HelpCircle, LogOut, ChevronRight,
  ChevronLeft, Camera, FileText, Download, Filter, Calendar,
  ArrowRight, X, CreditCard, Building2, BadgeCheck, Megaphone,
  BookOpen, WifiOff, RefreshCw, ChevronDown, CircleAlert,
} from 'lucide-react';
import './style.css';

type MainTab = 'home' | 'verify' | 'stats' | 'profile';
type VerifyView = 'menu' | 'scanner' | 'scan-result' | 'scan-fail' | 'batch-apply' | 'batch-progress' | 'offline-hint';
type StatsPeriod = 'daily' | 'monthly';

interface RecordItem {
  id: string;
  name: string;
  amount: number;
  date: string;
  type: '线下核销' | '批量核销';
  status: 'success' | 'pending' | 'fail';
}

interface BatchItem {
  id: string;
  title: string;
  date: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
}

const RECORDS: RecordItem[] = [
  { id: '1', name: '张明', amount: 150, date: '2026-06-04 14:30', type: '线下核销', status: 'success' },
  { id: '2', name: '李华', amount: 200, date: '2026-06-04 11:20', type: '线下核销', status: 'success' },
  { id: '3', name: '王芳', amount: 180, date: '2026-06-04 09:15', type: '线下核销', status: 'success' },
  { id: '4', name: '陈磊', amount: 500, date: '2026-06-03 16:45', type: '批量核销', status: 'pending' },
  { id: '5', name: '赵静', amount: 300, date: '2026-06-03 14:00', type: '线下核销', status: 'fail' },
  { id: '6', name: '刘洋', amount: 120, date: '2026-06-03 10:30', type: '线下核销', status: 'success' },
];

const BATCH_ITEMS: BatchItem[] = [
  { id: 'b1', title: '6月第一批人才补贴批量核销', date: '2026-06-03', amount: 15000, status: 'approved' },
  { id: 'b2', title: '5月第三批人才补贴批量核销', date: '2026-05-28', amount: 12000, status: 'pending' },
  { id: 'b3', title: '5月第二批人才补贴批量核销', date: '2026-05-20', amount: 8800, status: 'rejected' },
  { id: 'b4', title: '5月第一批人才补贴批量核销', date: '2026-05-10', amount: 20000, status: 'approved' },
];

const CHART_DATA = [
  { label: '周一', value: 12 },
  { label: '周二', value: 18 },
  { label: '周三', value: 15 },
  { label: '周四', value: 22 },
  { label: '周五', value: 28 },
  { label: '周六', value: 8 },
  { label: '周日', value: 5 },
];

const NOTIFICATIONS_COUNT = 3;

function HomeTab({ onNavigate }: { onNavigate: (view: VerifyView) => void }) {
  return (
    <div className="mm-tab-content">
      <div className="mm-store-card">
        <div className="mm-store-top">
          <div className="mm-store-avatar">
            <Store size={26} />
          </div>
          <div className="mm-store-info">
            <div className="mm-store-name">贾汪区惠民超市</div>
            <div className="mm-store-desc">徐州市贾汪区 · 商业街店</div>
            <div className="mm-store-tag">
              <BadgeCheck size={12} />
              已认证商户
            </div>
          </div>
        </div>
      </div>

      <div className="mm-quick-stats">
        <div className="mm-quick-stat">
          <span className="mm-quick-stat-value">36</span>
          <span className="mm-quick-stat-label">今日核销</span>
        </div>
        <div className="mm-quick-stat">
          <span className="mm-quick-stat-value">¥4,280</span>
          <span className="mm-quick-stat-label">今日金额</span>
        </div>
        <div className="mm-quick-stat">
          <span className="mm-quick-stat-value">28</span>
          <span className="mm-quick-stat-label">服务人次</span>
        </div>
      </div>

      <section className="mm-section">
        <h3 className="mm-section-title">快速操作</h3>
        <div className="mm-actions-grid">
          <button type="button" className="mm-action-card" onClick={() => onNavigate('scanner')}>
            <div className="mm-action-icon mm-action-icon--teal">
              <QrCode size={22} />
            </div>
            <div className="mm-action-info">
              <div className="mm-action-label">扫码核销</div>
              <div className="mm-action-desc">扫描人才专属二维码</div>
            </div>
          </button>
          <button type="button" className="mm-action-card" onClick={() => onNavigate('batch-apply')}>
            <div className="mm-action-icon mm-action-icon--blue">
              <Upload size={22} />
            </div>
            <div className="mm-action-info">
              <div className="mm-action-label">批量核销</div>
              <div className="mm-action-desc">大额固定消费申请</div>
            </div>
          </button>
          <button type="button" className="mm-action-card">
            <div className="mm-action-icon mm-action-icon--amber">
              <ClipboardList size={22} />
            </div>
            <div className="mm-action-info">
              <div className="mm-action-label">核销记录</div>
              <div className="mm-action-desc">查询所有核销记录</div>
            </div>
          </button>
          <button type="button" className="mm-action-card">
            <div className="mm-action-icon mm-action-icon--purple">
              <BarChart3 size={22} />
            </div>
            <div className="mm-action-info">
              <div className="mm-action-label">数据统计</div>
              <div className="mm-action-desc">查看经营数据报表</div>
            </div>
          </button>
        </div>
      </section>

      <div className="mm-pending-card">
        <div className="mm-pending-icon">
          <CircleAlert size={20} className="text-amber-500" />
        </div>
        <div className="mm-pending-content">
          <div className="mm-pending-title">审核进度提醒</div>
          <div className="mm-pending-desc">结算账户变更申请正在审核中，预计1-2个工作日</div>
        </div>
        <button type="button" className="mm-pending-action">查看</button>
      </div>

      <section className="mm-section">
        <div className="mm-section-header">
          <h3 className="mm-section-title">
            <Clock size={16} className="text-teal-500" />
            最近核销
          </h3>
          <button type="button" className="mm-section-more">
            查看全部
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="mm-record-list">
          {RECORDS.slice(0, 3).map((r) => (
            <div key={r.id} className="mm-record-item">
              <div className={`mm-record-icon mm-record-icon--${r.status}`} />
              <div className="mm-record-content">
                <div className="mm-record-title">{r.name}</div>
                <div className="mm-record-meta">{r.date}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="mm-record-amount">-¥{r.amount}</div>
                <div className="mm-record-type">{r.type}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mm-section" style={{ paddingBottom: 16 }}>
        <h3 className="mm-section-title">
          <Megaphone size={16} className="text-amber-500" />
          平台公告
        </h3>
        <div className="mm-record-list">
          {[
            { title: '关于2026年6月补贴资金到账通知', date: '2026-06-03' },
            { title: '商户结算账户信息维护提醒', date: '2026-06-01' },
            { title: '月度对账差异处理截止通知', date: '2026-05-28' },
          ].map((item, i) => (
            <button key={i} type="button" className="mm-record-item" style={{ cursor: 'pointer', width: '100%', border: 'none', textAlign: 'left', background: 'none' }}>
              <div className="mm-record-content">
                <div className="mm-record-title">{item.title}</div>
                <div className="mm-record-meta">{item.date}</div>
              </div>
              <ChevronRight size={14} className="text-gray-300 shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function VerifyMenu({ onNavigate }: { onNavigate: (view: VerifyView) => void }) {
  return (
    <div className="mm-verify-menu">
      <button type="button" className="mm-verify-menu-card" onClick={() => onNavigate('scanner')}>
        <div className="mm-verify-menu-icon" style={{ background: '#ccfbf1', color: '#0d9488' }}>
          <QrCode size={26} />
        </div>
        <div className="mm-verify-menu-info">
          <div className="mm-verify-menu-label">扫码核销</div>
          <div className="mm-verify-menu-desc">扫描人才专属二维码，自动校验并完成扣减</div>
        </div>
        <ChevronRight size={18} className="mm-verify-menu-arrow" />
      </button>

      <button type="button" className="mm-verify-menu-card" onClick={() => onNavigate('batch-apply')}>
        <div className="mm-verify-menu-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>
          <Upload size={26} />
        </div>
        <div className="mm-verify-menu-info">
          <div className="mm-verify-menu-label">批量核销申请</div>
          <div className="mm-verify-menu-desc">上传凭证、人才确认信息，在线提交批量核销申请</div>
        </div>
        <ChevronRight size={18} className="mm-verify-menu-arrow" />
      </button>

      <button type="button" className="mm-verify-menu-card" onClick={() => onNavigate('batch-progress')}>
        <div className="mm-verify-menu-icon" style={{ background: '#ede9fe', color: '#7c3aed' }}>
          <ClipboardList size={26} />
        </div>
        <div className="mm-verify-menu-info">
          <div className="mm-verify-menu-label">批量核销进度</div>
          <div className="mm-verify-menu-desc">查看申请审核状态，驳回可重新提交</div>
        </div>
        <ChevronRight size={18} className="mm-verify-menu-arrow" />
      </button>

      <button type="button" className="mm-verify-menu-card" onClick={() => onNavigate('offline-hint')}>
        <div className="mm-verify-menu-icon" style={{ background: '#f0f9ff', color: '#0284c7' }}>
          <WifiOff size={26} />
        </div>
        <div className="mm-verify-menu-info">
          <div className="mm-verify-menu-label">离线核销</div>
          <div className="mm-verify-menu-desc">网络中断时缓存核销请求，恢复后自动同步</div>
        </div>
        <ChevronRight size={18} className="mm-verify-menu-arrow" />
      </button>

      <div className="mm-verify-offline-hint">
        <RefreshCw size={14} />
        当前网络状态：在线 · 已缓存 0 条待同步记录
      </div>
    </div>
  );
}

function ScannerView({ onBack, onResult }: { onBack: () => void; onResult: (success: boolean) => void }) {
  const [code, setCode] = useState('');

  const handleVerify = () => {
    if (!code.trim()) return;
    onResult(true);
  };

  return (
    <div>
      <div className="mm-verify-sub-header">
        <button type="button" className="mm-verify-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="mm-verify-sub-title">扫码核销</span>
      </div>
      <div className="mm-scanner-wrap">
        <div className="mm-scanner-frame">
          <div className="mm-scanner-corner-bl" />
          <div className="mm-scanner-corner-br" />
          <div className="mm-scanner-line" />
          <QrCode size={64} className="mm-scanner-icon" />
        </div>
        <div className="mm-scanner-tip">将人才专属二维码置于框内自动扫描</div>
        <div className="mm-scanner-subtip">或手动输入核销码</div>
        <div className="mm-scanner-input-area">
          <input
            className="mm-scanner-input"
            placeholder="请输入核销码 / 人才编号"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button type="button" className="mm-scanner-btn" onClick={handleVerify}>
            确认核销
          </button>
        </div>
      </div>
    </div>
  );
}

function ScanResultView({ success, onBack, onDone }: { success: boolean; onBack: () => void; onDone: () => void }) {
  return (
    <div>
      <div className="mm-verify-sub-header">
        <button type="button" className="mm-verify-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="mm-verify-sub-title">核销结果</span>
      </div>
      <div className="mm-result-wrap">
        <div className={`mm-result-icon-wrap ${success ? 'mm-result-icon-wrap--success' : 'mm-result-icon-wrap--fail'}`}>
          {success
            ? <CheckCircle size={36} className="text-emerald-500" />
            : <X size={36} className="text-red-500" />
          }
        </div>
        <div className={`mm-result-status ${success ? 'mm-result-status--success' : 'mm-result-status--fail'}`}>
          {success ? '核销成功' : '核销失败'}
        </div>
        <div className="mm-result-sub">
          {success ? '已成功完成核销扣减' : '核销校验未通过，请检查后重试'}
        </div>

        {success ? (
          <div className="mm-result-card">
            <div className="mm-result-row">
              <span className="mm-result-label">人才姓名</span>
              <span className="mm-result-value">张明</span>
            </div>
            <div className="mm-result-row">
              <span className="mm-result-label">本次扣减</span>
              <span className="mm-result-value mm-result-value--highlight">¥150.00</span>
            </div>
            <div className="mm-result-row">
              <span className="mm-result-label">剩余额度</span>
              <span className="mm-result-value">¥2,850.00</span>
            </div>
            <div className="mm-result-row">
              <span className="mm-result-label">剩余订单金额</span>
              <span className="mm-result-value">¥1,350.00</span>
            </div>
            <div className="mm-result-row">
              <span className="mm-result-label">核销时间</span>
              <span className="mm-result-value">2026-06-04 14:30:25</span>
            </div>
          </div>
        ) : (
          <div className="mm-result-card">
            <div className="mm-result-row">
              <span className="mm-result-label">失败原因</span>
              <span className="mm-result-value mm-result-value--fail-text">人才补贴额度不足</span>
            </div>
            <div className="mm-result-row">
              <span className="mm-result-label">人才姓名</span>
              <span className="mm-result-value">赵静</span>
            </div>
            <div className="mm-result-row">
              <span className="mm-result-label">当前额度</span>
              <span className="mm-result-value">¥80.00</span>
            </div>
            <div className="mm-result-row">
              <span className="mm-result-label">申请扣减</span>
              <span className="mm-result-value">¥300.00</span>
            </div>
          </div>
        )}

        <div className="mm-result-actions">
          <button type="button" className="mm-result-btn mm-result-btn--secondary" onClick={onDone}>
            返回首页
          </button>
          {success ? (
            <button type="button" className="mm-result-btn mm-result-btn--primary" onClick={() => onBack()}>
              继续核销
            </button>
          ) : (
            <button type="button" className="mm-result-btn mm-result-btn--primary" onClick={() => onBack()}>
              重新扫码
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function BatchApplyView({ onBack }: { onBack: () => void }) {
  const [files, setFiles] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const handleAddFile = () => {
    setFiles((prev) => [...prev, `凭证${prev.length + 1}.pdf`]);
  };

  const handleRemoveFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div>
        <div className="mm-verify-sub-header">
          <button type="button" className="mm-verify-back" onClick={onBack}>
            <ChevronLeft size={18} />
            返回
          </button>
          <span className="mm-verify-sub-title">提交成功</span>
        </div>
        <div className="mm-result-wrap">
          <div className="mm-result-icon-wrap mm-result-icon-wrap--success">
            <CheckCircle size={36} className="text-emerald-500" />
          </div>
          <div className="mm-result-status mm-result-status--success">申请已提交</div>
          <div className="mm-result-sub">批量核销申请已提交成功，请等待审核</div>
          <div className="mm-result-card">
            <div className="mm-result-row">
              <span className="mm-result-label">申请单号</span>
              <span className="mm-result-value">PL20260604001</span>
            </div>
            <div className="mm-result-row">
              <span className="mm-result-label">申请金额</span>
              <span className="mm-result-value mm-result-value--highlight">¥12,500.00</span>
            </div>
            <div className="mm-result-row">
              <span className="mm-result-label">涉及人才</span>
              <span className="mm-result-value">15 人</span>
            </div>
            <div className="mm-result-row">
              <span className="mm-result-label">预计审核</span>
              <span className="mm-result-value">1-2 个工作日</span>
            </div>
          </div>
          <div className="mm-result-actions" style={{ flexDirection: 'column', gap: 10 }}>
            <button type="button" className="mm-result-btn mm-result-btn--primary" onClick={onBack}>
              完成
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mm-verify-sub-header">
        <button type="button" className="mm-verify-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="mm-verify-sub-title">批量核销申请</span>
      </div>
      <div className="mm-batch-form">
        <div className="mm-batch-field">
          <label className="mm-batch-label">申请批次名称</label>
          <input className="mm-batch-input" placeholder="例：2026年6月第一批" defaultValue="2026年6月第二批" />
        </div>

        <div className="mm-batch-field">
          <label className="mm-batch-label">所属补贴场景</label>
          <div style={{ position: 'relative' }}>
            <input className="mm-batch-input" placeholder="请选择补贴场景" defaultValue="人才购房补贴" readOnly />
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        <div className="mm-batch-field">
          <label className="mm-batch-label">申请总金额（元）</label>
          <input className="mm-batch-input" placeholder="输入申请总金额" defaultValue="12500" />
        </div>

        <div className="mm-batch-field">
          <label className="mm-batch-label">涉及人才人数</label>
          <input className="mm-batch-input" placeholder="输入人才人数" defaultValue="15" />
        </div>

        <div className="mm-batch-field">
          <label className="mm-batch-label">申请说明</label>
          <textarea className="mm-batch-textarea" placeholder="请详细描述批量核销的原因和依据" defaultValue="2026年6月第二批人才购房补贴，共15人，明细见附件。" />
        </div>

        <div className="mm-batch-field">
          <label className="mm-batch-label">上传凭证材料</label>
          {files.length > 0 && (
            <div className="mm-batch-file-list">
              {files.map((f, i) => (
                <div key={i} className="mm-batch-file-item">
                  <FileText size={14} className="text-blue-500" />
                  <span style={{ flex: 1 }}>{f}</span>
                  <button type="button" onClick={() => handleRemoveFile(i)} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 2 }}>
                    <X size={14} className="text-gray-400" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <button type="button" className="mm-batch-upload" onClick={handleAddFile}>
            <Camera size={18} />
            点击上传凭证文件
          </button>
          <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>支持格式：PDF、JPG、PNG，最多10个文件</div>
        </div>

        <div className="mm-batch-field">
          <label className="mm-batch-label">人才确认信息</label>
          <textarea className="mm-batch-textarea" placeholder="填写人才确认信息，或上传人才签字确认表" defaultValue="已取得15位人才签字确认，确认表见附件。" />
        </div>

        <button type="button" className="mm-batch-submit" onClick={handleSubmit}>
          提交批量核销申请
        </button>
      </div>
    </div>
  );
}

function BatchProgressView({ onBack }: { onBack: () => void }) {
  return (
    <div>
      <div className="mm-verify-sub-header">
        <button type="button" className="mm-verify-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="mm-verify-sub-title">批量核销进度</span>
      </div>
      <div className="mm-progress-list">
        {BATCH_ITEMS.map((item) => (
          <div key={item.id} className="mm-progress-card">
            <div className={`mm-progress-icon-wrap mm-progress-icon-wrap--${item.status}`}>
              {item.status === 'approved' && <CheckCircle size={20} className="text-emerald-600" />}
              {item.status === 'pending' && <Clock size={20} className="text-amber-600" />}
              {item.status === 'rejected' && <X size={20} className="text-red-600" />}
            </div>
            <div className="mm-progress-info">
              <div className="mm-progress-title">{item.title}</div>
              <div className="mm-progress-meta">{item.date} · ¥{item.amount.toLocaleString()}</div>
            </div>
            <div className={`mm-progress-badge mm-progress-badge--${item.status}`}>
              {item.status === 'approved' && '已通过'}
              {item.status === 'pending' && '待审核'}
              {item.status === 'rejected' && '已驳回'}
            </div>
          </div>
        ))}
      </div>
      {BATCH_ITEMS.filter((i) => i.status === 'rejected').length > 0 && (
        <div style={{ padding: '0 16px 16px' }}>
          <div className="mm-pending-card" style={{ background: '#fef2f2', borderColor: '#fca5a5' }}>
            <div className="mm-pending-icon">
              <AlertCircle size={18} className="text-red-500" />
            </div>
            <div className="mm-pending-content">
              <div className="mm-pending-title" style={{ color: '#991b1b' }}>有申请被驳回</div>
              <div className="mm-pending-desc" style={{ color: '#b91c1c' }}>「5月第二批」已被驳回，请查看原因并修改后重新提交</div>
            </div>
            <button type="button" className="mm-pending-action" style={{ background: '#ef4444' }}>修改</button>
          </div>
        </div>
      )}
    </div>
  );
}

function OfflineHintView({ onBack }: { onBack: () => void }) {
  return (
    <div>
      <div className="mm-verify-sub-header">
        <button type="button" className="mm-verify-back" onClick={onBack}>
          <ChevronLeft size={18} />
          返回
        </button>
        <span className="mm-verify-sub-title">离线核销</span>
      </div>
      <div style={{ padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#f0fdfa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <WifiOff size={36} className="text-teal-500" />
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#1f2937' }}>离线核销模式</div>
        <div style={{ fontSize: 13, color: '#6b7280', textAlign: 'center', lineHeight: 1.6, maxWidth: 300 }}>
          当网络中断时，核销请求将自动缓存到本地设备，恢复网络连接后自动同步上传至服务器。
        </div>
        <div style={{ width: '100%', background: '#fff', borderRadius: 12, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div className="mm-result-row">
            <span className="mm-result-label">网络状态</span>
            <span className="mm-result-value" style={{ color: '#10b981' }}>在线</span>
          </div>
          <div className="mm-result-row">
            <span className="mm-result-label">缓存记录</span>
            <span className="mm-result-value">0 条</span>
          </div>
          <div className="mm-result-row">
            <span className="mm-result-label">自动同步</span>
            <span className="mm-result-value">已开启</span>
          </div>
        </div>
        <div style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center' }}>
          离线状态下核销功能正常可用，网络恢复后自动同步
        </div>
      </div>
    </div>
  );
}

function VerifyTab() {
  const [verifyView, setVerifyView] = useState<VerifyView>('menu');

  switch (verifyView) {
    case 'menu':
      return <VerifyMenu onNavigate={setVerifyView} />;
    case 'scanner':
      return <ScannerView onBack={() => setVerifyView('menu')} onResult={(success) => setVerifyView(success ? 'scan-result' : 'scan-fail')} />;
    case 'scan-result':
    case 'scan-fail':
      return <ScanResultView success={verifyView === 'scan-result'} onBack={() => setVerifyView('scanner')} onDone={() => setVerifyView('menu')} />;
    case 'batch-apply':
      return <BatchApplyView onBack={() => setVerifyView('menu')} />;
    case 'batch-progress':
      return <BatchProgressView onBack={() => setVerifyView('menu')} />;
    case 'offline-hint':
      return <OfflineHintView onBack={() => setVerifyView('menu')} />;
    default:
      return <VerifyMenu onNavigate={setVerifyView} />;
  }
}

function StatsTab() {
  const [period, setPeriod] = useState<StatsPeriod>('daily');

  return (
    <div className="mm-tab-content">
      <div className="mm-stats-period">
        <button
          type="button"
          className={`mm-stats-period-btn ${period === 'daily' ? 'mm-stats-period-btn--active' : ''}`}
          onClick={() => setPeriod('daily')}
        >
          按日
        </button>
        <button
          type="button"
          className={`mm-stats-period-btn ${period === 'monthly' ? 'mm-stats-period-btn--active' : ''}`}
          onClick={() => setPeriod('monthly')}
        >
          按月
        </button>
      </div>

      <div className="mm-stats-metrics">
        <div className="mm-stats-metric-card">
          <div className="mm-stats-metric-header">
            <DollarSign size={14} />
            核销金额
          </div>
          <div className="mm-stats-metric-value">¥4,280</div>
          <div className="mm-stats-metric-change">↑ 12.5% 较昨日</div>
        </div>
        <div className="mm-stats-metric-card">
          <div className="mm-stats-metric-header">
            <ShoppingCart size={14} />
            核销笔数
          </div>
          <div className="mm-stats-metric-value">36</div>
          <div className="mm-stats-metric-change">↑ 8.3% 较昨日</div>
        </div>
        <div className="mm-stats-metric-card">
          <div className="mm-stats-metric-header">
            <Users size={14} />
            服务人次
          </div>
          <div className="mm-stats-metric-value">28</div>
          <div className="mm-stats-metric-change">↑ 5.1% 较昨日</div>
        </div>
        <div className="mm-stats-metric-card">
          <div className="mm-stats-metric-header">
            <TrendingUp size={14} />
            本月累计
          </div>
          <div className="mm-stats-metric-value">¥86,500</div>
          <div className="mm-stats-metric-change">↑ 15.2% 较上月同期</div>
        </div>
      </div>

      <div className="mm-stats-chart">
        <div className="mm-stats-chart-title">本周核销趋势</div>
        <div className="mm-chart-bars">
          {CHART_DATA.map((d) => {
            const height = Math.max(4, (d.value / 28) * 100);
            return (
              <div key={d.label} className="mm-chart-col">
                <span className="mm-chart-value">{d.value}</span>
                <div className="mm-chart-bar" style={{ height: `${height}%` }} />
                <span className="mm-chart-label">{d.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mm-stats-records">
        <div className="mm-stats-records-header">
          <div className="mm-stats-records-title">核销记录</div>
          <div className="mm-stats-records-actions">
            <button type="button" className="mm-stats-filter-btn">
              <Filter size={14} />
              筛选
            </button>
            <button type="button" className="mm-stats-export-btn">
              <Download size={14} />
              导出
            </button>
          </div>
        </div>
        <div className="mm-record-list">
          {RECORDS.map((r) => (
            <div key={r.id} className="mm-record-item">
              <div className={`mm-record-icon mm-record-icon--${r.status}`} />
              <div className="mm-record-content">
                <div className="mm-record-title">{r.name}</div>
                <div className="mm-record-meta">{r.date} · {r.type}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="mm-record-amount">-¥{r.amount}</div>
                <div className="mm-record-type">
                  {r.status === 'success' && '已完成'}
                  {r.status === 'pending' && '处理中'}
                  {r.status === 'fail' && '失败'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileTab() {
  return (
    <div className="mm-profile-tab">
      <div className="mm-profile-header-card">
        <div className="mm-profile-avatar">惠</div>
        <div className="mm-profile-info">
          <div className="mm-profile-name">惠民超市</div>
          <div className="mm-profile-role">贾汪区 · 已认证商户</div>
          <div className="mm-profile-id">商户编号：M2024001234</div>
        </div>
      </div>

      <div className="mm-profile-menu-group">
        <button type="button" className="mm-profile-menu-item">
          <div className="mm-profile-menu-left">
            <div className="mm-profile-menu-icon" style={{ background: '#e0f2fe' }}>
              <Building2 size={16} className="text-sky-600" />
            </div>
            <span className="mm-profile-menu-label">店铺信息</span>
          </div>
          <div className="mm-profile-menu-right">
            <ChevronRight size={16} className="mm-profile-menu-arrow" />
          </div>
        </button>
        <button type="button" className="mm-profile-menu-item">
          <div className="mm-profile-menu-left">
            <div className="mm-profile-menu-icon" style={{ background: '#d1fae5' }}>
              <CreditCard size={16} className="text-emerald-600" />
            </div>
            <span className="mm-profile-menu-label">结算账户</span>
          </div>
          <div className="mm-profile-menu-right">
            <ChevronRight size={16} className="mm-profile-menu-arrow" />
          </div>
        </button>
        <button type="button" className="mm-profile-menu-item">
          <div className="mm-profile-menu-left">
            <div className="mm-profile-menu-icon" style={{ background: '#fef3c7' }}>
              <BadgeCheck size={16} className="text-amber-600" />
            </div>
            <span className="mm-profile-menu-label">认证信息</span>
          </div>
          <div className="mm-profile-menu-right">
            <ChevronRight size={16} className="mm-profile-menu-arrow" />
          </div>
        </button>
      </div>

      <div className="mm-profile-menu-group">
        <button type="button" className="mm-profile-menu-item">
          <div className="mm-profile-menu-left">
            <div className="mm-profile-menu-icon" style={{ background: '#fce7f3' }}>
              <Bell size={16} className="text-pink-600" />
            </div>
            <span className="mm-profile-menu-label">通知中心</span>
          </div>
          <div className="mm-profile-menu-right">
            <span className="mm-profile-menu-tag">{NOTIFICATIONS_COUNT}</span>
            <ChevronRight size={16} className="mm-profile-menu-arrow" />
          </div>
        </button>
        <button type="button" className="mm-profile-menu-item">
          <div className="mm-profile-menu-left">
            <div className="mm-profile-menu-icon" style={{ background: '#ede9fe' }}>
              <HelpCircle size={16} className="text-violet-600" />
            </div>
            <span className="mm-profile-menu-label">帮助中心</span>
          </div>
          <div className="mm-profile-menu-right">
            <ChevronRight size={16} className="mm-profile-menu-arrow" />
          </div>
        </button>
        <button type="button" className="mm-profile-menu-item">
          <div className="mm-profile-menu-left">
            <div className="mm-profile-menu-icon" style={{ background: '#e0e7ff' }}>
              <BookOpen size={16} className="text-indigo-600" />
            </div>
            <span className="mm-profile-menu-label">政策说明</span>
          </div>
          <div className="mm-profile-menu-right">
            <ChevronRight size={16} className="mm-profile-menu-arrow" />
          </div>
        </button>
        <button type="button" className="mm-profile-menu-item">
          <div className="mm-profile-menu-left">
            <div className="mm-profile-menu-icon" style={{ background: '#f3f4f6' }}>
              <Settings size={16} className="text-gray-600" />
            </div>
            <span className="mm-profile-menu-label">设置</span>
          </div>
          <div className="mm-profile-menu-right">
            <ChevronRight size={16} className="mm-profile-menu-arrow" />
          </div>
        </button>
      </div>

      <button type="button" className="mm-profile-logout">
        退出登录
      </button>
    </div>
  );
}

function MerchantMobileShell() {
  const [activeTab, setActiveTab] = useState<MainTab>('home');

  const tabs: { key: MainTab; label: string; icon: typeof Home }[] = [
    { key: 'home', label: '首页', icon: Home },
    { key: 'verify', label: '核销', icon: Scan },
    { key: 'stats', label: '统计', icon: BarChart3 },
    { key: 'profile', label: '我的', icon: User },
  ];

  const handleCheckNotifications = () => {
    window.location.href = '/prototypes/notification-center/';
  };

  return (
    <div className="mm-shell">
      <header className="mm-header">
        <div className="mm-header-left">
          <Store size={16} className="opacity-80 shrink-0" />
          <span className="mm-header-store">惠民超市</span>
          <span className="mm-header-status">营业中</span>
        </div>
        <div className="mm-header-right">
          <button type="button" className="mm-header-btn" onClick={handleCheckNotifications}>
            <Bell size={18} />
            {NOTIFICATIONS_COUNT > 0 && <span className="mm-header-badge">{NOTIFICATIONS_COUNT}</span>}
          </button>
        </div>
      </header>

      <main className="mm-main">
        {activeTab === 'home' && <HomeTab onNavigate={() => setActiveTab('verify')} />}
        {activeTab === 'verify' && <VerifyTab />}
        {activeTab === 'stats' && <StatsTab />}
        {activeTab === 'profile' && <ProfileTab />}
      </main>

      <nav className="mm-tab-bar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              className={`mm-tab-item ${isActive ? 'mm-tab-item--active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <Icon size={20} />
              <span className="mm-tab-label">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default MerchantMobileShell;
