/**
 * @name 年度清算汇总
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Download, RefreshCw, ChevronLeft, ChevronRight,
  X, CheckCircle2, AlertCircle,
  FileText, Calendar, BarChart3, TrendingUp,
  PieChart, ArrowUpRight,
  FileSpreadsheet,
} from 'lucide-react';
import './style.css';

interface AnnualReport {
  year: string;
  totalSettlements: number;
  totalAmount: number;
  merchantCount: number;
  talentCount: number;
  orderCount: number;
  avgAmount: number;
  growthRate: number;
  status: 'generated' | 'confirmed';
  generatedAt: string;
}

interface MonthlyTrend {
  month: string;
  amount: number;
  count: number;
}

interface CategoryStat {
  category: string;
  amount: number;
  count: number;
  pct: number;
}

interface MerchantAnnualSettlement {
  merchantName: string;
  contactPerson: string;
  phone: string;
  totalOrders: number;
  totalAmount: number;
  settledAmount: number;
  rentAmount: number;
  annualCardAmount: number;
  socialSecurityAmount: number;
  housingFundAmount: number;
  trainingAmount: number;
  otherAmount: number;
  talentCount: number;
}

interface TalentAnnualSettlement {
  talentName: string;
  idNumber: string;
  phone: string;
  merchantName: string;
  rentAmount: number;
  annualCardAmount: number;
  socialSecurityAmount: number;
  housingFundAmount: number;
  trainingAmount: number;
  otherAmount: number;
  totalAmount: number;
  settledAmount: number;
}

const MOCK_ANNUAL_REPORTS: AnnualReport[] = [
  { year: '2026', totalSettlements: 12, totalAmount: 3980000, merchantCount: 22, talentCount: 35, orderCount: 280, avgAmount: 14214, growthRate: 12.5, status: 'generated', generatedAt: '2026-12-31' },
  { year: '2025', totalSettlements: 12, totalAmount: 3538000, merchantCount: 18, talentCount: 28, orderCount: 235, avgAmount: 15055, growthRate: 8.3, status: 'confirmed', generatedAt: '2025-12-31' },
  { year: '2024', totalSettlements: 12, totalAmount: 3267000, merchantCount: 15, talentCount: 22, orderCount: 198, avgAmount: 16500, growthRate: 0, status: 'confirmed', generatedAt: '2024-12-31' },
];

const MOCK_MONTHLY_TREND_2026: MonthlyTrend[] = [
  { month: '1月', amount: 286000, count: 18 },
  { month: '2月', amount: 240000, count: 16 },
  { month: '3月', amount: 352000, count: 22 },
  { month: '4月', amount: 318000, count: 20 },
  { month: '5月', amount: 398000, count: 25 },
  { month: '6月', amount: 425000, count: 28 },
  { month: '7月', amount: 380000, count: 24 },
  { month: '8月', amount: 360000, count: 23 },
  { month: '9月', amount: 420000, count: 26 },
  { month: '10月', amount: 350000, count: 22 },
  { month: '11月', amount: 290000, count: 19 },
  { month: '12月', amount: 260000, count: 17 },
];

const MOCK_CATEGORIES: CategoryStat[] = [
  { category: '租金核销', amount: 1680000, count: 120, pct: 42 },
  { category: '年卡核销', amount: 720000, count: 56, pct: 18 },
  { category: '社保核销', amount: 580000, count: 38, pct: 15 },
  { category: '公积金核销', amount: 460000, count: 34, pct: 12 },
  { category: '培训补贴', amount: 340000, count: 22, pct: 9 },
  { category: '其他', amount: 200000, count: 10, pct: 5 },
];

function formatAmount(n: number): string {
  if (n >= 100000000) return `¥${(n / 100000000).toFixed(2)}亿`;
  if (n >= 10000) return `¥${(n / 10000).toFixed(1)}万`;
  return `¥${n.toLocaleString()}`;
}

const STATUS_LABEL: Record<string, string> = {
  generated: '已生成',
  confirmed: '已确认',
};

const MOCK_MERCHANT_SETTLEMENTS: MerchantAnnualSettlement[] = [
  { merchantName: '徐州明芯半导体科技有限公司', contactPerson: '刘经理', phone: '13800001001', totalOrders: 36, totalAmount: 526000, settledAmount: 526000, rentAmount: 180000, annualCardAmount: 96000, socialSecurityAmount: 120000, housingFundAmount: 80000, trainingAmount: 50000, otherAmount: 0, talentCount: 5 },
  { merchantName: '徐州贾汪网络科技有限公司', contactPerson: '陈主管', phone: '13800001002', totalOrders: 28, totalAmount: 384000, settledAmount: 384000, rentAmount: 120000, annualCardAmount: 72000, socialSecurityAmount: 96000, housingFundAmount: 56000, trainingAmount: 40000, otherAmount: 0, talentCount: 4 },
  { merchantName: '贾汪区大吴街道产业园运营公司', contactPerson: '王主任', phone: '13800001003', totalOrders: 18, totalAmount: 336000, settledAmount: 336000, rentAmount: 144000, annualCardAmount: 48000, socialSecurityAmount: 72000, housingFundAmount: 36000, trainingAmount: 36000, otherAmount: 0, talentCount: 3 },
  { merchantName: '徐州贾汪生物科技有限公司', contactPerson: '赵博士', phone: '13800001004', totalOrders: 24, totalAmount: 432000, settledAmount: 432000, rentAmount: 180000, annualCardAmount: 60000, socialSecurityAmount: 96000, housingFundAmount: 48000, trainingAmount: 48000, otherAmount: 0, talentCount: 4 },
  { merchantName: '贾汪区水利规划设计院', contactPerson: '陈院长', phone: '13800001005', totalOrders: 12, totalAmount: 162000, settledAmount: 162000, rentAmount: 48000, annualCardAmount: 24000, socialSecurityAmount: 42000, housingFundAmount: 24000, trainingAmount: 24000, otherAmount: 0, talentCount: 2 },
  { merchantName: '徐州贾汪职业技术学院', contactPerson: '孙院长', phone: '13800001006', totalOrders: 30, totalAmount: 288000, settledAmount: 288000, rentAmount: 72000, annualCardAmount: 48000, socialSecurityAmount: 84000, housingFundAmount: 36000, trainingAmount: 48000, otherAmount: 0, talentCount: 4 },
  { merchantName: '徐州贾汪现代农业发展研究院', contactPerson: '周教授', phone: '13800001007', totalOrders: 15, totalAmount: 180000, settledAmount: 180000, rentAmount: 60000, annualCardAmount: 36000, socialSecurityAmount: 36000, housingFundAmount: 24000, trainingAmount: 24000, otherAmount: 0, talentCount: 2 },
  { merchantName: '徐州贾汪智能制造有限公司', contactPerson: '吴工', phone: '13800001008', totalOrders: 14, totalAmount: 192000, settledAmount: 192000, rentAmount: 72000, annualCardAmount: 24000, socialSecurityAmount: 48000, housingFundAmount: 24000, trainingAmount: 24000, otherAmount: 0, talentCount: 2 },
  { merchantName: '徐州贾汪新材料重点实验室', contactPerson: '郑主任', phone: '13800001009', totalOrders: 16, totalAmount: 216000, settledAmount: 216000, rentAmount: 72000, annualCardAmount: 36000, socialSecurityAmount: 48000, housingFundAmount: 36000, trainingAmount: 24000, otherAmount: 0, talentCount: 2 },
  { merchantName: '贾汪区转型发展引导基金', contactPerson: '黄总', phone: '13800001010', totalOrders: 20, totalAmount: 264000, settledAmount: 264000, rentAmount: 96000, annualCardAmount: 48000, socialSecurityAmount: 60000, housingFundAmount: 36000, trainingAmount: 24000, otherAmount: 0, talentCount: 3 },
  { merchantName: '徐州贾汪精密机械制造公司', contactPerson: '许主管', phone: '13800001011', totalOrders: 10, totalAmount: 120000, settledAmount: 120000, rentAmount: 36000, annualCardAmount: 24000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 24000, otherAmount: 0, talentCount: 1 },
  { merchantName: '贾汪区人才交流服务中心', contactPerson: '何主任', phone: '13800001012', totalOrders: 22, totalAmount: 240000, settledAmount: 240000, rentAmount: 60000, annualCardAmount: 36000, socialSecurityAmount: 72000, housingFundAmount: 36000, trainingAmount: 36000, otherAmount: 0, talentCount: 3 },
  { merchantName: '徐州贾汪芯片设计有限公司', contactPerson: '马总', phone: '13800001013', totalOrders: 8, totalAmount: 144000, settledAmount: 144000, rentAmount: 60000, annualCardAmount: 24000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 24000, otherAmount: 0, talentCount: 1 },
  { merchantName: '贾汪区环境科学研究所', contactPerson: '杨工', phone: '13800001014', totalOrders: 12, totalAmount: 156000, settledAmount: 156000, rentAmount: 48000, annualCardAmount: 24000, socialSecurityAmount: 36000, housingFundAmount: 24000, trainingAmount: 24000, otherAmount: 0, talentCount: 1 },
  { merchantName: '徐州贾汪汴塘镇文旅发展有限公司', contactPerson: '唐总', phone: '13800001015', totalOrders: 8, totalAmount: 96000, settledAmount: 96000, rentAmount: 24000, annualCardAmount: 12000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 12000, talentCount: 1 },
  { merchantName: '贾汪区人才服务中心', contactPerson: '沈科长', phone: '13800001016', totalOrders: 20, totalAmount: 228000, settledAmount: 228000, rentAmount: 60000, annualCardAmount: 36000, socialSecurityAmount: 60000, housingFundAmount: 36000, trainingAmount: 36000, otherAmount: 0, talentCount: 3 },
  { merchantName: '贾汪区转型发展研究院', contactPerson: '林院长', phone: '13800001017', totalOrders: 6, totalAmount: 72000, settledAmount: 72000, rentAmount: 24000, annualCardAmount: 12000, socialSecurityAmount: 12000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, talentCount: 1 },
  { merchantName: '贾汪区云计算科技有限公司', contactPerson: '陈经理', phone: '13800001018', totalOrders: 10, totalAmount: 108000, settledAmount: 108000, rentAmount: 36000, annualCardAmount: 12000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 24000, otherAmount: 0, talentCount: 2 },
  { merchantName: '贾汪区大泉街道社区服务中心', contactPerson: '张主任', phone: '13800001019', totalOrders: 16, totalAmount: 144000, settledAmount: 144000, rentAmount: 48000, annualCardAmount: 24000, socialSecurityAmount: 36000, housingFundAmount: 12000, trainingAmount: 24000, otherAmount: 0, talentCount: 2 },
  { merchantName: '贾汪区紫庄镇农业合作社', contactPerson: '李社长', phone: '13800001020', totalOrders: 8, totalAmount: 72000, settledAmount: 72000, rentAmount: 24000, annualCardAmount: 12000, socialSecurityAmount: 12000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, talentCount: 1 },
  { merchantName: '贾汪区青山泉镇机械厂', contactPerson: '刘厂长', phone: '13800001021', totalOrders: 10, totalAmount: 96000, settledAmount: 96000, rentAmount: 36000, annualCardAmount: 12000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, talentCount: 1 },
  { merchantName: '贾汪区汴塘镇食品公司', contactPerson: '陈经理', phone: '13800001022', totalOrders: 6, totalAmount: 54000, settledAmount: 54000, rentAmount: 12000, annualCardAmount: 12000, socialSecurityAmount: 12000, housingFundAmount: 6000, trainingAmount: 12000, otherAmount: 0, talentCount: 1 },
];

const MOCK_TALENT_SETTLEMENTS: TalentAnnualSettlement[] = [
  { talentName: '张明', idNumber: '320305199001011234', phone: '13800001001', merchantName: '徐州明芯半导体科技有限公司', rentAmount: 60000, annualCardAmount: 24000, socialSecurityAmount: 36000, housingFundAmount: 24000, trainingAmount: 12000, otherAmount: 0, totalAmount: 156000, settledAmount: 156000 },
  { talentName: '李芳', idNumber: '320305198805152345', phone: '13800001002', merchantName: '徐州贾汪网络科技有限公司', rentAmount: 36000, annualCardAmount: 18000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 102000, settledAmount: 102000 },
  { talentName: '王强', idNumber: '320305199212033456', phone: '13800001003', merchantName: '贾汪区大吴街道产业园运营公司', rentAmount: 48000, annualCardAmount: 12000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 108000, settledAmount: 108000 },
  { talentName: '赵雪', idNumber: '320305198907214567', phone: '13800001004', merchantName: '徐州贾汪生物科技有限公司', rentAmount: 60000, annualCardAmount: 24000, socialSecurityAmount: 36000, housingFundAmount: 18000, trainingAmount: 12000, otherAmount: 0, totalAmount: 150000, settledAmount: 150000 },
  { talentName: '陈浩', idNumber: '320305199103115678', phone: '13800001005', merchantName: '贾汪区水利规划设计院', rentAmount: 24000, annualCardAmount: 12000, socialSecurityAmount: 18000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 78000, settledAmount: 78000 },
  { talentName: '孙莉', idNumber: '320305199406256789', phone: '13800001006', merchantName: '徐州贾汪职业技术学院', rentAmount: 24000, annualCardAmount: 18000, socialSecurityAmount: 36000, housingFundAmount: 12000, trainingAmount: 18000, otherAmount: 0, totalAmount: 108000, settledAmount: 108000 },
  { talentName: '周涛', idNumber: '320305198711187890', phone: '13800001007', merchantName: '徐州贾汪现代农业发展研究院', rentAmount: 36000, annualCardAmount: 12000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 96000, settledAmount: 96000 },
  { talentName: '吴迪', idNumber: '320305199508129012', phone: '13800001008', merchantName: '徐州贾汪智能制造有限公司', rentAmount: 24000, annualCardAmount: 12000, socialSecurityAmount: 18000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 78000, settledAmount: 78000 },
  { talentName: '郑明', idNumber: '320305198711229123', phone: '13800001009', merchantName: '徐州贾汪新材料重点实验室', rentAmount: 36000, annualCardAmount: 18000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 102000, settledAmount: 102000 },
  { talentName: '黄丽', idNumber: '320305199307159234', phone: '13800001010', merchantName: '贾汪区转型发展引导基金', rentAmount: 36000, annualCardAmount: 18000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 102000, settledAmount: 102000 },
  { talentName: '许文', idNumber: '320305198605209345', phone: '13800001011', merchantName: '徐州贾汪精密机械制造公司', rentAmount: 24000, annualCardAmount: 12000, socialSecurityAmount: 18000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 78000, settledAmount: 78000 },
  { talentName: '何静', idNumber: '320305199803129456', phone: '13800001012', merchantName: '贾汪区人才交流服务中心', rentAmount: 24000, annualCardAmount: 12000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 84000, settledAmount: 84000 },
  { talentName: '马丁', idNumber: '320305199009185678', phone: '13800001013', merchantName: '徐州贾汪芯片设计有限公司', rentAmount: 36000, annualCardAmount: 12000, socialSecurityAmount: 18000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 90000, settledAmount: 90000 },
  { talentName: '杨柳', idNumber: '320305199211249012', phone: '13800001014', merchantName: '贾汪区环境科学研究所', rentAmount: 24000, annualCardAmount: 12000, socialSecurityAmount: 18000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 78000, settledAmount: 78000 },
  { talentName: '唐磊', idNumber: '320305199507159123', phone: '13800001015', merchantName: '徐州贾汪汴塘镇文旅发展有限公司', rentAmount: 18000, annualCardAmount: 12000, socialSecurityAmount: 12000, housingFundAmount: 6000, trainingAmount: 12000, otherAmount: 12000, totalAmount: 72000, settledAmount: 72000 },
  { talentName: '沈冰', idNumber: '320305198803279234', phone: '13800001016', merchantName: '贾汪区人才服务中心', rentAmount: 24000, annualCardAmount: 12000, socialSecurityAmount: 24000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 84000, settledAmount: 84000 },
  { talentName: '林峰', idNumber: '320305199308154567', phone: '13800001017', merchantName: '贾汪区转型发展研究院', rentAmount: 24000, annualCardAmount: 12000, socialSecurityAmount: 12000, housingFundAmount: 12000, trainingAmount: 12000, otherAmount: 0, totalAmount: 72000, settledAmount: 72000 },
  { talentName: '陈思雨', idNumber: '320305199605187890', phone: '13800001018', merchantName: '贾汪区云计算科技有限公司', rentAmount: 18000, annualCardAmount: 12000, socialSecurityAmount: 12000, housingFundAmount: 6000, trainingAmount: 12000, otherAmount: 0, totalAmount: 60000, settledAmount: 60000 },
];

const CATEGORY_COLORS = ['#7c3aed', '#2563eb', '#059669', '#d97706', '#dc2626', '#6b7280'];

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div className={`annual-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

function generateDateStr(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function downloadCSV(headers: string[], rows: string[][], filename: string) {
  const bom = '\uFEFF';
  const csv = bom + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function AnnualSettlementShell() {
  const [reports, setReports] = useState<AnnualReport[]>(MOCK_ANNUAL_REPORTS);
  const [selectedYear, setSelectedYear] = useState('2026');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [generating, setGenerating] = useState(false);
  const pageSize = 3;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const currentReport = useMemo(() => reports.find((r) => r.year === selectedYear), [reports, selectedYear]);
  const trendData = useMemo(() => selectedYear === '2026' ? MOCK_MONTHLY_TREND_2026 : MOCK_MONTHLY_TREND_2026.map((m) => ({ ...m, amount: Math.round(m.amount * 0.9), count: Math.round(m.count * 0.85) })), [selectedYear]);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setReports((prev) => {
        if (prev.find((r) => r.year === selectedYear)) return prev;
        return [{ year: selectedYear, totalSettlements: 12, totalAmount: 3980000, merchantCount: 22, talentCount: 35, orderCount: 280, avgAmount: 14214, growthRate: 12.5, status: 'generated', generatedAt: generateDateStr() }, ...prev];
      });
      setGenerating(false);
      showToast(`${selectedYear}年度清算报表及运营报告已生成`, 'success');
    }, 1500);
  };

  const handleExportReport = (year: string) => {
    const report = reports.find((r) => r.year === year);
    if (!report) return;
    const tData = year === '2026' ? MOCK_MONTHLY_TREND_2026 : MOCK_MONTHLY_TREND_2026.map((m) => ({ ...m, amount: Math.round(m.amount * 0.9), count: Math.round(m.count * 0.85) }));

    const sections: string[] = [];

    // ── Section 1: 总账 ──
    sections.push('=== 一、年度清算总账 ===');
    sections.push(['年度', '清算月数', '清算总额', '商户数', '人才数', '订单数', '月均金额', '同比增长率', '状态', '生成时间'].join(','));
    sections.push([report.year, String(report.totalSettlements), String(report.totalAmount), String(report.merchantCount), String(report.talentCount), String(report.orderCount), String(report.avgAmount), `${report.growthRate}%`, STATUS_LABEL[report.status], report.generatedAt].join(','));
    sections.push('');

    // ── Section 2: 月度趋势 ──
    sections.push('=== 二、月度清算趋势 ===');
    sections.push(['月份', '清算金额', '核销笔数'].join(','));
    tData.forEach((m) => sections.push([m.month, String(m.amount), String(m.count)].join(',')));
    sections.push('');

    // ── Section 3: 核销类别 ──
    sections.push('=== 三、核销类别分布 ===');
    sections.push(['核销类别', '核销笔数', '核销金额', '占比(%)'].join(','));
    MOCK_CATEGORIES.forEach((c) => sections.push([c.category, String(c.count), String(c.amount), String(c.pct)].join(',')));
    sections.push('');

    // ── Section 4: 分商户核销总账 ──
    sections.push('=== 四、分商户核销总账 ===');
    sections.push(['商户名称', '联系人', '联系电话', '订单数', '申请总额', '结算金额', '租金核销', '年卡核销', '社保核销', '公积金核销', '培训补贴', '其他', '人才数'].join(','));
    MOCK_MERCHANT_SETTLEMENTS.forEach((m) => sections.push([m.merchantName, m.contactPerson, m.phone, String(m.totalOrders), String(m.totalAmount), String(m.settledAmount), String(m.rentAmount), String(m.annualCardAmount), String(m.socialSecurityAmount), String(m.housingFundAmount), String(m.trainingAmount), String(m.otherAmount), String(m.talentCount)].join(',')));
    sections.push('');

    // ── Section 5: 人才个人优惠类别总额及清算 ──
    sections.push('=== 五、人才个人优惠类别总额及清算 ===');
    sections.push(['人才姓名', '身份证号', '手机号', '所属商户', '租金核销', '年卡核销', '社保核销', '公积金核销', '培训补贴', '其他', '优惠总额', '已清算金额'].join(','));
    MOCK_TALENT_SETTLEMENTS.forEach((t) => sections.push([t.talentName, t.idNumber, t.phone, t.merchantName, String(t.rentAmount), String(t.annualCardAmount), String(t.socialSecurityAmount), String(t.housingFundAmount), String(t.trainingAmount), String(t.otherAmount), String(t.totalAmount), String(t.settledAmount)].join(',')));

    const bom = '\uFEFF';
    const blob = new Blob([bom + sections.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `年度清算报表_${year}_${generateDateStr()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`${year}年度清算报表导出成功`, 'success');
  };

  const handleExportOps = (year: string) => {
    const report = reports.find((r) => r.year === year);
    if (!report) return;
    const tData = year === '2026' ? MOCK_MONTHLY_TREND_2026 : MOCK_MONTHLY_TREND_2026.map((m) => ({ ...m, amount: Math.round(m.amount * 0.9), count: Math.round(m.count * 0.85) }));
    const headers = ['月份', '清算金额', '核销笔数'];
    const rows = tData.map((m) => [m.month, String(m.amount), String(m.count)]);
    downloadCSV(headers, rows, `运营报告_${year}_月度趋势_${generateDateStr()}.csv`);
    showToast(`${year}年度运营报告导出成功`, 'success');
  };

  const maxAmount = Math.max(...trendData.map((m) => m.amount));

  const filtered = reports;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  return (
    <div className="annual-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-600 flex items-center justify-center">
              <BarChart3 size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">年度清算汇总</h1>
              <p className="text-xs text-gray-400">对账结算 / 年度清算汇总</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Year Selector + Actions */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Calendar size={18} className="text-gray-400" />
              <span className="text-sm font-semibold text-gray-800">年度选择</span>
              <div className="flex items-center gap-1.5">
                {['2024', '2025', '2026'].map((year) => (
                  <button
                    key={year}
                    type="button"
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      selectedYear === year
                        ? 'bg-cyan-600 text-white shadow-sm'
                        : 'bg-gray-50 text-gray-600 border border-gray-200 hover:border-cyan-200 hover:text-cyan-700'
                    }`}
                    onClick={() => setSelectedYear(year)}
                  >
                    {year}年
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="annual-btn" onClick={() => showToast('数据已刷新', 'success')}>
                <RefreshCw size={14} />
                刷新
              </button>
              <button
                type="button"
                className={`annual-btn annual-btn--primary ${generating ? 'opacity-70 cursor-not-allowed' : ''}`}
                onClick={handleGenerate}
                disabled={generating}
              >
                <FileSpreadsheet size={14} className={generating ? 'animate-spin' : ''} />
                {generating ? '生成中...' : '生成年度清算报表'}
              </button>
            </div>
          </div>
        </section>

        {/* Current Year Overview */}
        {currentReport && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="annual-summary-card bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-gray-400">{selectedYear}年清算总额</p>
                <BarChart3 size={16} className="text-gray-300" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatAmount(currentReport.totalAmount)}</p>
              {currentReport.growthRate > 0 && (
                <p className="text-xs text-emerald-600 mt-1 flex items-center gap-0.5">
                  <ArrowUpRight size={12} />
                  同比增长 {currentReport.growthRate}%
                </p>
              )}
            </div>
            <div className="annual-summary-card bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-gray-400">商户总数</p>
                <FileText size={16} className="text-gray-300" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{currentReport.merchantCount}</p>
              <p className="text-xs text-gray-400 mt-1">入驻商户</p>
            </div>
            <div className="annual-summary-card bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-gray-400">人才总数</p>
                <FileText size={16} className="text-gray-300" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{currentReport.talentCount}</p>
              <p className="text-xs text-gray-400 mt-1">享受补贴人才</p>
            </div>
            <div className="annual-summary-card bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-gray-400">订单总数</p>
                <FileText size={16} className="text-gray-300" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{currentReport.orderCount}</p>
              <p className="text-xs text-gray-400 mt-1">笔核销订单</p>
            </div>
          </section>
        )}

        {/* Monthly Trend + Category Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Trend */}
          <section className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-gray-400" />
                <h3 className="text-sm font-bold text-gray-800">{selectedYear}年月度趋势</h3>
              </div>
              <span className="text-xs text-gray-400">金额分布</span>
            </div>
            <div className="space-y-3">
              {trendData.map((m) => {
                const barWidth = maxAmount > 0 ? (m.amount / maxAmount) * 100 : 0;
                return (
                  <div key={m.month} className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 w-7 text-right">{m.month}</span>
                    <div className="flex-1 h-7 bg-gray-50 rounded-md overflow-hidden relative">
                      <div
                        className="h-full rounded-md transition-all duration-300"
                        style={{
                          width: `${barWidth}%`,
                          background: 'linear-gradient(90deg, #22d3ee, #06b6d4)',
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-2 w-28 justify-end flex-shrink-0">
                      <span className="text-xs font-mono font-medium text-gray-800">{formatAmount(m.amount)}</span>
                      <span className="text-xs text-gray-400">{m.count}笔</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Category Distribution */}
          <section className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-4">
              <PieChart size={16} className="text-gray-400" />
              <h3 className="text-sm font-bold text-gray-800">核销类别分布</h3>
            </div>
            <div className="space-y-4">
              {MOCK_CATEGORIES.map((cat, idx) => (
                <div key={cat.category}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-sm" style={{ background: CATEGORY_COLORS[idx] }} />
                      <span className="text-sm text-gray-700">{cat.category}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-gray-500">{cat.count}笔</span>
                      <span className="text-xs font-mono font-medium text-gray-800">{formatAmount(cat.amount)}</span>
                      <span className="text-xs text-gray-400 w-8 text-right">{cat.pct}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${cat.pct}%`, background: CATEGORY_COLORS[idx] }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Annual Report List */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileSpreadsheet size={16} className="text-gray-400" />
              <h3 className="text-sm font-bold text-gray-800">年度清算报表列表</h3>
            </div>
            <span className="text-xs text-gray-400">每年1月底自动生成</span>
          </div>

          <div className="divide-y divide-gray-100">
            {paged.map((report) => (
              <div key={report.year} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 hover:bg-gray-50/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-cyan-100 flex items-center justify-center">
                    <BarChart3 size={20} className="text-cyan-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <h4 className="text-sm font-bold text-gray-900">{report.year} 年度清算报表</h4>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        report.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {STATUS_LABEL[report.status]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">
                      结算金额 {formatAmount(report.totalAmount)} · 商户 {report.merchantCount} 家 · 人才 {report.talentCount} 人 · 订单 {report.orderCount} 笔
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" className="annual-btn" onClick={() => handleExportReport(report.year)}>
                    <Download size={14} />
                    完整报表
                  </button>
                  <button type="button" className="annual-btn" onClick={() => handleExportOps(report.year)}>
                    <FileText size={14} />
                    运营报告
                  </button>
                  <div className="relative group">
                    <button type="button" className="annual-btn">
                      <Download size={14} />
                      明细
                    </button>
                    <div className="absolute right-0 top-full mt-1 bg-white rounded-lg border border-gray-200 shadow-lg py-1 min-w-[160px] hidden group-hover:block z-10">
                      <button type="button" className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2" onClick={() => {
                        const mHeaders = ['商户名称', '联系人', '联系电话', '订单数', '申请总额', '结算金额', '租金核销', '年卡核销', '社保核销', '公积金核销', '培训补贴', '其他', '人才数'];
                        const mRows = MOCK_MERCHANT_SETTLEMENTS.map((m) => [m.merchantName, m.contactPerson, m.phone, String(m.totalOrders), String(m.totalAmount), String(m.settledAmount), String(m.rentAmount), String(m.annualCardAmount), String(m.socialSecurityAmount), String(m.housingFundAmount), String(m.trainingAmount), String(m.otherAmount), String(m.talentCount)]);
                        downloadCSV(mHeaders, mRows, `分商户核销总账_${report.year}_${generateDateStr()}.csv`);
                        showToast('商户核销总账已导出', 'success');
                      }}>
                        分商户核销总账
                      </button>
                      <button type="button" className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2" onClick={() => {
                        const tHeaders = ['人才姓名', '身份证号', '手机号', '所属商户', '租金核销', '年卡核销', '社保核销', '公积金核销', '培训补贴', '其他', '优惠总额', '已清算金额'];
                        const tRows = MOCK_TALENT_SETTLEMENTS.map((t) => [t.talentName, t.idNumber, t.phone, t.merchantName, String(t.rentAmount), String(t.annualCardAmount), String(t.socialSecurityAmount), String(t.housingFundAmount), String(t.trainingAmount), String(t.otherAmount), String(t.totalAmount), String(t.settledAmount)]);
                        downloadCSV(tHeaders, tRows, `人才优惠清算明细_${report.year}_${generateDateStr()}.csv`);
                        showToast('人才优惠清算明细已导出', 'success');
                      }}>
                        人才个人优惠明细
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 bg-gray-50/50">
            <p className="text-sm text-gray-400">共 {filtered.length} 份年度报表，第 {safePage}/{totalPages} 页</p>
            <div className="flex items-center gap-1.5">
              <button type="button" className="annual-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) pageNum = i + 1;
                else if (safePage <= 3) pageNum = i + 1;
                else if (safePage >= totalPages - 2) pageNum = totalPages - 4 + i;
                else pageNum = safePage - 2 + i;
                return (
                  <button key={pageNum} type="button" className={`annual-pagination-btn ${safePage === pageNum ? 'annual-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                    {pageNum}
                  </button>
                );
              })}
              <button type="button" className="annual-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* Summary */}
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-start gap-3">
            <FileText size={18} className="text-gray-400 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-1">年度清算说明</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                每年1月底自动生成上一年度的清算报表和运营报告。<strong>完整报表</strong>包含五部分：
                ①年度清算总账 ②月度清算趋势 ③核销类别分布 ④分商户核销总账 ⑤人才个人优惠类别总额及清算。
                运营报告提供全年运营数据分析和趋势洞察，供管理层决策参考。支持导出 CSV 格式。
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AnnualSettlementShell;
