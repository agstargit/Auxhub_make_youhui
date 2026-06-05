/**
 * @name 人才库
 *
 * 功能说明：
 * - 权益数据自动匹配到人才，已存在的人才合并数据、不存在的新增人才数据项
 * - 可查看、搜索、导出人才基本信息及权益记录
 * - 记录操作历史，支持历史操作溯源
 * - 可查看每个人才的权益列表清单及消费情况
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Plus, Download, Upload, Search, ChevronDown, ChevronLeft, ChevronRight,
  Edit2, Trash2, X, CheckCircle2, AlertCircle, RefreshCw, FileText,
  Users, UserCheck, UserX, Clock, BookOpen, GraduationCap,
  LayoutDashboard, DollarSign, Store, Menu, Database, Eye, History,
  Gift, TrendingUp, TrendingDown, Play, Archive,
} from 'lucide-react';
import './style.css';

/* ── Type Definitions ── */

type TalentStatus = 'active' | 'probation' | 'inactive' | 'pending';
type TalentType = 'high_level' | 'urgent_need' | 'high_education' | 'skilled' | 'returned';
type Gender = 'male' | 'female';
type Education = 'phd' | 'master' | 'bachelor' | 'college' | 'other';
type RightType = 'housing' | 'medical' | 'education' | 'transport' | 'subsidy' | 'other';
type RightStatus = 'active' | 'used' | 'expired' | 'frozen';

interface TalentRight {
  id: string;
  talentId: string;
  rightType: RightType;
  rightName: string;
  totalAmount: number;
  usedAmount: number;
  unit: string;
  status: RightStatus;
  source: string;
  issuedAt: string;
  expiresAt: string;
  updatedAt: string;
}

interface OperationLog {
  id: string;
  talentId: string;
  talentName: string;
  action: string;
  detail: string;
  operator: string;
  operatedAt: string;
}

interface Talent {
  id: string;
  name: string;
  idNumber: string;
  gender: Gender;
  phone: string;
  education: Education;
  degree: string;
  school: string;
  major: string;
  title: string;
  position: string;
  company: string;
  talentType: TalentType;
  status: TalentStatus;
  district: string;
  remarks: string;
  createdAt: string;
  updatedAt: string;
  rightsCount: number;
  rightsActive: number;
  lastMatchAt: string;
}

type PoolTab = 'talents' | 'match' | 'history';

/* ── Labels ── */

const STATUS_OPTIONS: { value: TalentStatus | ''; label: string }[] = [
  { value: '', label: '全部状态' },
  { value: 'active', label: '在职' },
  { value: 'probation', label: '试用期' },
  { value: 'inactive', label: '离职' },
  { value: 'pending', label: '待认定' },
];

const TYPE_OPTIONS: { value: TalentType | ''; label: string }[] = [
  { value: '', label: '全部类型' },
  { value: 'high_level', label: '高层次人才' },
  { value: 'urgent_need', label: '急需紧缺人才' },
  { value: 'high_education', label: '高学历人才' },
  { value: 'skilled', label: '技能人才' },
  { value: 'returned', label: '海归人才' },
];

const RIGHT_TYPE_OPTIONS: { value: RightType | ''; label: string }[] = [
  { value: '', label: '全部权益类型' },
  { value: 'housing', label: '住房补贴' },
  { value: 'medical', label: '医疗保障' },
  { value: 'education', label: '教育优惠' },
  { value: 'transport', label: '交通补贴' },
  { value: 'subsidy', label: '生活津贴' },
  { value: 'other', label: '其他' },
];

const RIGHT_STATUS_LABEL: Record<RightStatus, string> = {
  active: '有效',
  used: '已用完',
  expired: '已过期',
  frozen: '已冻结',
};

const RIGHT_TYPE_LABEL: Record<RightType, string> = {
  housing: '住房补贴',
  medical: '医疗保障',
  education: '教育优惠',
  transport: '交通补贴',
  subsidy: '生活津贴',
  other: '其他',
};

const STATUS_LABEL: Record<TalentStatus, string> = {
  active: '在职',
  probation: '试用期',
  inactive: '离职',
  pending: '待认定',
};

const TYPE_LABEL: Record<TalentType, string> = {
  high_level: '高层次人才',
  urgent_need: '急需紧缺人才',
  high_education: '高学历人才',
  skilled: '技能人才',
  returned: '海归人才',
};

const GENDER_LABEL: Record<Gender, string> = {
  male: '男',
  female: '女',
};

const EDUCATION_LABEL: Record<Education, string> = {
  phd: '博士',
  master: '硕士',
  bachelor: '本科',
  college: '大专',
  other: '其他',
};

/* ── Mock Data ── */

const INITIAL_TALENTS: Talent[] = [
  { id: 'T20260001', name: '张明', idNumber: '320305199001011234', gender: 'male', phone: '13800001001', education: 'phd', degree: '工学博士', school: '中国矿业大学', major: '计算机科学与技术', title: '教授', position: '技术总监', company: '徐州明芯半导体科技有限公司', talentType: 'high_level', status: 'active', district: '贾汪区茱萸山街道', remarks: '国家重点人才工程入选者', createdAt: '2025-01-15', updatedAt: '2026-05-20', rightsCount: 4, rightsActive: 3, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260002', name: '李芳', idNumber: '320305198805152345', gender: 'female', phone: '13800001002', education: 'master', degree: '工学硕士', school: '江苏师范大学', major: '通信工程', title: '高级工程师', position: '研发经理', company: '徐州贾汪网络科技有限公司', talentType: 'urgent_need', status: 'active', district: '贾汪区大泉街道', remarks: '5G通信领域专家', createdAt: '2025-03-10', updatedAt: '2026-05-18', rightsCount: 3, rightsActive: 2, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260003', name: '王强', idNumber: '320305199212033456', gender: 'male', phone: '13800001003', education: 'bachelor', degree: '管理学学士', school: '徐州工程学院', major: '工商管理', title: '经济师', position: '运营总监', company: '贾汪区大吴街道产业园运营公司', talentType: 'skilled', status: 'active', district: '贾汪区大吴街道', remarks: '园区运营管理骨干', createdAt: '2025-02-20', updatedAt: '2026-05-15', rightsCount: 2, rightsActive: 1, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260004', name: '赵雪', idNumber: '320305198907214567', gender: 'female', phone: '13800001004', education: 'phd', degree: '理学博士', school: '徐州医科大学', major: '生物医药', title: '研究员', position: '研发总监', company: '徐州贾汪生物科技有限公司', talentType: 'high_level', status: 'active', district: '贾汪区青山泉镇', remarks: '省双创人才', createdAt: '2024-11-01', updatedAt: '2026-05-22', rightsCount: 5, rightsActive: 4, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260005', name: '陈浩', idNumber: '320305199103115678', gender: 'male', phone: '13800001005', education: 'master', degree: '工程硕士', school: '中国矿业大学', major: '水利工程', title: '高级工程师', position: '项目经理', company: '贾汪区水利规划设计院', talentType: 'urgent_need', status: 'active', district: '贾汪区老矿街道', remarks: '', createdAt: '2025-06-01', updatedAt: '2026-04-30', rightsCount: 2, rightsActive: 2, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260006', name: '孙莉', idNumber: '320305199406256789', gender: 'female', phone: '13800001006', education: 'master', degree: '文学硕士', school: '江苏师范大学', major: '教育学', title: '副教授', position: '副院长', company: '徐州贾汪职业技术学院', talentType: 'skilled', status: 'active', district: '贾汪区大泉街道', remarks: '技能人才培养项目负责人', createdAt: '2025-04-10', updatedAt: '2026-05-10', rightsCount: 1, rightsActive: 1, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260007', name: '周涛', idNumber: '320305198711187890', gender: 'male', phone: '13800001007', education: 'phd', degree: '工学博士', school: '浙江大学', major: '人工智能', title: '教授', position: '首席科学家', company: '徐州贾汪现代农业发展研究院', talentType: 'high_level', status: 'active', district: '贾汪区塔山镇', remarks: '国家级领军人才', createdAt: '2024-09-15', updatedAt: '2026-05-25', rightsCount: 6, rightsActive: 5, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260008', name: '吴迪', idNumber: '320305199508129012', gender: 'male', phone: '13800001008', education: 'bachelor', degree: '工学学士', school: '徐州工业职业技术学院', major: '机械工程', title: '工程师', position: '技术主管', company: '徐州贾汪智能制造有限公司', talentType: 'skilled', status: 'probation', district: '贾汪区紫庄镇', remarks: '新引进技能人才', createdAt: '2026-03-01', updatedAt: '2026-05-28', rightsCount: 1, rightsActive: 0, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260009', name: '郑明', idNumber: '320305199211229123', gender: 'male', phone: '13800001009', education: 'phd', degree: '理学博士', school: '中国矿业大学', major: '材料科学', title: '研究员', position: '实验室主任', company: '徐州贾汪新材料重点实验室', talentType: 'high_level', status: 'inactive', district: '贾汪区江庄镇', remarks: '已离职赴海外深造', createdAt: '2024-06-01', updatedAt: '2026-04-01', rightsCount: 3, rightsActive: 0, lastMatchAt: '2026-05-01 02:00:05' },
  { id: 'T20260010', name: '黄丽', idNumber: '320305199307159234', gender: 'female', phone: '13800001010', education: 'master', degree: '管理学硕士', school: '江苏师范大学', major: '金融学', title: '高级经济师', position: '投资总监', company: '贾汪区转型发展引导基金', talentType: 'urgent_need', status: 'active', district: '贾汪区老矿街道', remarks: '金融人才引进计划', createdAt: '2025-08-20', updatedAt: '2026-05-12', rightsCount: 3, rightsActive: 2, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260011', name: '许文', idNumber: '320305198605209345', gender: 'male', phone: '13800001011', education: 'college', degree: '', school: '徐州工业职业技术大学', major: '数控技术', title: '高级技师', position: '生产主管', company: '徐州贾汪精密机械制造公司', talentType: 'skilled', status: 'active', district: '贾汪区汴塘镇', remarks: '市技术能手', createdAt: '2025-01-05', updatedAt: '2026-05-08', rightsCount: 1, rightsActive: 1, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260012', name: '何静', idNumber: '320305199803129456', gender: 'female', phone: '13800001012', education: 'master', degree: '文学硕士', school: '江苏师范大学', major: '英语语言文学', title: '讲师', position: '国际部主管', company: '贾汪区人才交流服务中心', talentType: 'returned', status: 'active', district: '贾汪区大泉街道', remarks: '英国留学归国', createdAt: '2025-09-01', updatedAt: '2026-05-20', rightsCount: 2, rightsActive: 2, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260013', name: '马丁', idNumber: '320305199009185678', gender: 'male', phone: '13800001013', education: 'phd', degree: '工学博士', school: '清华大学', major: '微电子', title: '教授', position: '技术副总裁', company: '徐州贾汪芯片设计有限公司', talentType: 'high_education', status: 'active', district: '贾汪区潘安湖街道', remarks: '芯片产业重点引进', createdAt: '2025-11-10', updatedAt: '2026-05-26', rightsCount: 4, rightsActive: 4, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260014', name: '杨柳', idNumber: '320305199211249012', gender: 'female', phone: '13800001014', education: 'phd', degree: '工学博士', school: '上海交通大学', major: '环境工程', title: '高级工程师', position: '环保技术顾问', company: '贾汪区环境科学研究所', talentType: 'high_education', status: 'probation', district: '贾汪区潘安湖街道', remarks: '博士后出站', createdAt: '2026-04-01', updatedAt: '2026-05-29', rightsCount: 2, rightsActive: 1, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260015', name: '唐磊', idNumber: '320305199507159123', gender: 'male', phone: '13800001015', education: 'bachelor', degree: '艺术学学士', school: '徐州工程学院', major: '数字媒体', title: '设计师', position: '创意总监', company: '徐州贾汪汴塘镇文旅发展有限公司', talentType: 'returned', status: 'active', district: '贾汪区汴塘镇', remarks: '日本留学归国', createdAt: '2025-07-15', updatedAt: '2026-05-22', rightsCount: 1, rightsActive: 0, lastMatchAt: '2026-05-10 02:00:10' },
  { id: 'T20260016', name: '沈冰', idNumber: '320305198803279234', gender: 'female', phone: '13800001016', education: 'master', degree: '公共管理硕士', school: '复旦大学', major: '公共管理', title: '副研究员', position: '人才服务科科长', company: '贾汪区人才服务中心', talentType: 'urgent_need', status: 'active', district: '贾汪区大吴街道', remarks: '人才政策研究专家', createdAt: '2025-02-01', updatedAt: '2026-05-18', rightsCount: 3, rightsActive: 2, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260017', name: '林峰', idNumber: '320305199308154567', gender: 'male', phone: '13800001017', education: 'phd', degree: '理学博士', school: '北京大学', major: '物理学', title: '教授', position: '研究院院长', company: '贾汪区转型发展研究院', talentType: 'high_level', status: 'active', district: '贾汪区大泉街道', remarks: '国家杰青', createdAt: '2024-12-01', updatedAt: '2026-05-28', rightsCount: 5, rightsActive: 4, lastMatchAt: '2026-06-01 02:00:15' },
  { id: 'T20260018', name: '陈思雨', idNumber: '320305199605187890', gender: 'female', phone: '13800001018', education: 'master', degree: '工学硕士', school: '徐州工程学院', major: '软件工程', title: '高级工程师', position: '技术经理', company: '贾汪区云计算科技有限公司', talentType: 'high_education', status: 'pending', district: '贾汪区青山泉镇', remarks: '待认定人才引进', createdAt: '2026-05-01', updatedAt: '2026-05-29', rightsCount: 0, rightsActive: 0, lastMatchAt: '—', },
];

const INITIAL_RIGHTS: TalentRight[] = [
  { id: 'RT20260001', talentId: 'T20260001', rightType: 'housing', rightName: '高层次人才住房补贴', totalAmount: 300000, usedAmount: 0, unit: '元', status: 'active', source: '区委人才办', issuedAt: '2025-02-01', expiresAt: '2028-02-01', updatedAt: '2026-05-20' },
  { id: 'RT20260002', talentId: 'T20260001', rightType: 'medical', rightName: '人才专属医疗保障', totalAmount: 50000, usedAmount: 3200, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-02-01', expiresAt: '2027-02-01', updatedAt: '2026-05-15' },
  { id: 'RT20260003', talentId: 'T20260001', rightType: 'education', rightName: '子女教育补贴', totalAmount: 20000, usedAmount: 8000, unit: '元', status: 'active', source: '教育局', issuedAt: '2025-03-01', expiresAt: '2026-12-31', updatedAt: '2026-04-10' },
  { id: 'RT20260004', talentId: 'T20260001', rightType: 'transport', rightName: '人才交通补贴', totalAmount: 6000, usedAmount: 6000, unit: '元', status: 'used', source: '交通局', issuedAt: '2025-01-01', expiresAt: '2026-01-01', updatedAt: '2026-01-10' },
  { id: 'RT20260005', talentId: 'T20260002', rightType: 'housing', rightName: '急需紧缺人才安家费', totalAmount: 150000, usedAmount: 0, unit: '元', status: 'active', source: '区委人才办', issuedAt: '2025-04-01', expiresAt: '2027-04-01', updatedAt: '2026-05-18' },
  { id: 'RT20260006', talentId: 'T20260002', rightType: 'subsidy', rightName: '人才生活津贴', totalAmount: 36000, usedAmount: 15000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-04-01', expiresAt: '2027-04-01', updatedAt: '2026-05-01' },
  { id: 'RT20260007', talentId: 'T20260002', rightType: 'medical', rightName: '人才专属医疗保障', totalAmount: 30000, usedAmount: 30000, unit: '元', status: 'used', source: '人社局', issuedAt: '2025-04-01', expiresAt: '2026-04-01', updatedAt: '2026-03-20' },
  { id: 'RT20260008', talentId: 'T20260003', rightType: 'subsidy', rightName: '技能人才补贴', totalAmount: 12000, usedAmount: 5000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-03-01', expiresAt: '2026-09-01', updatedAt: '2026-05-15' },
  { id: 'RT20260009', talentId: 'T20260003', rightType: 'education', rightName: '技能提升培训补贴', totalAmount: 8000, usedAmount: 8000, unit: '元', status: 'used', source: '人社局', issuedAt: '2025-06-01', expiresAt: '2026-06-01', updatedAt: '2026-05-10' },
  { id: 'RT20260010', talentId: 'T20260004', rightType: 'housing', rightName: '高层次人才住房补贴', totalAmount: 400000, usedAmount: 0, unit: '元', status: 'active', source: '区委人才办', issuedAt: '2024-12-01', expiresAt: '2027-12-01', updatedAt: '2026-05-22' },
  { id: 'RT20260011', talentId: 'T20260004', rightType: 'medical', rightName: '人才专属医疗保障', totalAmount: 80000, usedAmount: 15000, unit: '元', status: 'active', source: '人社局', issuedAt: '2024-12-01', expiresAt: '2027-12-01', updatedAt: '2026-05-10' },
  { id: 'RT20260012', talentId: 'T20260004', rightType: 'education', rightName: '子女教育补贴', totalAmount: 30000, usedAmount: 12000, unit: '元', status: 'active', source: '教育局', issuedAt: '2025-01-01', expiresAt: '2027-12-31', updatedAt: '2026-04-15' },
  { id: 'RT20260013', talentId: 'T20260004', rightType: 'transport', rightName: '人才交通补贴', totalAmount: 6000, usedAmount: 6000, unit: '元', status: 'used', source: '交通局', issuedAt: '2025-01-01', expiresAt: '2026-01-01', updatedAt: '2026-01-05' },
  { id: 'RT20260014', talentId: 'T20260004', rightType: 'subsidy', rightName: '人才生活津贴', totalAmount: 48000, usedAmount: 22000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-01-01', expiresAt: '2027-12-31', updatedAt: '2026-05-01' },
  { id: 'RT20260015', talentId: 'T20260005', rightType: 'housing', rightName: '急需紧缺人才安家费', totalAmount: 100000, usedAmount: 0, unit: '元', status: 'active', source: '区委人才办', issuedAt: '2025-07-01', expiresAt: '2027-07-01', updatedAt: '2026-04-30' },
  { id: 'RT20260016', talentId: 'T20260005', rightType: 'subsidy', rightName: '人才生活津贴', totalAmount: 24000, usedAmount: 8000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-07-01', expiresAt: '2027-07-01', updatedAt: '2026-04-01' },
  { id: 'RT20260017', talentId: 'T20260006', rightType: 'subsidy', rightName: '技能人才补贴', totalAmount: 12000, usedAmount: 3000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-05-01', expiresAt: '2026-11-01', updatedAt: '2026-05-10' },
  { id: 'RT20260018', talentId: 'T20260007', rightType: 'housing', rightName: '高层次人才住房补贴', totalAmount: 500000, usedAmount: 0, unit: '元', status: 'active', source: '区委人才办', issuedAt: '2024-10-01', expiresAt: '2027-10-01', updatedAt: '2026-05-25' },
  { id: 'RT20260019', talentId: 'T20260007', rightType: 'medical', rightName: '人才专属医疗保障', totalAmount: 100000, usedAmount: 28000, unit: '元', status: 'active', source: '人社局', issuedAt: '2024-10-01', expiresAt: '2027-10-01', updatedAt: '2026-05-20' },
  { id: 'RT20260020', talentId: 'T20260007', rightType: 'education', rightName: '子女教育补贴', totalAmount: 40000, usedAmount: 16000, unit: '元', status: 'active', source: '教育局', issuedAt: '2025-01-01', expiresAt: '2027-12-31', updatedAt: '2026-04-20' },
  { id: 'RT20260021', talentId: 'T20260007', rightType: 'transport', rightName: '人才交通补贴', totalAmount: 6000, usedAmount: 6000, unit: '元', status: 'used', source: '交通局', issuedAt: '2025-01-01', expiresAt: '2026-01-01', updatedAt: '2026-01-08' },
  { id: 'RT20260022', talentId: 'T20260007', rightType: 'subsidy', rightName: '人才生活津贴', totalAmount: 60000, usedAmount: 25000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-01-01', expiresAt: '2027-12-31', updatedAt: '2026-05-01' },
  { id: 'RT20260023', talentId: 'T20260007', rightType: 'other', rightName: '科研启动经费', totalAmount: 1000000, usedAmount: 350000, unit: '元', status: 'active', source: '科技局', issuedAt: '2024-10-01', expiresAt: '2028-10-01', updatedAt: '2026-05-15' },
  { id: 'RT20260024', talentId: 'T20260008', rightType: 'subsidy', rightName: '新引进技能人才补贴', totalAmount: 6000, usedAmount: 0, unit: '元', status: 'frozen', source: '人社局', issuedAt: '2026-04-01', expiresAt: '2027-04-01', updatedAt: '2026-05-28' },
  { id: 'RT20260025', talentId: 'T20260009', rightType: 'housing', rightName: '高层次人才住房补贴', totalAmount: 300000, usedAmount: 0, unit: '元', status: 'frozen', source: '区委人才办', issuedAt: '2024-07-01', expiresAt: '2027-07-01', updatedAt: '2026-04-01' },
  { id: 'RT20260026', talentId: 'T20260009', rightType: 'medical', rightName: '人才专属医疗保障', totalAmount: 50000, usedAmount: 12000, unit: '元', status: 'frozen', source: '人社局', issuedAt: '2024-07-01', expiresAt: '2027-07-01', updatedAt: '2026-04-01' },
  { id: 'RT20260027', talentId: 'T20260009', rightType: 'subsidy', rightName: '人才生活津贴', totalAmount: 36000, usedAmount: 36000, unit: '元', status: 'expired', source: '人社局', issuedAt: '2024-07-01', expiresAt: '2025-07-01', updatedAt: '2025-07-01' },
  { id: 'RT20260028', talentId: 'T20260010', rightType: 'housing', rightName: '急需紧缺人才安家费', totalAmount: 150000, usedAmount: 0, unit: '元', status: 'active', source: '区委人才办', issuedAt: '2025-09-01', expiresAt: '2027-09-01', updatedAt: '2026-05-12' },
  { id: 'RT20260029', talentId: 'T20260010', rightType: 'subsidy', rightName: '人才生活津贴', totalAmount: 24000, usedAmount: 10000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-09-01', expiresAt: '2027-09-01', updatedAt: '2026-05-01' },
  { id: 'RT20260030', talentId: 'T20260010', rightType: 'medical', rightName: '人才专属医疗保障', totalAmount: 30000, usedAmount: 30000, unit: '元', status: 'used', source: '人社局', issuedAt: '2025-09-01', expiresAt: '2026-09-01', updatedAt: '2026-04-15' },
  { id: 'RT20260031', talentId: 'T20260011', rightType: 'subsidy', rightName: '技能人才补贴', totalAmount: 12000, usedAmount: 2000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-02-01', expiresAt: '2026-08-01', updatedAt: '2026-05-08' },
  { id: 'RT20260032', talentId: 'T20260012', rightType: 'housing', rightName: '海归人才安家费', totalAmount: 80000, usedAmount: 0, unit: '元', status: 'active', source: '区委人才办', issuedAt: '2025-10-01', expiresAt: '2027-10-01', updatedAt: '2026-05-20' },
  { id: 'RT20260033', talentId: 'T20260012', rightType: 'other', rightName: '国际交流补贴', totalAmount: 30000, usedAmount: 12000, unit: '元', status: 'active', source: '外专局', issuedAt: '2025-10-01', expiresAt: '2027-10-01', updatedAt: '2026-04-20' },
  { id: 'RT20260034', talentId: 'T20260013', rightType: 'housing', rightName: '高学历人才安家费', totalAmount: 200000, usedAmount: 0, unit: '元', status: 'active', source: '区委人才办', issuedAt: '2025-12-01', expiresAt: '2027-12-01', updatedAt: '2026-05-26' },
  { id: 'RT20260035', talentId: 'T20260013', rightType: 'medical', rightName: '人才专属医疗保障', totalAmount: 60000, usedAmount: 5000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-12-01', expiresAt: '2027-12-01', updatedAt: '2026-05-20' },
  { id: 'RT20260036', talentId: 'T20260013', rightType: 'education', rightName: '子女教育补贴', totalAmount: 20000, usedAmount: 0, unit: '元', status: 'active', source: '教育局', issuedAt: '2026-01-01', expiresAt: '2028-12-31', updatedAt: '2026-05-26' },
  { id: 'RT20260037', talentId: 'T20260013', rightType: 'subsidy', rightName: '人才生活津贴', totalAmount: 36000, usedAmount: 6000, unit: '元', status: 'active', source: '人社局', issuedAt: '2026-01-01', expiresAt: '2028-12-31', updatedAt: '2026-05-01' },
  { id: 'RT20260038', talentId: 'T20260014', rightType: 'subsidy', rightName: '博士后出站补贴', totalAmount: 50000, usedAmount: 0, unit: '元', status: 'active', source: '人社局', issuedAt: '2026-05-01', expiresAt: '2028-05-01', updatedAt: '2026-05-29' },
  { id: 'RT20260039', talentId: 'T20260014', rightType: 'medical', rightName: '人才专属医疗保障', totalAmount: 30000, usedAmount: 30000, unit: '元', status: 'used', source: '人社局', issuedAt: '2026-05-01', expiresAt: '2027-05-01', updatedAt: '2026-05-29' },
  { id: 'RT20260040', talentId: 'T20260015', rightType: 'other', rightName: '海归人才创业启动金', totalAmount: 100000, usedAmount: 50000, unit: '元', status: 'frozen', source: '科技局', issuedAt: '2025-08-01', expiresAt: '2028-08-01', updatedAt: '2026-05-22' },
  { id: 'RT20260041', talentId: 'T20260016', rightType: 'housing', rightName: '急需紧缺人才安家费', totalAmount: 100000, usedAmount: 0, unit: '元', status: 'active', source: '区委人才办', issuedAt: '2025-03-01', expiresAt: '2027-03-01', updatedAt: '2026-05-18' },
  { id: 'RT20260042', talentId: 'T20260016', rightType: 'subsidy', rightName: '人才生活津贴', totalAmount: 36000, usedAmount: 18000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-03-01', expiresAt: '2027-03-01', updatedAt: '2026-05-01' },
  { id: 'RT20260043', talentId: 'T20260016', rightType: 'medical', rightName: '人才专属医疗保障', totalAmount: 30000, usedAmount: 30000, unit: '元', status: 'used', source: '人社局', issuedAt: '2025-03-01', expiresAt: '2026-03-01', updatedAt: '2026-02-28' },
  { id: 'RT20260044', talentId: 'T20260017', rightType: 'housing', rightName: '高层次人才住房补贴', totalAmount: 500000, usedAmount: 100000, unit: '元', status: 'active', source: '区委人才办', issuedAt: '2025-01-01', expiresAt: '2028-01-01', updatedAt: '2026-05-28' },
  { id: 'RT20260045', talentId: 'T20260017', rightType: 'medical', rightName: '人才专属医疗保障', totalAmount: 100000, usedAmount: 20000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-01-01', expiresAt: '2028-01-01', updatedAt: '2026-05-20' },
  { id: 'RT20260046', talentId: 'T20260017', rightType: 'education', rightName: '子女教育补贴', totalAmount: 40000, usedAmount: 10000, unit: '元', status: 'active', source: '教育局', issuedAt: '2025-01-01', expiresAt: '2028-12-31', updatedAt: '2026-04-20' },
  { id: 'RT20260047', talentId: 'T20260017', rightType: 'subsidy', rightName: '人才生活津贴', totalAmount: 60000, usedAmount: 20000, unit: '元', status: 'active', source: '人社局', issuedAt: '2025-01-01', expiresAt: '2028-12-31', updatedAt: '2026-05-01' },
  { id: 'RT20260048', talentId: 'T20260017', rightType: 'other', rightName: '科研启动经费', totalAmount: 2000000, usedAmount: 500000, unit: '元', status: 'active', source: '科技局', issuedAt: '2025-01-01', expiresAt: '2029-01-01', updatedAt: '2026-05-15' },
];

const INITIAL_OPERATIONS: OperationLog[] = [
  { id: 'OP20260001', talentId: 'T20260001', talentName: '张明', action: '权益匹配', detail: '自动匹配住房补贴 300000 元、医疗保障 50000 元，共 4 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260002', talentId: 'T20260001', talentName: '张明', action: '信息更新', detail: '更新工作单位信息', operator: '管理员', operatedAt: '2026-05-20 14:30:00' },
  { id: 'OP20260003', talentId: 'T20260002', talentName: '李芳', action: '权益匹配', detail: '自动匹配安家费 150000 元、生活津贴 36000 元，共 3 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260004', talentId: 'T20260004', talentName: '赵雪', action: '权益匹配', detail: '自动匹配住房补贴 400000 元、医疗保障 80000 元，共 5 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260005', talentId: 'T20260006', talentName: '孙莉', action: '权益匹配', detail: '自动匹配技能人才补贴 12000 元', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260006', talentId: 'T20260007', talentName: '周涛', action: '权益匹配', detail: '自动匹配住房补贴 500000 元、医疗保障 100000 元，共 6 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260007', talentId: 'T20260007', talentName: '周涛', action: '权益消费', detail: '使用医疗保障报销门诊费用 3500 元', operator: '系统自动', operatedAt: '2026-05-20 09:15:00' },
  { id: 'OP20260008', talentId: 'T20260007', talentName: '周涛', action: '权益消费', detail: '使用人才生活津贴 5000 元', operator: '系统自动', operatedAt: '2026-05-01 10:00:00' },
  { id: 'OP20260009', talentId: 'T20260010', talentName: '黄丽', action: '权益匹配', detail: '自动匹配安家费 150000 元、生活津贴 24000 元，共 3 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260010', talentId: 'T20260013', talentName: '马丁', action: '权益匹配', detail: '自动匹配安家费 200000 元、医疗保障 60000 元，共 4 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260011', talentId: 'T20260014', talentName: '杨柳', action: '权益匹配', detail: '自动匹配出站补贴 50000 元、医疗保障 30000 元，共 2 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260012', talentId: 'T20260017', talentName: '林峰', action: '权益消费', detail: '使用住房补贴购买人才公寓，扣除 100000 元', operator: '系统自动', operatedAt: '2026-05-28 16:00:00' },
  { id: 'OP20260013', talentId: 'T20260017', talentName: '林峰', action: '权益匹配', detail: '自动匹配住房补贴 500000 元、医疗保障 100000 元，共 5 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260014', talentId: 'T20260003', talentName: '王强', action: '权益匹配', detail: '自动匹配技能人才补贴 12000 元、培训补贴 8000 元，共 2 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260015', talentId: 'T20260009', talentName: '郑明', action: '状态变更', detail: '人才离职，权益已冻结，住房补贴待后续处理', operator: '系统自动', operatedAt: '2026-04-01 09:00:00' },
  { id: 'OP20260016', talentId: 'T20260008', talentName: '吴迪', action: '新增', detail: '新引进技能人才入库，待认定资格', operator: '管理员', operatedAt: '2026-03-01 10:30:00' },
  { id: 'OP20260017', talentId: 'T20260018', talentName: '陈思雨', action: '新增', detail: '新引进高学历人才入库，待认定资格，暂无权益匹配', operator: '管理员', operatedAt: '2026-05-01 14:00:00' },
  { id: 'OP20260018', talentId: 'T20260015', talentName: '唐磊', action: '权益匹配', detail: '自动匹配创业启动金 100000 元', operator: '系统自动', operatedAt: '2026-05-10 02:00:10' },
  { id: 'OP20260019', talentId: 'T20260005', talentName: '陈浩', action: '权益匹配', detail: '自动匹配安家费 100000 元、生活津贴 24000 元，共 2 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
  { id: 'OP20260020', talentId: 'T20260012', talentName: '何静', action: '权益匹配', detail: '自动匹配安家费 80000 元、国际交流补贴 30000 元，共 2 项权益', operator: '系统自动', operatedAt: '2026-06-01 02:00:15' },
];

/* ── Helper: generate date ── */

function generateDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

/* ── Sub-components ── */

function StatusBadge({ status }: { status: TalentStatus }) {
  return <span className={`pool-status-badge pool-status-badge--${status}`}>{STATUS_LABEL[status]}</span>;
}

function TypeBadge({ type }: { type: TalentType }) {
  return <span className={`pool-type-badge pool-type-badge--${type}`}>{TYPE_LABEL[type]}</span>;
}

function GenderBadge({ gender }: { gender: Gender }) {
  return <span className={`pool-gender-badge pool-gender-badge--${gender}`}>{GENDER_LABEL[gender]}</span>;
}

function RightTypeBadge({ type }: { type: RightType }) {
  return <span className={`pool-right-badge pool-right-badge--${type}`}>{RIGHT_TYPE_LABEL[type]}</span>;
}

function RightStatusBadge({ status }: { status: RightStatus }) {
  return <span className={`pool-right-status-badge pool-right-status-badge--${status}`}>{RIGHT_STATUS_LABEL[status]}</span>;
}

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = window.setTimeout(onClose, 2500);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div className={`pool-toast flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg ${bg}`}>
      <Icon size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button type="button" onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-70" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
        <X size={14} />
      </button>
    </div>
  );
}

/* ── Right Detail Panel (slide-out) ── */

function RightDetailPanel({
  talent,
  rights,
  onClose,
}: {
  talent: Talent;
  rights: TalentRight[];
  onClose: () => void;
}) {
  const stats = useMemo(() => {
    const total = rights.length;
    const active = rights.filter((r) => r.status === 'active').length;
    const totalAmount = rights.reduce((s, r) => s + r.totalAmount, 0);
    const usedAmount = rights.reduce((s, r) => s + r.usedAmount, 0);
    return { total, active, totalAmount, usedAmount };
  }, [rights]);

  return (
    <>
      <div className="pool-panel-overlay" onClick={onClose} />
      <div className="pool-panel-slide">
        <div className="pool-panel-header">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{talent.name} - 权益清单</h2>
            <p className="text-xs text-gray-400 mt-0.5">{talent.id} · {talent.position} · {talent.company}</p>
          </div>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="pool-panel-body space-y-5">
          {/* Summary */}
          <div className="pool-summary-row">
            <div className="pool-summary-item">
              <div className="pool-summary-value text-gray-900">{stats.total}</div>
              <div className="pool-summary-label">权益总数</div>
            </div>
            <div className="pool-summary-item">
              <div className="pool-summary-value text-emerald-600">{stats.active}</div>
              <div className="pool-summary-label">有效中</div>
            </div>
            <div className="pool-summary-item">
              <div className="pool-summary-value text-indigo-600">{stats.totalAmount.toLocaleString()}</div>
              <div className="pool-summary-label">总额度(元)</div>
            </div>
            <div className="pool-summary-item">
              <div className="pool-summary-value text-orange-600">{stats.usedAmount.toLocaleString()}</div>
              <div className="pool-summary-label">已消费(元)</div>
            </div>
          </div>

          {/* Rights List */}
          {rights.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Gift size={36} className="mx-auto mb-3 opacity-40" />
              <p className="text-sm font-medium">暂无权益记录</p>
              <p className="text-xs mt-1">该人才尚未匹配到任何权益</p>
            </div>
          ) : (
            <div className="space-y-3">
              {rights.map((right) => {
                const consumed = right.totalAmount > 0 ? Math.round((right.usedAmount / right.totalAmount) * 100) : 0;
                const barColor = right.status === 'active' ? 'bg-indigo-500' : right.status === 'used' ? 'bg-gray-400' : right.status === 'expired' ? 'bg-red-400' : 'bg-amber-400';
                return (
                  <div key={right.id} className="pool-right-card">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <RightTypeBadge type={right.rightType} />
                        <span className="text-sm font-medium text-gray-900">{right.rightName}</span>
                      </div>
                      <RightStatusBadge status={right.status} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                      <span>总额：{right.totalAmount.toLocaleString()} {right.unit}</span>
                      <span>已用：{right.usedAmount.toLocaleString()} {right.unit} ({consumed}%)</span>
                      <span>来源：{right.source}</span>
                    </div>
                    <div className="pool-progress-bar">
                      <div className={`pool-progress-fill ${barColor}`} style={{ width: `${consumed}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-400 mt-2">
                      <span>发放：{right.issuedAt}</span>
                      <span>到期：{right.expiresAt}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/* ── Operation History Modal ── */

function HistoryModal({
  talentId,
  talentName,
  operations,
  onClose,
}: {
  talentId: string;
  talentName: string;
  operations: OperationLog[];
  onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const pageSize = 6;
  const filtered = useMemo(() => operations.filter((o) => o.talentId === talentId), [operations, talentId]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="pool-modal-overlay" onClick={onClose}>
      <div className="pool-modal-content bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <History size={18} className="text-indigo-500" />
            {talentName} - 操作历史
          </h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {paged.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <History size={32} className="mx-auto mb-3 opacity-40" />
              <p>暂无操作记录</p>
            </div>
          ) : (
            <div className="space-y-3">
              {paged.map((op) => (
                <div key={op.id} className="flex items-start gap-4 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Clock size={14} className="text-indigo-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{op.action}</span>
                      <span className="text-xs text-gray-400">{op.operatedAt}</span>
                    </div>
                    <p className="text-sm text-gray-700">{op.detail}</p>
                    <p className="text-xs text-gray-400 mt-1">操作人：{op.operator}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {filtered.length > pageSize && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/50">
            <p className="text-sm text-gray-400">共 {filtered.length} 条记录</p>
            <div className="flex items-center gap-1.5">
              <button type="button" className="pool-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
                <ChevronLeft size={14} />
              </button>
              <span className="text-sm text-gray-500 px-2">{safePage}/{totalPages}</span>
              <button type="button" className="pool-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Auto-match Modal ── */

function AutoMatchModal({
  onClose,
  onComplete,
}: {
  onClose: () => void;
  onComplete: (result: { matched: number; merged: number; created: number; failed: number }) => void;
}) {
  const [step, setStep] = useState<'preview' | 'running' | 'done'>('preview');
  const [matchResult, setMatchResult] = useState({ matched: 0, merged: 0, created: 0, failed: 0 });
  const [steps, setSteps] = useState([
    { label: '读取权益数据源', status: 'pending' as 'pending' | 'running' | 'done' | 'error' },
    { label: '按身份证号匹配人才库', status: 'pending' as 'pending' | 'running' | 'done' | 'error' },
    { label: '已存在人才合并权益数据', status: 'pending' as 'pending' | 'running' | 'done' | 'error' },
    { label: '不存在人才新增入库', status: 'pending' as 'pending' | 'running' | 'done' | 'error' },
    { label: '生成匹配报告', status: 'pending' as 'pending' | 'running' | 'done' | 'error' },
  ]);

  const matchPreview = useMemo(() => ({
    sourceRecords: 48,
    matchedTalents: 16,
    pendingMatch: 2,
    newTalentCandidates: 1,
  }), []);

  const handleStart = () => {
    setStep('running');
    const stepNames = [...steps];
    const runStep = (index: number) => {
      if (index >= stepNames.length) {
        setStep('done');
        setSteps(stepNames);
        return;
      }
      stepNames[index] = { ...stepNames[index], status: 'running' };
      setSteps([...stepNames]);
      setTimeout(() => {
        stepNames[index] = { ...stepNames[index], status: index === 3 ? 'done' : 'done' };
        setSteps([...stepNames]);
        if (index === 3) {
          setMatchResult({ matched: 16, merged: 14, created: 1, failed: 1 });
        }
        setTimeout(() => runStep(index + 1), 600);
      }, 800);
    };
    runStep(0);
  };

  const handleFinish = () => {
    onComplete(matchResult);
  };

  const statusIcon = (s: 'pending' | 'running' | 'done' | 'error') => {
    if (s === 'done') return <CheckCircle2 size={18} className="text-emerald-500" />;
    if (s === 'running') return <Clock size={18} className="text-blue-500 animate-spin" />;
    if (s === 'error') return <AlertCircle size={18} className="text-red-500" />;
    return <div className="w-4 h-4 rounded-full border-2 border-gray-300" />;
  };

  return (
    <div className="pool-modal-overlay" onClick={step === 'preview' ? undefined : onClose}>
      <div className="pool-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Database size={18} className="text-indigo-500" />
            权益数据自动匹配
          </h2>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>

        {step === 'preview' && (
          <div className="p-6 space-y-4">
            <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100">
              <h3 className="text-sm font-semibold text-indigo-800 mb-3">匹配预览</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: '权益数据源记录', value: matchPreview.sourceRecords },
                  { label: '可匹配人才', value: matchPreview.matchedTalents },
                  { label: '待处理异常', value: matchPreview.pendingMatch },
                  { label: '新人才候选', value: matchPreview.newTalentCandidates },
                ].map((item) => (
                  <div key={item.label} className="bg-white rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-gray-900">{item.value}</div>
                    <div className="text-xs text-gray-400">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              将从人才与权益模块读取未处理的权益数据，按身份证号与人才库进行匹配。
              已有匹配记录的人才将合并权益数据，未匹配到的新数据将创建新的人才档案。匹配结果将生成详细报告。
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" className="pool-action-btn" onClick={onClose}>取消</button>
              <button type="button" className="pool-action-btn pool-action-btn--primary" onClick={handleStart}>
                <Play size={14} />
                开始匹配
              </button>
            </div>
          </div>
        )}

        {step === 'running' && (
          <div className="p-6 space-y-3">
            {steps.map((s, i) => (
              <div key={i} className={`pool-match-step pool-match-step--${s.status}`}>
                {statusIcon(s.status)}
                <span className="text-sm font-medium">{s.label}</span>
              </div>
            ))}
          </div>
        )}

        {step === 'done' && (
          <div className="p-6 space-y-4">
            <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100 text-center">
              <CheckCircle2 size={36} className="mx-auto text-emerald-500 mb-2" />
              <h3 className="text-base font-semibold text-emerald-800">匹配完成</h3>
              <p className="text-xs text-emerald-600 mt-1">权益数据已成功与人才库匹配</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: '成功匹配', value: matchResult.matched, color: 'text-emerald-600' },
                { label: '合并数据', value: matchResult.merged, color: 'text-blue-600' },
                { label: '新增入库', value: matchResult.created, color: 'text-indigo-600' },
                { label: '匹配失败', value: matchResult.failed, color: 'text-red-500' },
              ].map((item) => (
                <div key={item.label} className="bg-white rounded-lg p-3 text-center border border-gray-100">
                  <div className={`text-xl font-bold ${item.color}`}>{item.value}</div>
                  <div className="text-xs text-gray-400">{item.label}</div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" className="pool-action-btn" onClick={handleFinish}>
                关闭
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main Shell ── */

function TalentPoolShell() {
  const [talents, setTalents] = useState<Talent[]>(INITIAL_TALENTS);
  const [rights, setRights] = useState<TalentRight[]>(INITIAL_RIGHTS);
  const [operations, setOperations] = useState<OperationLog[]>(INITIAL_OPERATIONS);
  const [activeTab, setActiveTab] = useState<PoolTab>('talents');
  const [filterStatus, setFilterStatus] = useState<TalentStatus | ''>('');
  const [filterType, setFilterType] = useState<TalentType | ''>('');
  const [rightFilterType, setRightFilterType] = useState<RightType | ''>('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [showAutoMatch, setShowAutoMatch] = useState(false);
  const [viewingRights, setViewingRights] = useState<Talent | null>(null);
  const [viewingHistory, setViewingHistory] = useState<Talent | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const pageSize = 8;

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  const filtered = useMemo(() => {
    return talents.filter((t) => {
      if (filterStatus && t.status !== filterStatus) return false;
      if (filterType && t.talentType !== filterType) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        if (!t.name.toLowerCase().includes(q) && !t.idNumber.includes(q) && !t.phone.includes(q) && !t.company.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [talents, filterStatus, filterType, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage]);

  const resetPage = () => setPage(1);

  const activeTabOptions: { value: PoolTab; label: string; icon: typeof Users }[] = [
    { value: 'talents', label: '人才档案', icon: Users },
    { value: 'match', label: '权益匹配', icon: Database },
    { value: 'history', label: '操作溯源', icon: History },
  ];

  const stats = useMemo(() => {
    const total = talents.length;
    const hasRights = talents.filter((t) => t.rightsCount > 0).length;
    const noRights = talents.filter((t) => t.rightsCount === 0).length;
    const active = talents.filter((t) => t.status === 'active').length;
    return { total, hasRights, noRights, active };
  }, [talents]);

  const handleExport = () => {
    const headers = ['编号', '姓名', '身份证号', '性别', '手机号', '学历', '毕业院校', '专业', '职称', '职务', '工作单位', '人才类型', '状态', '所在地', '权益总数', '有效权益', '最后匹配时间', '备注'];
    const rows = talents.map((t) => [
      t.id, t.name, t.idNumber, GENDER_LABEL[t.gender], t.phone,
      EDUCATION_LABEL[t.education], t.school, t.major, t.title,
      t.position, t.company, TYPE_LABEL[t.talentType], STATUS_LABEL[t.status],
      t.district, t.rightsCount, t.rightsActive, t.lastMatchAt, t.remarks,
    ]);
    const bom = '\uFEFF';
    const csv = bom + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `人才库数据_${generateDate(0)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('导出成功', 'success');
  };

  const handleDelete = (id: string) => {
    setTalents((prev) => prev.filter((t) => t.id !== id));
    setRights((prev) => prev.filter((r) => r.talentId !== id));
    setOperations((prev) => [...prev, {
      id: `OP${String(prev.length + 1).padStart(8, '0')}`,
      talentId: id,
      talentName: talents.find((t) => t.id === id)?.name ?? '',
      action: '删除',
      detail: `从人才库删除档案`,
      operator: '管理员',
      operatedAt: `${generateDate(0)} ${new Date().toTimeString().slice(0, 8)}`,
    }]);
    showToast('已从人才库删除', 'success');
  };

  const handleRefresh = () => {
    showToast('数据已刷新', 'success');
  };

  const handleTabChange = (tab: PoolTab) => {
    setActiveTab(tab);
    resetPage();
  };

  const handleAutoMatchComplete = (result: { matched: number; merged: number; created: number; failed: number }) => {
    setShowAutoMatch(false);
    setOperations((prev) => [...prev, {
      id: `OP${String(prev.length + 1).padStart(8, '0')}`,
      talentId: 'SYSTEM',
      talentName: '系统',
      action: '批量匹配',
      detail: `权益数据自动匹配完成：成功匹配 ${result.matched} 人，合并数据 ${result.merged} 人，新增入库 ${result.created} 人，匹配失败 ${result.failed} 人`,
      operator: '系统自动',
      operatedAt: `${generateDate(0)} ${new Date().toTimeString().slice(0, 8)}`,
    }]);
    setTalents((prev) => prev.map((t) => ({
      ...t,
      lastMatchAt: t.rightsCount > 0 ? `${generateDate(0)} ${new Date().toTimeString().slice(0, 8)}` : t.lastMatchAt,
    })));
    showToast(`匹配完成：成功 ${result.matched} 人，新增 ${result.created} 人`, 'success');
  };

  const talentRights = useCallback((talentId: string) => {
    return rights.filter((r) => r.talentId === talentId);
  }, [rights]);

  const talentOperations = useCallback((talentId: string) => {
    return operations.filter((o) => o.talentId === talentId);
  }, [operations]);

  const allHistoryFiltered = useMemo(() => {
    let list = [...operations];
    if (rightFilterType) {
      list = list.filter((o) => o.action.includes(rightFilterType === 'housing' ? '住房' : rightFilterType === 'medical' ? '医疗' : rightFilterType === 'education' ? '教育' : rightFilterType === 'subsidy' ? '补贴' : ''));
    }
    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      list = list.filter((o) => o.talentName.toLowerCase().includes(q) || o.action.toLowerCase().includes(q) || o.detail.toLowerCase().includes(q));
    }
    return list;
  }, [operations, rightFilterType, searchText]);

  const allHistoryPages = Math.max(1, Math.ceil(allHistoryFiltered.length / pageSize));
  const allHistorySafePage = Math.min(page, allHistoryPages);
  const allHistoryPaged = allHistoryFiltered.slice((allHistorySafePage - 1) * pageSize, allHistorySafePage * pageSize);

  return (
    <div className="pool-shell">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {showAutoMatch && <AutoMatchModal onClose={() => setShowAutoMatch(false)} onComplete={handleAutoMatchComplete} />}

      {viewingRights && (
        <RightDetailPanel
          talent={viewingRights}
          rights={talentRights(viewingRights.id)}
          onClose={() => setViewingRights(null)}
        />
      )}

      {viewingHistory && (
        <HistoryModal
          talentId={viewingHistory.id}
          talentName={viewingHistory.name}
          operations={operations}
          onClose={() => setViewingHistory(null)}
        />
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Archive size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">人才库</h1>
              <p className="text-xs text-gray-400">人才补贴系统 / 人才库</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            系统运行中
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* Stats Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: '人才总数', value: stats.total, color: 'text-gray-900', bg: 'bg-white', icon: Users },
            { label: '已匹配权益', value: stats.hasRights, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Gift },
            { label: '待匹配权益', value: stats.noRights, color: 'text-amber-600', bg: 'bg-amber-50', icon: AlertCircle },
            { label: '在职人才', value: stats.active, color: 'text-blue-600', bg: 'bg-blue-50', icon: UserCheck },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`pool-stat-card rounded-xl p-4 ${stat.bg} border border-gray-100`}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  <Icon size={16} className="text-gray-300" />
                </div>
                <p className={`pool-stat-value ${stat.color}`}>{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Tab Bar */}
        <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex border-b border-gray-100">
            {activeTabOptions.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.value}
                  type="button"
                  className={`px-5 py-3 text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === tab.value ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => handleTabChange(tab.value)}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Talent Archive Tab */}
          {activeTab === 'talents' && (
            <div>
              {/* Filter + Action Bar */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input className="pool-filter-input" placeholder="搜索姓名 / 身份证 / 手机号 / 单位" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
                  </div>
                  <div className="flex items-center gap-2">
                    <select className="pool-form-select w-auto text-sm" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value as TalentStatus | ''); resetPage(); }}>
                      {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                    <select className="pool-form-select w-auto text-sm" value={filterType} onChange={(e) => { setFilterType(e.target.value as TalentType | ''); resetPage(); }}>
                      {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div className="flex-1" />
                  <button type="button" className="pool-action-btn" onClick={handleRefresh}>
                    <RefreshCw size={14} />
                    刷新
                  </button>
                  <button type="button" className="pool-action-btn" onClick={handleExport}>
                    <Download size={14} />
                    导出
                  </button>
                  <button type="button" className="pool-action-btn pool-action-btn--primary" onClick={() => setShowAutoMatch(true)}>
                    <Database size={14} />
                    自动匹配
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="pool-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>编号</th>
                      <th>姓名</th>
                      <th>身份证号</th>
                      <th>人才类型</th>
                      <th>工作单位</th>
                      <th>所在地</th>
                      <th>权益数</th>
                      <th>有效权益</th>
                      <th>最后匹配</th>
                      <th>状态</th>
                      <th style={{ width: 180 }}>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="text-center py-16 text-gray-400">
                          <Search size={32} className="mx-auto mb-3 opacity-40" />
                          <p>暂无符合条件的人才</p>
                          <p className="text-xs mt-1">试试调整筛选条件或执行自动匹配</p>
                        </td>
                      </tr>
                    ) : (
                      paged.map((talent) => (
                        <tr key={talent.id}>
                          <td className="font-mono text-xs text-gray-500">{talent.id}</td>
                          <td className="font-medium text-sm">{talent.name}</td>
                          <td className="font-mono text-xs text-gray-500">{talent.idNumber}</td>
                          <td><TypeBadge type={talent.talentType} /></td>
                          <td className="text-sm max-w-[160px] truncate" title={talent.company}>{talent.company}</td>
                          <td className="text-sm text-gray-500">{talent.district}</td>
                          <td className="text-center">
                            <span className={`inline-flex items-center justify-center min-w-[28px] h-7 rounded-full text-xs font-semibold ${talent.rightsCount > 0 ? 'bg-indigo-50 text-indigo-700' : 'bg-gray-50 text-gray-400'}`}>
                              {talent.rightsCount}
                            </span>
                          </td>
                          <td className="text-center">
                            <span className={`text-xs font-medium ${talent.rightsActive > 0 ? 'text-emerald-600' : 'text-gray-400'}`}>
                              {talent.rightsActive}/{talent.rightsCount}
                            </span>
                          </td>
                          <td className="text-xs text-gray-400 whitespace-nowrap">{talent.lastMatchAt}</td>
                          <td><StatusBadge status={talent.status} /></td>
                          <td>
                            <div className="flex items-center gap-1">
                              <button type="button" className="pool-action-btn" title="查看权益" onClick={() => setViewingRights(talent)}>
                                <Eye size={13} />
                                <span className="hidden sm:inline">权益</span>
                              </button>
                              <button type="button" className="pool-action-btn" title="操作历史" onClick={() => setViewingHistory(talent)}>
                                <History size={13} />
                                <span className="hidden sm:inline">历史</span>
                              </button>
                              <button type="button" className="pool-action-btn pool-action-btn--danger" title="删除" onClick={() => handleDelete(talent.id)}>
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

              {/* Pagination */}
              {filtered.length > 0 && (
                <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/50">
                  <p className="text-sm text-gray-400">共 {filtered.length} 条，第 {safePage}/{totalPages} 页</p>
                  <div className="flex items-center gap-1.5">
                    <button type="button" className="pool-pagination-btn" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>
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
                        <button key={pageNum} type="button" className={`pool-pagination-btn ${safePage === pageNum ? 'pool-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                          {pageNum}
                        </button>
                      );
                    })}
                    <button type="button" className="pool-pagination-btn" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Match Tab */}
          {activeTab === 'match' && (
            <div className="p-6 text-center">
              <div className="max-w-md mx-auto space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto">
                  <Database size={32} className="text-indigo-500" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">权益数据自动匹配</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  从人才与权益模块读取权益数据，按身份证号自动匹配到人才库。
                  已存在的人才合并权益数据，不存在的新增人才数据项。
                </p>
                <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                  {[
                    { label: '现有权益记录', value: rights.length },
                    { label: '已覆盖人才', value: talents.filter((t) => t.rightsCount > 0).length },
                    { label: '待匹配人才', value: talents.filter((t) => t.rightsCount === 0).length },
                    { label: '最近匹配', value: talents.filter((t) => t.lastMatchAt !== '—').length > 0 ? '已执行' : '未执行' },
                  ].map((item) => (
                    <div key={item.label} className="bg-gray-50 rounded-lg p-3">
                      <div className="text-lg font-bold text-gray-900">{item.value}</div>
                      <div className="text-xs text-gray-400">{item.label}</div>
                    </div>
                  ))}
                </div>
                <button type="button" className="pool-action-btn pool-action-btn--primary" onClick={() => setShowAutoMatch(true)}>
                  <Play size={14} />
                  执行自动匹配
                </button>
              </div>
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div>
              <div className="p-4 border-b border-gray-100">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input className="pool-filter-input" placeholder="搜索姓名 / 操作 / 详情" value={searchText} onChange={(e) => { setSearchText(e.target.value); resetPage(); }} />
                  </div>
                  <select className="pool-form-select w-auto text-sm" value={rightFilterType} onChange={(e) => { setRightFilterType(e.target.value as RightType | ''); resetPage(); }}>
                    {RIGHT_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <div className="flex-1" />
                  <button type="button" className="pool-action-btn" onClick={handleRefresh}>
                    <RefreshCw size={14} />
                    刷新
                  </button>
                  <button type="button" className="pool-action-btn">
                    <Download size={14} />
                    导出日志
                  </button>
                </div>
              </div>

              <div className="p-6">
                {allHistoryFiltered.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <History size={32} className="mx-auto mb-3 opacity-40" />
                    <p>暂无操作记录</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {allHistoryPaged.map((op) => (
                      <div key={op.id} className="flex items-start gap-4 p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                        <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center flex-shrink-0">
                          <Clock size={16} className="text-indigo-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{op.action}</span>
                            <span className="text-xs text-gray-400">{op.operatedAt}</span>
                          </div>
                          <p className="text-sm text-gray-700">
                            <span className="font-medium text-gray-900">{op.talentName}</span> - {op.detail}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">操作人：{op.operator}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {allHistoryFiltered.length > pageSize && (
                <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 bg-gray-50/50">
                  <p className="text-sm text-gray-400">共 {allHistoryFiltered.length} 条操作记录</p>
                  <div className="flex items-center gap-1.5">
                    <button type="button" className="pool-pagination-btn" disabled={allHistorySafePage <= 1} onClick={() => setPage(allHistorySafePage - 1)}>
                      <ChevronLeft size={14} />
                    </button>
                    {Array.from({ length: Math.min(allHistoryPages, 7) }, (_, i) => {
                      let pageNum: number;
                      if (allHistoryPages <= 7) {
                        pageNum = i + 1;
                      } else if (allHistorySafePage <= 4) {
                        pageNum = i + 1;
                      } else if (allHistorySafePage >= allHistoryPages - 3) {
                        pageNum = allHistoryPages - 6 + i;
                      } else {
                        pageNum = allHistorySafePage - 3 + i;
                      }
                      return (
                        <button key={pageNum} type="button" className={`pool-pagination-btn ${allHistorySafePage === pageNum ? 'pool-pagination-btn--active' : ''}`} onClick={() => setPage(pageNum)}>
                          {pageNum}
                        </button>
                      );
                    })}
                    <button type="button" className="pool-pagination-btn" disabled={allHistorySafePage >= allHistoryPages} onClick={() => setPage(allHistorySafePage + 1)}>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default TalentPoolShell;
