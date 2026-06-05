/**
 * @name 商户评价
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Download, Upload, Search, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, CheckCircle2, AlertCircle, RefreshCw, FileText,
  Store, Building2, Star, MessageSquare, ThumbsUp, Award,
  Flag, Ban, Shield, BarChart3, Clock, TrendingUp, SlidersHorizontal,
} from 'lucide-react';
import './style.css';

type EvalTab = 'scores' | 'complaints' | 'recommend' | 'verification';

type ScoreLevel = 'high' | 'medium' | 'low';

type ComplaintStatus = 'pending' | 'investigating' | 'resolved' | 'dismissed';

interface MerchantScore {
  id: string;
  merchantId: string;
  merchantName: string;
  district: string;
  industry: string;
  overallScore: number;
  serviceScore: number;
  qualityScore: number;
  environmentScore: number;
  responseScore: number;
  totalEvaluations: number;
  lastMonthScore: number;
  scoreTrend: 'up' | 'down' | 'stable';
}

interface ComplaintRecord {
  id: string;
  merchantId: string;
  merchantName: string;
  complainant: string;
  complainantPhone: string;
  complaintType: string;
  description: string;
  status: ComplaintStatus;
  filedAt: string;
  resolvedAt: string;
  handler: string;
  handlingNote: string;
}

interface RecommendList {
  id: string;
  name: string;
  generatedAt: string;
  merchants: {
    merchantId: string;
    merchantName: string;
    overallScore: number;
    recommendationScore: number;
    rank: number;
  }[];
  criteria: string;
  status: 'draft' | 'published';
}

interface VerificationEval {
  id: string;
  merchantId: string;
  merchantName: string;
  talentName: string;
  talentPhone: string;
  serviceDate: string;
  serviceScore: number;
  qualityScore: number;
  efficiencyScore: number;
  comment: string;
  createdAt: string;
}

const COMPLAINT_TYPES = [
  '服务态度差', '商品质量问题', '虚假宣传', '价格纠纷',
  '售后不到位', '合同违约', '其他',
];

const COMPLAINT_STATUS_LABEL: Record<ComplaintStatus, string> = {
  pending: '待处理',
  investigating: '调查中',
  resolved: '已解决',
  dismissed: '已驳回',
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

const MERCHANT_NAMES = [
  '徐州瑞丰商贸有限公司', '华润万家徐州贾汪店', '永辉超市徐州贾汪店',
  '徐州贾汪潘安湖旅游发展有限公司', '徐州明芯半导体科技有限公司',
  '徐州贾汪紫庄生态园管理有限公司', '徐州贾汪区人民医院',
  '徐州贾汪农村商业银行股份有限公司', '徐州锦程国际旅行社贾汪分社',
  '贾汪塔山惠农超市', '徐州雅居装饰工程有限公司',
  '徐州贾汪新东方职业技能培训学校', '徐州贾汪转型发展投资集团有限公司',
  '徐州贾汪生物科技有限公司', '徐州贾汪公共交通有限公司',
  '徐州贾汪江庄镇工业科技有限公司',
];

const TALENT_NAMES = ['张明', '李芳', '王浩', '赵敏', '陈涛', '孙丽', '周舟', '黄婷', '杨柳', '何静'];

function randomDate(startDays: number, endDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * (startDays - endDays + 1)) - endDays);
  return d.toISOString().slice(0, 10);
}

function generateScore(): number {
  return Math.round((Math.random() * 2 + 3) * 10) / 10;
}

function generateId(prefix: string): string {
  return `${prefix}${String(Date.now()).slice(-6)}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
}

function StarRating({ score, size = 16 }: { score: number; size?: number }) {
  const full = Math.floor(score);
  const half = score - full >= 0.5;
  const stars = [];
  for (let i = 0; i < 5; i++) {
    if (i < full) {
      stars.push(<Star key={i} size={size} className="evaluation-star" fill="#f59e0b" />);
    } else if (i === full && half) {
      stars.push(<Star key={i} size={size} className="evaluation-star" fill="#f59e0b" />);
    } else {
      stars.push(<Star key={i} size={size} className="evaluation-star--empty" />);
    }
  }
  return <span className="evaluation-star">{stars}<span style={{ fontSize: size - 2, color: '#374151', marginLeft: 4 }}>{score.toFixed(1)}</span></span>;
}

function getScoreLevel(score: number): ScoreLevel {
  if (score >= 4.5) return 'high';
  if (score >= 3.5) return 'medium';
  return 'low';
}

function getScoreBadge(score: number) {
  const level = getScoreLevel(score);
  const label = level === 'high' ? '优秀' : level === 'medium' ? '一般' : '较差';
  return <span className={`evaluation-score-badge evaluation-score-${level}`}>{label}</span>;
}

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  return (
    <div className={`evaluation-toast flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium ${type === 'success' ? 'text-[#065f46] bg-[#d1fae5] border border-[#a7f3d0]' : 'text-[#991b1b] bg-[#fce4ec] border border-[#fecaca]'}`}>
      {type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
      {message}
      <button type="button" onClick={onClose} className="ml-2 opacity-60 hover:opacity-100"><X size={14} /></button>
    </div>
  );
}

function Pagination({ current, total, pageSize, onChange }: { current: number; total: number; pageSize: number; onChange: (p: number) => void }) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;
  const pages = [];
  for (let i = Math.max(1, current - 2); i <= Math.min(totalPages, current + 2); i++) {
    pages.push(i);
  }
  return (
    <div className="flex items-center justify-between mt-4">
      <span className="text-sm text-[#6b7280]">共 {total} 条</span>
      <div className="flex items-center gap-1">
        <button type="button" className="evaluation-pagination-btn" disabled={current <= 1} onClick={() => onChange(current - 1)}><ChevronLeft size={14} /></button>
        {pages[0] > 1 && <><button type="button" className="evaluation-pagination-btn" onClick={() => onChange(1)}>1</button><span className="px-1 text-[#9ca3af]">...</span></>}
        {pages.map((p) => (
          <button key={p} type="button" className={`evaluation-pagination-btn ${p === current ? 'evaluation-pagination-btn--active' : ''}`} onClick={() => onChange(p)}>{p}</button>
        ))}
        {pages[pages.length - 1] < totalPages && <><span className="px-1 text-[#9ca3af]">...</span><button type="button" className="evaluation-pagination-btn" onClick={() => onChange(totalPages)}>{totalPages}</button></>}
        <button type="button" className="evaluation-pagination-btn" disabled={current >= totalPages} onClick={() => onChange(current + 1)}><ChevronRight size={14} /></button>
      </div>
    </div>
  );
}

const INITIAL_SCORES: MerchantScore[] = MERCHANT_NAMES.slice(0, 14).map((name, i) => {
  const overall = generateScore();
  return {
    id: `ES${String(i + 1).padStart(4, '0')}`,
    merchantId: `M${String(2026001 + i)}`,
    merchantName: name,
    district: DISTRICT_OPTIONS[i % DISTRICT_OPTIONS.length],
    industry: INDUSTRY_OPTIONS[i % INDUSTRY_OPTIONS.length],
    overallScore: overall,
    serviceScore: generateScore(),
    qualityScore: generateScore(),
    environmentScore: generateScore(),
    responseScore: generateScore(),
    totalEvaluations: Math.floor(Math.random() * 500) + 50,
    lastMonthScore: generateScore(),
    scoreTrend: (['up', 'down', 'stable'] as const)[Math.floor(Math.random() * 3)],
  };
});

const INITIAL_COMPLAINTS: ComplaintRecord[] = [
  { id: 'CP20260001', merchantId: 'M2026001', merchantName: '徐州瑞丰商贸有限公司', complainant: '王小明', complainantPhone: '13951801111', complaintType: '商品质量问题', description: '购买的商品存在明显质量问题，退货后迟迟未退款。', status: 'resolved', filedAt: '2026-05-10', resolvedAt: '2026-05-18', handler: '陈主管', handlingNote: '已联系商家核实，商家已退款并道歉。' },
  { id: 'CP20260002', merchantId: 'M2026003', merchantName: '华润万家徐州贾汪店', complainant: '李芳', complainantPhone: '13951802222', complaintType: '服务态度差', description: '收银员态度恶劣，与顾客发生争执。', status: 'investigating', filedAt: '2026-05-22', resolvedAt: '', handler: '赵主管', handlingNote: '正在调取监控核实。' },
  { id: 'CP20260003', merchantId: 'M2026004', merchantName: '永辉超市徐州贾汪店', complainant: '张强', complainantPhone: '13951803333', complaintType: '价格纠纷', description: '标价与实收不一致，多收了费用。', status: 'pending', filedAt: '2026-05-28', resolvedAt: '', handler: '', handlingNote: '' },
  { id: 'CP20260004', merchantId: 'M2026006', merchantName: '徐州贾汪潘安湖旅游发展有限公司', complainant: '赵敏', complainantPhone: '13951804444', complaintType: '虚假宣传', description: '宣传照片与实际景点不符，涉嫌虚假宣传。', status: 'dismissed', filedAt: '2026-05-15', resolvedAt: '2026-05-20', handler: '孙主管', handlingNote: '经核实，宣传内容与实际一致，投诉不成立。' },
  { id: 'CP20260005', merchantId: 'M2026009', merchantName: '徐州贾汪转型发展投资集团有限公司', complainant: '周舟', complainantPhone: '13951805555', complaintType: '售后不到位', description: '购房后发现质量问题，多次联系售后无人处理。', status: 'investigating', filedAt: '2026-05-20', resolvedAt: '', handler: '吴主管', handlingNote: '已约谈商家负责人，要求限期整改。' },
  { id: 'CP20260006', merchantId: 'M2026010', merchantName: '徐州贾汪生物科技有限公司', complainant: '钱峰', complainantPhone: '13951806666', complaintType: '合同违约', description: '未按合同约定时间交付产品，造成我方损失。', status: 'pending', filedAt: '2026-05-30', resolvedAt: '', handler: '', handlingNote: '' },
  { id: 'CP20260007', merchantId: 'M2026012', merchantName: '徐州贾汪江庄镇工业科技有限公司', complainant: '杨柳', complainantPhone: '13951807777', complaintType: '其他', description: '商家承诺的售后服务未兑现。', status: 'resolved', filedAt: '2026-05-12', resolvedAt: '2026-05-16', handler: '郑主管', handlingNote: '已协调双方达成和解。' },
  { id: 'CP20260008', merchantId: 'M2026002', merchantName: '徐州雅居装饰工程有限公司', complainant: '何静', complainantPhone: '13951808888', complaintType: '商品质量问题', description: '装修材料与合同约定品牌不符。', status: 'pending', filedAt: '2026-06-01', resolvedAt: '', handler: '', handlingNote: '' },
];

const INITIAL_VERIFICATION_EVALS: VerificationEval[] = [
  { id: 'VE20260001', merchantId: 'M2026003', merchantName: '华润万家徐州贾汪店', talentName: '张明', talentPhone: '13951801111', serviceDate: '2026-05-25', serviceScore: 5, qualityScore: 4, efficiencyScore: 5, comment: '服务态度很好，商品质量有保障，核销快速方便。', createdAt: '2026-05-25' },
  { id: 'VE20260002', merchantId: 'M2026004', merchantName: '永辉超市徐州贾汪店', talentName: '李芳', talentPhone: '13951802222', serviceDate: '2026-05-26', serviceScore: 4, qualityScore: 3, efficiencyScore: 4, comment: '商品种类齐全，但部分生鲜品质一般。', createdAt: '2026-05-26' },
  { id: 'VE20260003', merchantId: 'M2026001', merchantName: '徐州瑞丰商贸有限公司', talentName: '王浩', talentPhone: '13951803333', serviceDate: '2026-05-24', serviceScore: 3, qualityScore: 3, efficiencyScore: 4, comment: '价格合理，但配送速度偏慢。', createdAt: '2026-05-24' },
  { id: 'VE20260004', merchantId: 'M2026006', merchantName: '徐州贾汪潘安湖旅游发展有限公司', talentName: '赵敏', talentPhone: '13951804444', serviceDate: '2026-05-27', serviceScore: 5, qualityScore: 5, efficiencyScore: 5, comment: '景区环境优美，服务周到，体验非常好。', createdAt: '2026-05-27' },
  { id: 'VE20260005', merchantId: 'M2026005', merchantName: '徐州贾汪新东方职业技能培训学校', talentName: '陈涛', talentPhone: '13951805555', serviceDate: '2026-05-23', serviceScore: 4, qualityScore: 5, efficiencyScore: 4, comment: '培训课程质量高，老师专业负责，核销流程顺畅。', createdAt: '2026-05-23' },
  { id: 'VE20260006', merchantId: 'M2026008', merchantName: '徐州贾汪农村商业银行股份有限公司', talentName: '孙丽', talentPhone: '13951806666', serviceDate: '2026-05-28', serviceScore: 4, qualityScore: 4, efficiencyScore: 3, comment: '办理业务效率有待提升，但服务态度很好。', createdAt: '2026-05-28' },
  { id: 'VE20260007', merchantId: 'M2026007', merchantName: '徐州明芯半导体科技有限公司', talentName: '周舟', talentPhone: '13951807777', serviceDate: '2026-05-22', serviceScore: 5, qualityScore: 5, efficiencyScore: 5, comment: '技术咨询非常专业，服务到位。', createdAt: '2026-05-22' },
  { id: 'VE20260008', merchantId: 'M2026011', merchantName: '徐州贾汪区人民医院', talentName: '黄婷', talentPhone: '13951808888', serviceDate: '2026-05-29', serviceScore: 4, qualityScore: 4, efficiencyScore: 3, comment: '医疗服务水平高，但排队时间较长。', createdAt: '2026-05-29' },
];

const INITIAL_RECOMMEND_LISTS: RecommendList[] = [
  {
    id: 'RL2026001',
    name: '2026年5月优质商家推荐名单',
    generatedAt: '2026-05-31',
    merchants: INITIAL_SCORES.filter((s) => s.overallScore >= 4.2).slice(0, 8).map((s, i) => ({
      merchantId: s.merchantId,
      merchantName: s.merchantName,
      overallScore: s.overallScore,
      recommendationScore: Math.round((s.overallScore * 0.6 + (1 - Math.random() * 0.1)) * 100) / 100,
      rank: i + 1,
    })),
    criteria: '综合评分≥4.2分，投诉率<5%，服务质量评分≥4.0',
    status: 'published',
  },
  {
    id: 'RL2026002',
    name: '2026年6月优质商家推荐名单（草稿）',
    generatedAt: '2026-06-02',
    merchants: INITIAL_SCORES.filter((s) => s.overallScore >= 4.0).slice(0, 10).map((s, i) => ({
      merchantId: s.merchantId,
      merchantName: s.merchantName,
      overallScore: s.overallScore,
      recommendationScore: Math.round((s.overallScore * 0.65 + (1 - Math.random() * 0.15)) * 100) / 100,
      rank: i + 1,
    })),
    criteria: '综合评分≥4.0分，投诉率<8%，优质评价占比>60%',
    status: 'draft',
  },
];

function ScorePanel() {
  const [data] = useState(INITIAL_SCORES);
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const filtered = useMemo(() => {
    return data.filter((s) => {
      if (search && !s.merchantName.includes(search)) return false;
      if (districtFilter && s.district !== districtFilter) return false;
      return true;
    });
  }, [data, search, districtFilter]);

  const paged = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page]);

  const stats = useMemo(() => {
    const avg = data.reduce((s, i) => s + i.overallScore, 0) / data.length;
    const highCount = data.filter((s) => s.overallScore >= 4.5).length;
    const lowCount = data.filter((s) => s.overallScore < 3.5).length;
    return { avg: avg.toFixed(1), highCount, lowCount, total: data.length };
  }, [data]);

  const [detailModal, setDetailModal] = useState<MerchantScore | null>(null);

  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><Store size={16} />商户总数</div>
          <div className="evaluation-stat-value text-[#374151]">{stats.total}</div>
        </div>
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><Award size={16} />平均综合评分</div>
          <div className="evaluation-stat-value text-[#6366f1]">{stats.avg}</div>
        </div>
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><ThumbsUp size={16} />优质商家（≥4.5分）</div>
          <div className="evaluation-stat-value text-[#059669]">{stats.highCount}</div>
        </div>
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><Flag size={16} />待改进（{String.fromCharCode(60)}3.5分）</div>
          <div className="evaluation-stat-value text-[#dc2626]">{stats.lowCount}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#e5e7eb] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-[#e5e7eb]">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
              <input className="evaluation-filter-input" placeholder="搜索商户名称..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </div>
            <select className="evaluation-form-select w-36" value={districtFilter} onChange={(e) => { setDistrictFilter(e.target.value); setPage(1); }}>
              <option value="">全部区域</option>
              {DISTRICT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="evaluation-action-btn" onClick={() => {}}><RefreshCw size={14} />刷新</button>
            <button type="button" className="evaluation-action-btn"><Download size={14} />导出</button>
          </div>
        </div>
        <div className="evaluation-table-wrap">
          <table>
            <thead>
              <tr>
                <th>商户名称</th>
                <th>区域</th>
                <th>行业</th>
                <th>综合评分</th>
                <th>服务评分</th>
                <th>质量评分</th>
                <th>环境评分</th>
                <th>响应评分</th>
                <th>上月评分</th>
                <th>趋势</th>
                <th>评价数</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((s) => (
                <tr key={s.id}>
                  <td className="font-medium">{s.merchantName}</td>
                  <td>{s.district}</td>
                  <td><span className="text-xs px-2 py-0.5 rounded bg-[#f3f4f6] text-[#6b7280]">{s.industry}</span></td>
                  <td><StarRating score={s.overallScore} /></td>
                  <td>{s.serviceScore.toFixed(1)}</td>
                  <td>{s.qualityScore.toFixed(1)}</td>
                  <td>{s.environmentScore.toFixed(1)}</td>
                  <td>{s.responseScore.toFixed(1)}</td>
                  <td>{s.lastMonthScore.toFixed(1)}</td>
                  <td>
                    {s.scoreTrend === 'up' ? <TrendingUp size={16} className="text-[#059669]" /> :
                     s.scoreTrend === 'down' ? <TrendingUp size={16} className="text-[#dc2626] rotate-180" /> :
                     <span className="text-[#9ca3af]">—</span>}
                  </td>
                  <td>{s.totalEvaluations}</td>
                  <td>
                    <button type="button" className="evaluation-action-btn text-xs px-2 py-1" onClick={() => setDetailModal(s)}>详情</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4">
          <Pagination current={page} total={filtered.length} pageSize={pageSize} onChange={setPage} />
        </div>
      </div>

      {detailModal && (
        <div className="evaluation-modal-overlay" onClick={() => setDetailModal(null)}>
          <div className="evaluation-modal-content bg-white rounded-xl w-[600px] max-h-[80vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-[#111827]">{detailModal.merchantName}</h3>
                <p className="text-sm text-[#6b7280] mt-1">{detailModal.district} · {detailModal.industry}</p>
              </div>
              <button type="button" onClick={() => setDetailModal(null)} className="p-1 hover:bg-[#f3f4f6] rounded"><X size={20} /></button>
            </div>
            <div className="flex items-center gap-4 mb-6 p-4 bg-[#f9fafb] rounded-lg">
              <div className="text-center">
                <div className="text-3xl font-bold text-[#6366f1]">{detailModal.overallScore.toFixed(1)}</div>
                <div className="text-xs text-[#6b7280] mt-1">综合评分</div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-1 mb-1"><span className="text-xs text-[#6b7280] w-16">服务态度</span><div className="flex-1 h-2 bg-[#e5e7eb] rounded"><div className="h-full bg-[#6366f1] rounded" style={{ width: `${detailModal.serviceScore / 5 * 100}%` }} /></div><span className="text-xs text-[#374151] w-8 text-right">{detailModal.serviceScore.toFixed(1)}</span></div>
                <div className="flex items-center gap-1 mb-1"><span className="text-xs text-[#6b7280] w-16">商品质量</span><div className="flex-1 h-2 bg-[#e5e7eb] rounded"><div className="h-full bg-[#6366f1] rounded" style={{ width: `${detailModal.qualityScore / 5 * 100}%` }} /></div><span className="text-xs text-[#374151] w-8 text-right">{detailModal.qualityScore.toFixed(1)}</span></div>
                <div className="flex items-center gap-1 mb-1"><span className="text-xs text-[#6b7280] w-16">环境设施</span><div className="flex-1 h-2 bg-[#e5e7eb] rounded"><div className="h-full bg-[#6366f1] rounded" style={{ width: `${detailModal.environmentScore / 5 * 100}%` }} /></div><span className="text-xs text-[#374151] w-8 text-right">{detailModal.environmentScore.toFixed(1)}</span></div>
                <div className="flex items-center gap-1"><span className="text-xs text-[#6b7280] w-16">响应速度</span><div className="flex-1 h-2 bg-[#e5e7eb] rounded"><div className="h-full bg-[#6366f1] rounded" style={{ width: `${detailModal.responseScore / 5 * 100}%` }} /></div><span className="text-xs text-[#374151] w-8 text-right">{detailModal.responseScore.toFixed(1)}</span></div>
              </div>
            </div>
            <div className="evaluation-detail-grid">
              <div><div className="evaluation-detail-label">商户编号</div><div className="evaluation-detail-value">{detailModal.merchantId}</div></div>
              <div><div className="evaluation-detail-label">评价总数</div><div className="evaluation-detail-value">{detailModal.totalEvaluations} 条</div></div>
              <div><div className="evaluation-detail-label">上月评分</div><div className="evaluation-detail-value">{detailModal.lastMonthScore.toFixed(1)}</div></div>
              <div><div className="evaluation-detail-label">评分趋势</div><div className="evaluation-detail-value">{detailModal.scoreTrend === 'up' ? '上升' : detailModal.scoreTrend === 'down' ? '下降' : '持平'}</div></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ComplaintPanel() {
  const [data, setData] = useState(INITIAL_COMPLAINTS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | ''>('');
  const [page, setPage] = useState(1);
  const pageSize = 6;
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [detailModal, setDetailModal] = useState<ComplaintRecord | null>(null);
  const [processModal, setProcessModal] = useState<ComplaintRecord | null>(null);
  const [processNote, setProcessNote] = useState('');
  const [processResult, setProcessResult] = useState<ComplaintStatus>('resolved');

  const filtered = useMemo(() => {
    return data.filter((c) => {
      if (search && !c.merchantName.includes(search) && !c.complainant.includes(search)) return false;
      if (statusFilter && c.status !== statusFilter) return false;
      return true;
    });
  }, [data, search, statusFilter]);

  const paged = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page]);

  const stats = useMemo(() => ({
    total: data.length,
    pending: data.filter((c) => c.status === 'pending').length,
    investigating: data.filter((c) => c.status === 'investigating').length,
    resolved: data.filter((c) => c.status === 'resolved').length,
  }), [data]);

  const handleProcess = useCallback(() => {
    if (!processModal || !processNote.trim()) return;
    setData((prev) => prev.map((c) => c.id === processModal.id ? {
      ...c,
      status: processResult,
      handlingNote: processNote,
      resolvedAt: processResult === 'resolved' || processResult === 'dismissed' ? new Date().toISOString().slice(0, 10) : c.resolvedAt,
      handler: '当前管理员',
    } : c));
    setToast({ message: '投诉处理完成', type: 'success' });
    setProcessModal(null);
    setProcessNote('');
  }, [processModal, processNote, processResult]);

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><MessageSquare size={16} />投诉总数</div>
          <div className="evaluation-stat-value text-[#374151]">{stats.total}</div>
        </div>
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><AlertCircle size={16} />待处理</div>
          <div className="evaluation-stat-value text-[#d97706]">{stats.pending}</div>
        </div>
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><Search size={16} />调查中</div>
          <div className="evaluation-stat-value text-[#2563eb]">{stats.investigating}</div>
        </div>
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><CheckCircle2 size={16} />已解决</div>
          <div className="evaluation-stat-value text-[#059669]">{stats.resolved}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#e5e7eb] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-[#e5e7eb]">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
              <input className="evaluation-filter-input" placeholder="搜索商户/投诉人..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </div>
            <select className="evaluation-form-select w-32" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as ComplaintStatus | ''); setPage(1); }}>
              <option value="">全部状态</option>
              {Object.entries(COMPLAINT_STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <button type="button" className="evaluation-action-btn"><RefreshCw size={14} />刷新</button>
        </div>
        <div className="evaluation-table-wrap">
          <table>
            <thead>
              <tr>
                <th>编号</th>
                <th>商户名称</th>
                <th>投诉人</th>
                <th>投诉类型</th>
                <th>投诉内容</th>
                <th>状态</th>
                <th>投诉时间</th>
                <th>处理人</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((c) => (
                <tr key={c.id}>
                  <td className="text-[#6b7280] text-xs font-mono">{c.id}</td>
                  <td className="font-medium">{c.merchantName}</td>
                  <td>{c.complainant}</td>
                  <td><span className="text-xs px-2 py-0.5 rounded bg-[#f3f4f6] text-[#6b7280]">{c.complaintType}</span></td>
                  <td className="max-w-[200px] truncate text-[#6b7280]">{c.description}</td>
                  <td><span className={`evaluation-status-badge evaluation-status-badge--${c.status}`}>{COMPLAINT_STATUS_LABEL[c.status]}</span></td>
                  <td className="text-[#6b7280]">{c.filedAt}</td>
                  <td>{c.handler || <span className="text-[#9ca3af]">—</span>}</td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button type="button" className="evaluation-action-btn text-xs px-2 py-1" onClick={() => setDetailModal(c)}>详情</button>
                      {(c.status === 'pending' || c.status === 'investigating') && (
                        <button type="button" className="evaluation-action-btn evaluation-action-btn--primary text-xs px-2 py-1" onClick={() => { setProcessModal(c); setProcessNote(''); setProcessResult('resolved'); }}>处理</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4">
          <Pagination current={page} total={filtered.length} pageSize={pageSize} onChange={setPage} />
        </div>
      </div>

      {detailModal && (
        <div className="evaluation-modal-overlay" onClick={() => setDetailModal(null)}>
          <div className="evaluation-modal-content bg-white rounded-xl w-[520px] max-h-[80vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#111827]">投诉详情</h3>
              <button type="button" onClick={() => setDetailModal(null)} className="p-1 hover:bg-[#f3f4f6] rounded"><X size={20} /></button>
            </div>
            <div className="evaluation-detail-grid">
              <div><div className="evaluation-detail-label">投诉编号</div><div className="evaluation-detail-value">{detailModal.id}</div></div>
              <div><div className="evaluation-detail-label">商户名称</div><div className="evaluation-detail-value">{detailModal.merchantName}</div></div>
              <div><div className="evaluation-detail-label">投诉人</div><div className="evaluation-detail-value">{detailModal.complainant}</div></div>
              <div><div className="evaluation-detail-label">联系电话</div><div className="evaluation-detail-value">{detailModal.complainantPhone}</div></div>
              <div><div className="evaluation-detail-label">投诉类型</div><div className="evaluation-detail-value">{detailModal.complaintType}</div></div>
              <div><div className="evaluation-detail-label">当前状态</div><div className="evaluation-detail-value"><span className={`evaluation-status-badge evaluation-status-badge--${detailModal.status}`}>{COMPLAINT_STATUS_LABEL[detailModal.status]}</span></div></div>
              <div className="col-span-2"><div className="evaluation-detail-label">投诉内容</div><div className="evaluation-detail-value text-sm leading-relaxed">{detailModal.description}</div></div>
              {detailModal.handlingNote && <div className="col-span-2"><div className="evaluation-detail-label">处理备注</div><div className="evaluation-detail-value text-sm leading-relaxed">{detailModal.handlingNote}</div></div>}
              <div><div className="evaluation-detail-label">投诉时间</div><div className="evaluation-detail-value">{detailModal.filedAt}</div></div>
              <div><div className="evaluation-detail-label">处理时间</div><div className="evaluation-detail-value">{detailModal.resolvedAt || <span className="text-[#9ca3af]">—</span>}</div></div>
            </div>
          </div>
        </div>
      )}

      {processModal && (
        <div className="evaluation-modal-overlay" onClick={() => setProcessModal(null)}>
          <div className="evaluation-modal-content bg-white rounded-xl w-[500px] p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#111827]">处理投诉</h3>
              <button type="button" onClick={() => setProcessModal(null)} className="p-1 hover:bg-[#f3f4f6] rounded"><X size={20} /></button>
            </div>
            <div className="mb-4">
              <div className="evaluation-detail-label mb-1">商户名称</div>
              <div className="text-sm font-medium text-[#374151]">{processModal.merchantName}</div>
            </div>
            <div className="mb-4">
              <div className="evaluation-detail-label mb-1">投诉内容</div>
              <div className="text-sm text-[#6b7280]">{processModal.description}</div>
            </div>
            <div className="mb-4">
              <div className="evaluation-detail-label mb-2">处理结果</div>
              <div className="flex gap-3">
                {(['resolved', 'dismissed', 'investigating'] as ComplaintStatus[]).map((s) => (
                  <label key={s} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="processResult" checked={processResult === s} onChange={() => setProcessResult(s)} className="accent-[#6366f1]" />
                    <span className="text-sm">{COMPLAINT_STATUS_LABEL[s]}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="mb-6">
              <div className="evaluation-detail-label mb-2">处理备注</div>
              <textarea className="evaluation-textarea" placeholder="请输入处理说明..." value={processNote} onChange={(e) => setProcessNote(e.target.value)} rows={3} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="evaluation-action-btn" onClick={() => setProcessModal(null)}>取消</button>
              <button type="button" className="evaluation-action-btn evaluation-action-btn--primary" onClick={handleProcess} disabled={!processNote.trim()}>确认处理</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RecommendPanel() {
  const [lists, setLists] = useState(INITIAL_RECOMMEND_LISTS);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showFilter, setShowFilter] = useState(false);

  const [filterMinScore, setFilterMinScore] = useState(4.0);
  const [filterMinServiceScore, setFilterMinServiceScore] = useState(0);
  const [filterIndustry, setFilterIndustry] = useState('');
  const [filterMinEvaluations, setFilterMinEvaluations] = useState(10);
  const [filterMaxComplaintRate, setFilterMaxComplaintRate] = useState(1);
  const [filterTopN, setFilterTopN] = useState(10);

  const complaintCounts = useMemo(() => {
    const map = new Map<string, number>();
    INITIAL_COMPLAINTS.forEach((c) => {
      map.set(c.merchantId, (map.get(c.merchantId) || 0) + 1);
    });
    return map;
  }, []);

  const handleGenerate = useCallback(() => {
    setIsGenerating(true);
    setTimeout(() => {
      let filtered = INITIAL_SCORES.filter((s) => s.overallScore >= filterMinScore);
      if (filterMinServiceScore > 0) filtered = filtered.filter((s) => s.serviceScore >= filterMinServiceScore);
      if (filterIndustry) filtered = filtered.filter((s) => s.industry === filterIndustry);
      if (filterMinEvaluations > 0) filtered = filtered.filter((s) => s.totalEvaluations >= filterMinEvaluations);
      if (filterMaxComplaintRate < 1) filtered = filtered.filter((s) => (complaintCounts.get(s.merchantId) || 0) / Math.max(s.totalEvaluations, 1) <= filterMaxComplaintRate);
      filtered.sort((a, b) => b.overallScore - a.overallScore);
      const topN = Math.max(1, Math.min(filterTopN, 100));
      filtered = filtered.slice(0, topN);

      const topMerchants = filtered.map((s, i) => ({
        merchantId: s.merchantId,
        merchantName: s.merchantName,
        overallScore: s.overallScore,
        recommendationScore: Math.round((s.overallScore * 0.5 + s.serviceScore * 0.3 + s.qualityScore * 0.2) * 100) / 100,
        rank: i + 1,
      }));

      const parts: string[] = [`综合评分≥${filterMinScore}分`];
      if (filterMinServiceScore > 0) parts.push(`服务质量≥${filterMinServiceScore}分`);
      if (filterIndustry) parts.push(`行业：${filterIndustry}`);
      if (filterMinEvaluations > 0) parts.push(`评价数≥${filterMinEvaluations}`);
      if (filterMaxComplaintRate < 1) parts.push(`投诉率≤${(filterMaxComplaintRate * 100).toFixed(0)}%`);
      parts.push(`取前${topN}名`);

      const newList: RecommendList = {
        id: `RL${Date.now()}`,
        name: `${new Date().toISOString().slice(0, 7)}月优质商家推荐名单`,
        generatedAt: new Date().toISOString().slice(0, 10),
        merchants: topMerchants,
        criteria: parts.join('，'),
        status: 'draft',
      };
      setLists((prev) => [newList, ...prev]);
      setIsGenerating(false);
      setToast({ message: '优质商家推荐名单已生成', type: 'success' });
    }, 1500);
  }, [filterMinScore, filterMinServiceScore, filterIndustry, filterMinEvaluations, filterMaxComplaintRate, filterTopN, complaintCounts]);

  const handlePublish = useCallback((listId: string) => {
    setLists((prev) => prev.map((l) => l.id === listId ? { ...l, status: 'published' } : l));
    setToast({ message: '名单已发布', type: 'success' });
  }, []);

  const handleDelete = useCallback((listId: string) => {
    setLists((prev) => prev.filter((l) => l.id !== listId));
    setToast({ message: '名单已删除', type: 'success' });
  }, []);

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-[#111827]">优质商家推荐名单</h3>
          <p className="text-sm text-[#6b7280] mt-1">根据商户综合评分、服务质量、投诉率等多维数据自动生成推荐名单</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="evaluation-action-btn" onClick={() => setShowFilter((v) => !v)}>
            <SlidersHorizontal size={14} />筛选条件
          </button>
          <button type="button" className="evaluation-action-btn evaluation-action-btn--primary" onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? <><RefreshCw size={14} className="animate-spin" />生成中...</> : <><Award size={14} />生成推荐名单</>}
          </button>
        </div>
      </div>

      {showFilter && (
        <div className="bg-white rounded-xl border border-[#e5e7eb] p-5 mb-4">
          <div className="flex items-center gap-2 mb-4">
            <SlidersHorizontal size={16} className="text-[#6366f1]" />
            <span className="text-sm font-semibold text-[#111827]">推荐筛选条件配置</span>
          </div>
          <div className="grid grid-cols-6 gap-2">
            <div>
              <div className="evaluation-detail-label mb-1">最低综合评分</div>
              <select className="evaluation-form-select text-xs px-2 py-1.5" value={filterMinScore} onChange={(e) => setFilterMinScore(Number(e.target.value))}>
                <option value={3.0}>≥ 3.0 分</option>
                <option value={3.5}>≥ 3.5 分</option>
                <option value={4.0}>≥ 4.0 分</option>
                <option value={4.5}>≥ 4.5 分</option>
              </select>
            </div>
            <div>
              <div className="evaluation-detail-label mb-1">最低服务评分</div>
              <select className="evaluation-form-select text-xs px-2 py-1.5" value={filterMinServiceScore} onChange={(e) => setFilterMinServiceScore(Number(e.target.value))}>
                <option value={0}>不限</option>
                <option value={3.0}>≥ 3.0 分</option>
                <option value={3.5}>≥ 3.5 分</option>
                <option value={4.0}>≥ 4.0 分</option>
                <option value={4.5}>≥ 4.5 分</option>
              </select>
            </div>
            <div>
              <div className="evaluation-detail-label mb-1">行业</div>
              <select className="evaluation-form-select text-xs px-2 py-1.5" value={filterIndustry} onChange={(e) => setFilterIndustry(e.target.value)}>
                <option value="">全部</option>
                {INDUSTRY_OPTIONS.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
              </select>
            </div>
            <div>
              <div className="evaluation-detail-label mb-1">最少评价数</div>
              <select className="evaluation-form-select text-xs px-2 py-1.5" value={filterMinEvaluations} onChange={(e) => setFilterMinEvaluations(Number(e.target.value))}>
                <option value={0}>不限</option>
                <option value={10}>≥ 10 条</option>
                <option value={50}>≥ 50 条</option>
                <option value={100}>≥ 100 条</option>
                <option value={200}>≥ 200 条</option>
              </select>
            </div>
            <div>
              <div className="evaluation-detail-label mb-1">最高投诉率</div>
              <select className="evaluation-form-select text-xs px-2 py-1.5" value={filterMaxComplaintRate} onChange={(e) => setFilterMaxComplaintRate(Number(e.target.value))}>
                <option value={1}>不限</option>
                <option value={0.2}>≤ 20%</option>
                <option value={0.1}>≤ 10%</option>
                <option value={0.05}>≤ 5%</option>
                <option value={0}>无投诉</option>
              </select>
            </div>
            <div>
              <div className="evaluation-detail-label mb-1">推荐数量</div>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  className="evaluation-form-input text-xs px-2 py-1.5 w-16"
                  value={filterTopN}
                  min={1}
                  max={100}
                  onChange={(e) => setFilterTopN(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
                />
                <span className="text-xs text-[#6b7280] whitespace-nowrap">（1-100）</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {lists.map((list) => (
        <div key={list.id} className="bg-white rounded-xl border border-[#e5e7eb] overflow-hidden mb-4">
          <div className="flex items-center justify-between p-4 border-b border-[#e5e7eb] bg-[#f9fafb]">
            <div className="flex items-center gap-3">
              <Award size={20} className="text-[#f59e0b]" />
              <div>
                <h4 className="font-semibold text-[#111827]">{list.name}</h4>
                <p className="text-xs text-[#6b7280]">生成日期：{list.generatedAt} · 筛选条件：{list.criteria}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {list.status === 'draft' ? (
                <>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#fef3c7] text-[#92400e]">草稿</span>
                  <button type="button" className="evaluation-action-btn evaluation-action-btn--success text-xs px-3 py-1" onClick={() => handlePublish(list.id)}>发布</button>
                </>
              ) : (
                <span className="text-xs px-2 py-0.5 rounded bg-[#d1fae5] text-[#065f46]">已发布</span>
              )}
              <button type="button" className="evaluation-action-btn text-xs px-2 py-1"><Download size={12} />导出</button>
              <button type="button" className="evaluation-action-btn evaluation-action-btn--danger text-xs px-2 py-1" onClick={() => handleDelete(list.id)}><Trash2 size={12} />删除</button>
            </div>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-2 gap-3">
              {list.merchants.map((m) => (
                <div key={m.merchantId} className="evaluation-rank-card flex items-center gap-3">
                  <div className={`evaluation-rank-number ${m.rank <= 3 ? 'evaluation-rank-number--top' : ''}`}>{m.rank}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-[#111827] truncate">{m.merchantName}</div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-[#6b7280]">综合评分 <span className="font-semibold text-[#6366f1]">{m.overallScore.toFixed(1)}</span></span>
                      <span className="text-xs text-[#6b7280]">推荐指数 <span className="font-semibold text-[#f59e0b]">{m.recommendationScore.toFixed(2)}</span></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function VerificationPanel() {
  const [data] = useState(INITIAL_VERIFICATION_EVALS);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const filtered = useMemo(() => {
    return data.filter((v) => {
      if (search && !v.merchantName.includes(search) && !v.talentName.includes(search)) return false;
      return true;
    });
  }, [data, search]);

  const paged = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page]);

  const stats = useMemo(() => {
    const avg = data.reduce((s, i) => s + i.serviceScore, 0) / data.length;
    const highCount = data.filter((v) => v.serviceScore >= 4).length;
    return { total: data.length, avgScore: avg.toFixed(1), highCount, lowCount: data.filter((v) => v.serviceScore <= 2).length };
  }, [data]);

  const [detailModal, setDetailModal] = useState<VerificationEval | null>(null);

  return (
    <div>
      <div className="bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] rounded-xl p-6 mb-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <BarChart3 size={24} />
          <h3 className="text-lg font-semibold">核销结果评价</h3>
        </div>
        <p className="text-sm text-white/80">人才在核销消费券/优惠券后，可对商家进行评价。以下为近期评价数据。</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><MessageSquare size={16} />评价总数</div>
          <div className="evaluation-stat-value text-[#374151]">{stats.total}</div>
        </div>
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><Award size={16} />平均服务评分</div>
          <div className="evaluation-stat-value text-[#6366f1]">{stats.avgScore}</div>
        </div>
        <div className="evaluation-stat-card bg-white rounded-xl p-5 border border-[#e5e7eb]">
          <div className="flex items-center gap-2 text-[#6b7280] text-sm mb-1"><ThumbsUp size={16} />好评（≥4分）</div>
          <div className="evaluation-stat-value text-[#059669]">{stats.highCount}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#e5e7eb] overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-[#e5e7eb]">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
            <input className="evaluation-filter-input" placeholder="搜索商户/人才..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <button type="button" className="evaluation-action-btn"><Download size={14} />导出</button>
        </div>
        <div className="evaluation-table-wrap">
          <table>
            <thead>
              <tr>
                <th>商户名称</th>
                <th>评价人才</th>
                <th>联系电话</th>
                <th>服务日期</th>
                <th>服务评分</th>
                <th>质量评分</th>
                <th>效率评分</th>
                <th>评价内容</th>
                <th>评价时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((v) => (
                <tr key={v.id}>
                  <td className="font-medium">{v.merchantName}</td>
                  <td>{v.talentName}</td>
                  <td className="text-[#6b7280]">{v.talentPhone}</td>
                  <td>{v.serviceDate}</td>
                  <td><StarRating score={v.serviceScore} size={14} /></td>
                  <td><StarRating score={v.qualityScore} size={14} /></td>
                  <td><StarRating score={v.efficiencyScore} size={14} /></td>
                  <td className="max-w-[200px] truncate text-[#6b7280]">{v.comment}</td>
                  <td className="text-[#6b7280]">{v.createdAt}</td>
                  <td>
                    <button type="button" className="evaluation-action-btn text-xs px-2 py-1" onClick={() => setDetailModal(v)}>详情</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4">
          <Pagination current={page} total={filtered.length} pageSize={pageSize} onChange={setPage} />
        </div>
      </div>

      {detailModal && (
        <div className="evaluation-modal-overlay" onClick={() => setDetailModal(null)}>
          <div className="evaluation-modal-content bg-white rounded-xl w-[520px] max-h-[80vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#111827]">评价详情</h3>
              <button type="button" onClick={() => setDetailModal(null)} className="p-1 hover:bg-[#f3f4f6] rounded"><X size={20} /></button>
            </div>
            <div className="mb-4 p-4 bg-[#f9fafb] rounded-lg">
              <div className="flex items-center gap-4 mb-3">
                <Store size={20} className="text-[#6366f1]" />
                <div>
                  <div className="font-medium text-[#111827]">{detailModal.merchantName}</div>
                  <div className="text-xs text-[#6b7280]">商户编号：{detailModal.merchantId}</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#6366f1]">{detailModal.serviceScore.toFixed(1)}</div>
                  <div className="text-xs text-[#6b7280]">服务评分</div>
                </div>
                <div className="flex items-center gap-1"><Star size={14} className="text-[#f59e0b]" fill="#f59e0b" /><span className="text-sm">质量 {detailModal.qualityScore.toFixed(1)}</span></div>
                <div className="flex items-center gap-1"><Star size={14} className="text-[#f59e0b]" fill="#f59e0b" /><span className="text-sm">效率 {detailModal.efficiencyScore.toFixed(1)}</span></div>
              </div>
            </div>
            <div className="evaluation-detail-grid">
              <div><div className="evaluation-detail-label">评价人才</div><div className="evaluation-detail-value">{detailModal.talentName}</div></div>
              <div><div className="evaluation-detail-label">联系电话</div><div className="evaluation-detail-value">{detailModal.talentPhone}</div></div>
              <div><div className="evaluation-detail-label">服务日期</div><div className="evaluation-detail-value">{detailModal.serviceDate}</div></div>
              <div><div className="evaluation-detail-label">评价时间</div><div className="evaluation-detail-value">{detailModal.createdAt}</div></div>
              <div className="col-span-2"><div className="evaluation-detail-label">评价内容</div><div className="evaluation-detail-value text-sm leading-relaxed">{detailModal.comment}</div></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MerchantEvaluationShell() {
  const [tab, setTab] = useState<EvalTab>('scores');

  return (
    <div className="evaluation-shell">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <BarChart3 size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">商户评价</h1>
              <p className="text-xs text-gray-400">商户入驻管理 / 商户评价</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            评价系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <div className="evaluation-tabs">
          {[
            { key: 'scores' as EvalTab, label: '服务质量评分', icon: BarChart3 },
            { key: 'complaints' as EvalTab, label: '投诉记录', icon: Flag },
            { key: 'verification' as EvalTab, label: '核销评价', icon: MessageSquare },
            { key: 'recommend' as EvalTab, label: '优质商家推荐', icon: Award },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.key} type="button" className={`evaluation-tab-btn ${tab === t.key ? 'evaluation-tab-btn--active' : ''}`} onClick={() => setTab(t.key)}>
                <Icon size={16} className="inline mr-1.5" style={{ verticalAlign: -2 }} />{t.label}
              </button>
            );
          })}
        </div>

        {tab === 'scores' && <ScorePanel />}
        {tab === 'complaints' && <ComplaintPanel />}
        {tab === 'verification' && <VerificationPanel />}
        {tab === 'recommend' && <RecommendPanel />}
      </main>
    </div>
  );
}

export default MerchantEvaluationShell;
