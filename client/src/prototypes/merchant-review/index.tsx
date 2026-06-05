/**
 * @name 商户申报审核
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, ChevronLeft, ChevronRight, X, CheckCircle2, AlertCircle,
  RefreshCw, Store, Building2, FileText, Eye, Send, Ban,
  Clock, UserCheck, Shield, ExternalLink, MessageSquare,
  ThumbsUp, ThumbsDown, AlertTriangle, Users, ArrowLeft,
  ChevronDown, ChevronUp, MapPin, Briefcase,
} from 'lucide-react';
import './style.css';

type ReviewStatus = 'pending' | 'in_review' | 'approved' | 'rejected' | 'correction';
type DepartmentType = 'market' | 'tax' | 'fire' | 'health' | 'environment';

interface DepartmentReview {
  department: DepartmentType;
  departmentName: string;
  status: ReviewStatus;
  reviewer: string;
  comment: string;
  reviewedAt: string;
}

interface MerchantApplication {
  id: string;
  merchantName: string;
  creditCode: string;
  legalPerson: string;
  legalPersonId: string;
  phone: string;
  address: string;
  district: string;
  businessScope: string;
  registeredCapital: string;
  industry: string;
  contactPerson: string;
  contactPhone: string;
  businessLicense: string;
  applicantName: string;
  applicantPhone: string;
  submittedAt: string;
  overallStatus: ReviewStatus;
  departments: DepartmentReview[];
}

const DEPARTMENT_ORDER: DepartmentType[] = ['market', 'tax', 'fire', 'health', 'environment'];

const DEPARTMENTS: { key: DepartmentType; name: string; icon: typeof Shield }[] = [
  { key: 'market', name: '市场监管局', icon: Shield },
  { key: 'tax', name: '税务局', icon: Shield },
  { key: 'fire', name: '消防救援支队', icon: Shield },
  { key: 'health', name: '卫健委', icon: Shield },
  { key: 'environment', name: '生态环境局', icon: Shield },
];

const STATUS_OPTIONS: { value: ReviewStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'pending', label: '待审核' },
  { value: 'in_review', label: '审核中' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已驳回' },
  { value: 'correction', label: '待修正' },
];

const STATUS_LABEL: Record<ReviewStatus, string> = {
  pending: '待审核',
  in_review: '审核中',
  approved: '已通过',
  rejected: '已驳回',
  correction: '待修正',
};

const DISTRICT_OPTIONS = [
  '大泉街道', '老矿街道', '大吴街道', '潘安湖街道',
  '茱萸山街道', '青山泉镇', '紫庄镇', '塔山镇',
  '汴塘镇', '江庄镇',
];

const INDUSTRY_OPTIONS = [
  '餐饮服务', '零售百货', '住宿旅游', '教育培训', '医疗健康',
  '科技服务', '文化娱乐', '交通运输', '金融服务', '房地产',
];

const REVIEWERS: Record<DepartmentType, string[]> = {
  market: ['张卫国', '李志强'],
  tax: ['王丽华', '陈明'],
  fire: ['刘建平', '赵志刚'],
  health: ['周晓燕', '吴敏'],
  environment: ['郑国栋', '黄海波'],
};

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function generateDateTime(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return `${d.toISOString().slice(0, 10)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const DEPARTMENT_REVIEW_TEMPLATE: (reviewer: string) => DepartmentReview = (reviewer) => ({
  department: 'market',
  departmentName: '',
  status: 'pending',
  reviewer,
  comment: '',
  reviewedAt: '',
});

function createApplication(
  id: string,
  name: string,
  creditCode: string,
  legalPerson: string,
  industry: string,
  district: string,
  submittedAt: string,
  status: ReviewStatus,
): MerchantApplication {
  const departments: DepartmentReview[] = DEPARTMENTS.map((dep, i) => {
    const reviewer = REVIEWERS[dep.key][i % 2];
    let dStatus: ReviewStatus = 'pending';
    let dComment = '';
    let dReviewedAt = '';
    if (status === 'approved') {
      dStatus = 'approved';
      dComment = '审核通过，材料齐全合规。';
      dReviewedAt = generateDateTime(-1 * (DEPARTMENT_ORDER.length - i));
    } else if (status === 'rejected') {
      if (i === 0) {
        dStatus = 'rejected';
        dComment = '营业执照经营范围与实际不符，请重新提交。';
        dReviewedAt = generateDateTime(-2);
      } else {
        dStatus = 'pending';
      }
    } else if (status === 'in_review') {
      if (i === 0) {
        dStatus = 'approved';
        dComment = '经营范围符合要求，材料齐全。';
        dReviewedAt = generateDateTime(-1);
      } else if (i === 1) {
        dStatus = 'in_review';
        dComment = '正在核查税务登记信息。';
        dReviewedAt = '';
      } else {
        dStatus = 'pending';
      }
    }
    return {
      department: dep.key,
      departmentName: dep.name,
      status: dStatus,
      reviewer,
      comment: dComment,
      reviewedAt: dReviewedAt,
    };
  });
  return {
    id,
    merchantName: name,
    creditCode,
    legalPerson,
    legalPersonId: `3203${String(1980 + Math.floor(Math.random() * 25))}${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}${String(Math.floor(Math.random() * 9000) + 1000)}`,
    phone: `0516-8771${String(Math.floor(Math.random() * 9000) + 1000)}`,
    address: `贾汪区${district}${['泉城路', '前委路', '转型大道', '山水大道', '中旺路'][Math.floor(Math.random() * 5)]}${String(Math.floor(Math.random() * 200) + 1)}号`,
    district,
    businessScope: INDUSTRY_OPTIONS.includes(industry) ? `${industry}、技术咨询、市场营销策划` : `${industry}、相关服务`,
    registeredCapital: `${(Math.floor(Math.random() * 100) + 1) * 10}万`,
    industry,
    contactPerson: ['王磊', '李芳', '赵敏', '钱峰', '孙丽'][Math.floor(Math.random() * 5)],
    contactPhone: `1395180${String(Math.floor(Math.random() * 9000) + 1000)}`,
    businessLicense: `91320305MA${String(Math.floor(Math.random() * 900000) + 100000)}XXXX`,
    applicantName: legalPerson,
    applicantPhone: `1380000${String(Math.floor(Math.random() * 9000) + 1000)}`,
    submittedAt,
    overallStatus: status,
    departments,
  };
}

const INITIAL_APPLICATIONS: MerchantApplication[] = [
  createApplication('MR20260001', '贾汪区鼎盛餐饮管理有限公司', '91320305MA1XXXXX31', '陈立军', '餐饮服务', '大泉街道', generateDateTime(-5), 'in_review'),
  createApplication('MR20260002', '徐州瑞丰商贸有限公司', '91320305MA1XXXXX32', '赵晓峰', '零售百货', '老矿街道', generateDateTime(-4), 'approved'),
  createApplication('MR20260003', '贾汪绿水环保科技有限公司', '91320305MA1XXXXX33', '林志远', '科技服务', '青山泉镇', generateDateTime(-3), 'pending'),
  createApplication('MR20260004', '徐州康健医疗诊所有限公司', '91320305MA1XXXXX34', '孙玉珍', '医疗健康', '大吴街道', generateDateTime(-6), 'rejected'),
  createApplication('MR20260005', '贾汪启航职业培训学校', '91320305MA1XXXXX35', '周学军', '教育培训', '潘安湖街道', generateDateTime(-2), 'pending'),
  createApplication('MR20260006', '贾汪潘安湖生态民宿管理有限公司', '91320305MA1XXXXX36', '吴晓东', '住宿旅游', '潘安湖街道', generateDateTime(-7), 'in_review'),
  createApplication('MR20260007', '徐州顺达物流运输有限公司', '91320305MA1XXXXX37', '马洪涛', '交通运输', '大吴街道', generateDateTime(-8), 'pending'),
  createApplication('MR20260008', '贾汪区紫庄农副产品加工厂', '91320305MA1XXXXX38', '胡大山', '餐饮服务', '紫庄镇', generateDateTime(-5), 'pending'),
  createApplication('MR20260009', '徐州雅居装饰工程有限公司', '91320305MA1XXXXX39', '黄志强', '房地产', '茱萸山街道', generateDateTime(-3), 'approved'),
  createApplication('MR20260010', '贾汪区江庄养老服务中心', '91320305MA1XXXXX40', '徐桂芳', '医疗健康', '江庄镇', generateDateTime(-4), 'correction'),
  createApplication('MR20260011', '徐州创源信息技术有限公司', '91320305MA1XXXXX41', '范志远', '科技服务', '大泉街道', generateDateTime(-2), 'pending'),
  createApplication('MR20260012', '贾汪塔山惠农超市', '91320305MA1XXXXX42', '高德福', '零售百货', '塔山镇', generateDateTime(-6), 'approved'),
  createApplication('MR20260013', '徐州锦程国际旅行社贾汪分社', '91320305MA1XXXXX43', '胡丽萍', '文化娱乐', '老矿街道', generateDateTime(-3), 'in_review'),
  createApplication('MR20260014', '贾汪区汴塘镇电商服务中心', '91320305MA1XXXXX44', '董文明', '科技服务', '汴塘镇', generateDateTime(-5), 'pending'),
  createApplication('MR20260015', '徐州贾汪农村数字电影院线有限公司', '91320305MA1XXXXX45', '罗伟', '文化娱乐', '青山泉镇', generateDateTime(-9), 'rejected'),
];

function StatusBadge({ status }: { status: ReviewStatus }) {
  return (
    <span className={`review-status-badge review-status-badge--${status}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function DepartmentStatusDot({ status }: { status: ReviewStatus }) {
  return <span className={`review-dep-dot review-dep-dot--${status}`} title={STATUS_LABEL[status]} />;
}

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div className={`review-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function ReviewDetailModal({
  application,
  onClose,
  onApprove,
  onReject,
  onAssign,
}: {
  application: MerchantApplication;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string, dept: DepartmentType, comment: string) => void;
  onAssign: (id: string, dept: DepartmentType, reviewer: string) => void;
}) {
  const [activeDept, setActiveDept] = useState<DepartmentType>(application.departments.find(d => d.status === 'pending' || d.status === 'in_review')?.department ?? DEPARTMENT_ORDER[0]);
  const [rejectComment, setRejectComment] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [assignReviewer, setAssignReviewer] = useState('');
  const [showAssignInput, setShowAssignInput] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    basic: true,
    contact: false,
    documents: false,
    progress: true,
  });

  const toggleSection = (key: string) => setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));

  const currentDept = application.departments.find(d => d.department === activeDept)!;
  const deptInfo = DEPARTMENTS.find(d => d.key === activeDept)!;
  const DeptIcon = deptInfo.icon;

  const currentReviewers = REVIEWERS[activeDept] ?? [];

  return (
    <div className="review-modal-overlay" onClick={onClose}>
      <div className="review-modal-content bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col mx-4" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
              <ArrowLeft size={20} className="text-gray-400 hover:text-gray-600" />
            </button>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{application.merchantName}</h2>
              <p className="text-xs text-gray-400">编号：{application.id} | 提交时间：{application.submittedAt}</p>
            </div>
          </div>
          <StatusBadge status={application.overallStatus} />
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Basic Info Section */}
          <section className="border border-gray-200 rounded-xl overflow-hidden">
            <button type="button" className="review-section-header" onClick={() => toggleSection('basic')}>
              <div className="flex items-center gap-2">
                <Store size={16} className="text-indigo-500" />
                <span className="text-sm font-semibold text-gray-800">基本信息</span>
              </div>
              {expandedSections.basic ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
            </button>
            {expandedSections.basic && (
              <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div><span className="text-gray-400">商户名称</span><p className="font-medium text-gray-800">{application.merchantName}</p></div>
                <div><span className="text-gray-400">统一社会信用代码</span><p className="font-mono text-xs text-gray-800">{application.creditCode}</p></div>
                <div><span className="text-gray-400">行业类别</span><p className="font-medium text-gray-800">{application.industry}</p></div>
                <div><span className="text-gray-400">法定代表人</span><p className="font-medium text-gray-800">{application.legalPerson}</p></div>
                <div><span className="text-gray-400">法人身份证号</span><p className="font-mono text-xs text-gray-800">{application.legalPersonId}</p></div>
                <div><span className="text-gray-400">联系电话</span><p className="font-mono text-xs text-gray-800">{application.phone}</p></div>
                <div className="md:col-span-2"><span className="text-gray-400">注册地址</span><p className="font-medium text-gray-800">{application.address}</p></div>
                <div><span className="text-gray-400">所在地</span><p className="font-medium text-gray-800"><MapPin size={12} className="inline mr-1 text-gray-400" />{application.district}</p></div>
                <div><span className="text-gray-400">注册资本</span><p className="font-medium text-gray-800">{application.registeredCapital}</p></div>
                <div className="md:col-span-2"><span className="text-gray-400">经营范围</span><p className="font-medium text-gray-800">{application.businessScope}</p></div>
              </div>
            )}
          </section>

          {/* Contact Info Section */}
          <section className="border border-gray-200 rounded-xl overflow-hidden">
            <button type="button" className="review-section-header" onClick={() => toggleSection('contact')}>
              <div className="flex items-center gap-2">
                <Users size={16} className="text-indigo-500" />
                <span className="text-sm font-semibold text-gray-800">联系人信息</span>
              </div>
              {expandedSections.contact ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
            </button>
            {expandedSections.contact && (
              <div className="p-4 grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-400">联系人</span><p className="font-medium text-gray-800">{application.contactPerson}</p></div>
                <div><span className="text-gray-400">联系人电话</span><p className="font-mono text-xs text-gray-800">{application.contactPhone}</p></div>
                <div><span className="text-gray-400">申报人</span><p className="font-medium text-gray-800">{application.applicantName}</p></div>
                <div><span className="text-gray-400">申报人电话</span><p className="font-mono text-xs text-gray-800">{application.applicantPhone}</p></div>
              </div>
            )}
          </section>

          {/* Documents Section */}
          <section className="border border-gray-200 rounded-xl overflow-hidden">
            <button type="button" className="review-section-header" onClick={() => toggleSection('documents')}>
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-indigo-500" />
                <span className="text-sm font-semibold text-gray-800">申报材料</span>
              </div>
              {expandedSections.documents ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
            </button>
            {expandedSections.documents && (
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                  <div className="flex items-center gap-3">
                    <FileText size={24} className="text-indigo-500" />
                    <div>
                      <p className="text-sm font-medium text-indigo-900">营业执照</p>
                      <p className="text-xs text-indigo-600">{application.businessLicense}</p>
                    </div>
                  </div>
                  <button type="button" className="review-action-btn"><Eye size={14} />预览</button>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-3">
                    <FileText size={24} className="text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">法人身份证（正反面）</p>
                      <p className="text-xs text-gray-400">{application.legalPerson} - {application.legalPersonId}</p>
                    </div>
                  </div>
                  <button type="button" className="review-action-btn"><Eye size={14} />预览</button>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-3">
                    <FileText size={24} className="text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">经营场所证明</p>
                      <p className="text-xs text-gray-400">{application.address}</p>
                    </div>
                  </div>
                  <button type="button" className="review-action-btn"><Eye size={14} />预览</button>
                </div>
              </div>
            )}
          </section>

          {/* Department Review Progress */}
          <section className="border border-gray-200 rounded-xl overflow-hidden">
            <button type="button" className="review-section-header" onClick={() => toggleSection('progress')}>
              <div className="flex items-center gap-2">
                <Shield size={16} className="text-indigo-500" />
                <span className="text-sm font-semibold text-gray-800">多部门联合审核进度</span>
              </div>
              {expandedSections.progress ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
            </button>
            {expandedSections.progress && (
              <div className="p-4">
                {/* Department tabs */}
                <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                  {DEPARTMENTS.map((dep) => {
                    const depReview = application.departments.find(d => d.department === dep.key)!;
                    const isActive = activeDept === dep.key;
                    const Icon = dep.icon;
                    return (
                      <button
                        key={dep.key}
                        type="button"
                        className={`review-dept-tab ${isActive ? 'review-dept-tab--active' : ''}`}
                        onClick={() => setActiveDept(dep.key)}
                      >
                        <DepartmentStatusDot status={depReview.status} />
                        <Icon size={14} />
                        <span>{dep.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Current department detail */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DeptIcon size={18} className="text-indigo-500" />
                      <span className="font-semibold text-sm text-gray-800">{deptInfo.name}</span>
                      <StatusBadge status={currentDept.status} />
                    </div>
                    <div className="flex items-center gap-2">
                      {currentDept.reviewer && (
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <UserCheck size={12} />
                          审核人：{currentDept.reviewer}
                        </span>
                      )}
                      {currentDept.reviewedAt && (
                        <span className="text-xs text-gray-400">{currentDept.reviewedAt}</span>
                      )}
                    </div>
                  </div>

                  {currentDept.comment && (
                    <div className="bg-white rounded-lg p-3 border border-gray-200">
                      <div className="flex items-start gap-2">
                        <MessageSquare size={14} className="text-gray-400 mt-0.5 shrink-0" />
                        <p className="text-sm text-gray-600">{currentDept.comment}</p>
                      </div>
                    </div>
                  )}

                  {/* Review actions */}
                  {(currentDept.status === 'pending' || currentDept.status === 'in_review') && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        {!showAssignInput ? (
                          <button
                            type="button"
                            className="review-action-btn review-action-btn--outline"
                            onClick={() => { setShowAssignInput(true); setShowRejectInput(false); }}
                          >
                            <UserCheck size={14} />
                            分配审核人
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <select
                              className="review-form-select w-auto text-sm"
                              value={assignReviewer}
                              onChange={(e) => setAssignReviewer(e.target.value)}
                            >
                              <option value="">选择审核人</option>
                              {currentReviewers.map((r) => (
                                <option key={r} value={r}>{r}</option>
                              ))}
                            </select>
                            <button
                              type="button"
                              className="review-action-btn review-action-btn--primary"
                              disabled={!assignReviewer}
                              onClick={() => {
                                if (assignReviewer) {
                                  onAssign(application.id, activeDept, assignReviewer);
                                  setAssignReviewer('');
                                  setShowAssignInput(false);
                                }
                              }}
                            >
                              确认分配
                            </button>
                            <button type="button" className="review-action-btn" onClick={() => { setShowAssignInput(false); setAssignReviewer(''); }}>
                              取消
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                        <button
                          type="button"
                          className="review-action-btn review-action-btn--primary"
                          onClick={() => onApprove(application.id)}
                        >
                          <ThumbsUp size={14} />
                          审核通过
                        </button>
                        {!showRejectInput ? (
                          <button
                            type="button"
                            className="review-action-btn review-action-btn--danger"
                            onClick={() => { setShowRejectInput(true); setShowAssignInput(false); }}
                          >
                            <ThumbsDown size={14} />
                            驳回
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 flex-1">
                            <input
                              className="review-form-input flex-1"
                              placeholder="请输入驳回原因"
                              value={rejectComment}
                              onChange={(e) => setRejectComment(e.target.value)}
                            />
                            <button
                              type="button"
                              className="review-action-btn review-action-btn--danger"
                              disabled={!rejectComment.trim()}
                              onClick={() => {
                                if (rejectComment.trim()) {
                                  onReject(application.id, activeDept, rejectComment.trim());
                                  setRejectComment('');
                                  setShowRejectInput(false);
                                }
                              }}
                            >
                              <Ban size={14} />
                              确认驳回
                            </button>
                            <button type="button" className="review-action-btn" onClick={() => { setShowRejectInput(false); setRejectComment(''); }}>
                              取消
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {currentDept.status === 'approved' && (
                    <div className="flex items-center gap-2 pt-1">
                      <CheckCircle2 size={14} className="text-emerald-500" />
                      <span className="text-xs text-emerald-600 font-medium">该部门已审核通过</span>
                    </div>
                  )}

                  {currentDept.status === 'rejected' && (
                    <div className="flex items-center gap-2 pt-1">
                      <AlertTriangle size={14} className="text-red-500" />
                      <span className="text-xs text-red-600 font-medium">该部门已驳回，需申报人修正后重新提交</span>
                    </div>
                  )}
                </div>

                {/* Overall progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-gray-500">审核总进度</span>
                    <span className="text-xs font-medium text-indigo-600">
                      {application.departments.filter(d => d.status === 'approved').length}/{application.departments.length}
                    </span>
                  </div>
                  <div className="review-progress-bar">
                    {DEPARTMENT_ORDER.map((depKey, i) => {
                      const dep = application.departments.find(d => d.department === depKey)!;
                      const statusMap: Record<ReviewStatus, string> = {
                        pending: 'bg-gray-200',
                        in_review: 'bg-blue-400',
                        approved: 'bg-emerald-500',
                        rejected: 'bg-red-500',
                        correction: 'bg-amber-400',
                      };
                      return (
                        <div
                          key={depKey}
                          className={`review-progress-segment ${statusMap[dep.status]} ${i > 0 ? 'review-progress-segment--connected' : ''}`}
                          title={`${dep.departmentName}: ${STATUS_LABEL[dep.status]}`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-1">
                    {DEPARTMENT_ORDER.map((depKey) => {
                      const dep = application.departments.find(d => d.department === depKey)!;
                      return (
                        <span key={depKey} className="text-[10px] text-gray-400 truncate max-w-[60px] text-center">
                          {dep.departmentName.replace('局', '').replace('队', '').replace('委', '')}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Footer actions for overall */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between shrink-0 bg-gray-50/50">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Clock size={12} />
            提交时间：{application.submittedAt}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="review-action-btn" onClick={onClose}>关闭</button>
            {application.overallStatus === 'pending' && (
              <button type="button" className="review-action-btn review-action-btn--primary" onClick={() => onApprove(application.id)}>
                <Send size={14} />
                提交审核
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MerchantReviewShell() {
  const [applications, setApplications] = useState<MerchantApplication[]>(INITIAL_APPLICATIONS);
  const [filterStatus, setFilterStatus] = useState<ReviewStatus | ''>('');
  const [filterIndustry, setFilterIndustry] = useState<string>('');
  const [filterDistrict, setFilterDistrict] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [detailApp, setDetailApp] = useState<MerchantApplication | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      if (filterStatus && a.overallStatus !== filterStatus) return false;
      if (filterIndustry && a.industry !== filterIndustry) return false;
      if (filterDistrict && a.district !== filterDistrict) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!a.merchantName.toLowerCase().includes(q) && !a.creditCode.includes(q) && !a.legalPerson.toLowerCase().includes(q) && !a.id.includes(q)) return false;
      }
      return true;
    });
  }, [applications, filterStatus, filterIndustry, filterDistrict, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const handleRefresh = () => {
    showToast('数据已刷新', 'success');
  };

  const handleApprove = (id: string) => {
    setApplications((prev) => prev.map((app) => {
      if (app.id !== id) return app;
      const departments = app.departments.map((d) => {
        if (d.status === 'pending' || d.status === 'in_review') {
          return { ...d, status: 'approved' as ReviewStatus, comment: '审核通过，材料齐全合规。', reviewedAt: generateDateTime(0) };
        }
        return d;
      });
      const allApproved = departments.every((d) => d.status === 'approved');
      return { ...app, departments, overallStatus: allApproved ? 'approved' : 'in_review' };
    }));
    showToast('已审核通过', 'success');
  };

  const handleReject = (id: string, dept: DepartmentType, comment: string) => {
    setApplications((prev) => prev.map((app) => {
      if (app.id !== id) return app;
      const departments = app.departments.map((d) => {
        if (d.department === dept) {
          return { ...d, status: 'rejected' as ReviewStatus, comment, reviewedAt: generateDateTime(0) };
        }
        return d;
      });
      return { ...app, departments, overallStatus: 'rejected' as ReviewStatus };
    }));
    showToast('已驳回申请', 'error');
  };

  const handleAssign = (id: string, dept: DepartmentType, reviewer: string) => {
    setApplications((prev) => prev.map((app) => {
      if (app.id !== id) return app;
      const departments = app.departments.map((d) => {
        if (d.department === dept) {
          return { ...d, status: 'in_review' as ReviewStatus, reviewer, comment: `${reviewer}正在审核中...` };
        }
        return d;
      });
      const hasInReview = departments.some((d) => d.status === 'in_review');
      return { ...app, departments, overallStatus: hasInReview ? 'in_review' : app.overallStatus };
    }));
    showToast('审核人已分配', 'success');
  };

  const stats = useMemo(() => {
    const total = applications.length;
    const pending = applications.filter((a) => a.overallStatus === 'pending').length;
    const inReview = applications.filter((a) => a.overallStatus === 'in_review').length;
    const approved = applications.filter((a) => a.overallStatus === 'approved').length;
    const rejected = applications.filter((a) => a.overallStatus === 'rejected').length;
    return { total, pending, inReview, approved, rejected };
  }, [applications]);

  return (
    <div className="review-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {detailApp && (
        <ReviewDetailModal
          application={detailApp}
          onClose={() => setDetailApp(null)}
          onApprove={handleApprove}
          onReject={handleReject}
          onAssign={handleAssign}
        />
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Store size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">商户申报审核</h1>
              <p className="text-xs text-gray-400">商户入驻管理 / 商户申报审核</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            多部门联合审核
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: '申报总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Store },
            { label: '待审核', value: stats.pending, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
            { label: '审核中', value: stats.inReview, color: 'text-blue-600', bg: 'bg-blue-50', icon: Users },
            { label: '已通过', value: stats.approved, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
            { label: '已驳回', value: stats.rejected, color: 'text-red-600', bg: 'bg-red-50', icon: Ban },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`review-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`review-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Filter Bar */}
        <section className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="review-filter-input" placeholder="搜索商户名称 / 信用代码 / 法人" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
            </div>
            <div className="flex items-center gap-2">
              <select className="review-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as ReviewStatus | ''); resetPage(); }}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="review-form-select w-auto text-sm" value={filterIndustry} onChange={(e) => { setFilterIndustry(e.target.value); resetPage(); }}>
                <option value="">全部行业</option>
                {INDUSTRY_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select className="review-form-select w-auto text-sm" value={filterDistrict} onChange={(e) => { setFilterDistrict(e.target.value); resetPage(); }}>
                <option value="">全部区域</option>
                {DISTRICT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="flex-1" />
            <button type="button" className="review-action-btn" onClick={handleRefresh}>
              <RefreshCw size={14} />
              刷新
            </button>
          </div>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="review-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>编号</th>
                  <th>商户名称</th>
                  <th>统一社会信用代码</th>
                  <th>法定代表人</th>
                  <th>行业类别</th>
                  <th>所在地</th>
                  <th>提交时间</th>
                  <th>审核进度</th>
                  <th>状态</th>
                  <th style={{ width: 120 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-16 text-gray-400">
                      <Search size={32} className="mx-auto mb-3 opacity-40" />
                      <p>暂无申报记录</p>
                      <p className="text-xs mt-1">试试调整筛选条件</p>
                    </td>
                  </tr>
                ) : (
                  paged.map((app) => (
                    <tr key={app.id}>
                      <td className="font-mono text-xs text-gray-500">{app.id}</td>
                      <td className="font-medium text-sm max-w-[160px] truncate" title={app.merchantName}>{app.merchantName}</td>
                      <td className="font-mono text-xs text-gray-500">{app.creditCode}</td>
                      <td className="text-sm">{app.legalPerson}</td>
                      <td className="text-sm text-gray-500">
                        <span className="review-industry-badge">{app.industry}</span>
                      </td>
                      <td className="text-sm text-gray-500">{app.district}</td>
                      <td className="text-xs text-gray-500 whitespace-nowrap">{app.submittedAt}</td>
                      <td>
                        <div className="flex items-center gap-0.5">
                          {app.departments.map((dep) => (
                            <DepartmentStatusDot key={dep.department} status={dep.status} />
                          ))}
                        </div>
                      </td>
                      <td><StatusBadge status={app.overallStatus} /></td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button type="button" className="review-action-btn" title="查看详情" onClick={() => setDetailApp(app)}>
                            <Eye size={13} />
                          </button>
                          {(app.overallStatus === 'pending' || app.overallStatus === 'in_review') && (
                            <button type="button" className="review-action-btn review-action-btn--primary" title="审核" onClick={() => setDetailApp(app)}>
                              <CheckCircle2 size={13} />
                            </button>
                          )}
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
                <button type="button" className="review-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                    <button key={pageNum} type="button" className={`review-pagination-btn ${safePage === pageNum ? 'review-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </button>
                  );
                })}
                <button type="button" className="review-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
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

export default MerchantReviewShell;
