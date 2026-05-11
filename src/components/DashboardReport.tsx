import React, { useState, useEffect } from 'react';
import { Menu, CheckCircle2, ChevronDown, Award, Briefcase, MapPin, Target, GraduationCap, Heart, AlertCircle, CheckSquare, Star, Lightbulb, ChevronRight, MessageSquare, Info, Edit3, Save, X, Sparkles, Check, FileText, TrendingUp, Zap, BookOpen, Coins, Quote, Wrench, Globe, Plus, Trash2, Crosshair, TrendingDown, User, Users, BarChart2, Calendar, Search, Clock, Building, Building2, Bookmark, Trophy, Medal } from 'lucide-react';
import { motion } from 'motion/react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar } from 'recharts';
import { JobDetails } from '../services/jobService';
import { RecruitmentJobBoard } from './RecruitmentJobBoard';
import { supabase } from '../lib/supabase';
import { JobExtraDetailsModal } from './JobExtraDetailsModal';
import { XMLParser } from 'fast-xml-parser';

interface ReportData {
 clientType: string;
 executiveSummary: string;
 experienceSummary: string;
 hardSkills: {
  certificates: string[];
  education: { title: string; period: string; };
  language: string;
 };
 practicalExperience: {
  experiences: {
   title: string;
   description: string;
  }[];
  keyAchievements: {
   items: { text: string; isHighlighted?: boolean }[];
   award?: {
    title: string;
    organization: string;
   };
  };
 };
 specialNotes: {
  title: string;
  description: string;
 }[];
 swotAnalysis: {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
 };
 sellingPoints: {
  title: string;
  description: string;
 }[];
 expertActionPlan: {
  mindset: string;
  action1: { title: string; description: string; };
  action2: { title: string; description: string; };
  action3: { title: string; description: string; };
 };
 diagnosisResult: {
  type: string;
  typeEnglishName: string;
  typeDescription: string;
  score: number;
  scoreLevel: string;
 };
 coreCompetencies: {
  name: "실무경험" | "자격보유" | "전문교육" | "어학역량" | "직무적합성";
  percentage: number;
 }[];
 coreStrategy: string;
 roadmap: {
  step: string;
  title: string;
  period: string;
  description: string;
  tasks: string[];
 }[];
 qna: {
  question: string;
  answer: string;
 }[];
 adminChecklist: string[];
 encouragementMessage: {
  title: string;
  content: string;
 };
 jobReadiness: {
  overallPercentile: number;
  certificatesPercentile: number;
  educationPercentile: number;
  experiencePercentile: number;
 };
 requiredSkills: {
  name: string;
  percentage: number;
 }[];
 workforceStatus: {
  jobName: string;
  data: { year: string; seekers: number; postings: number; }[];
  growthRate: string;
  supplyDemandRatio: string;
  marketOutlook: string;
 };
 comprehensiveOpinion: {
  evaluation: string[];
  coreStrengths: { title: string; description: string; }[];
  weaknessPriority: { priority: string; title: string; description: string; }[];
  customStrategy: {
   targetCompanies: string[];
   timing: string[];
   channels: string[];
   differentiation: string[];
  };
  expertSuggestion: {
   paragraphs: string[];
   strategy: string;
   outlook: string;
  };
 };
 employmentDuration: {
  large: number;
  medium: number;
  small: number;
 };
 employmentPaths: {
  large: { channels: string[]; strategy: string[]; };
  medium: { channels: string[]; strategy: string[]; };
  small: { channels: string[]; strategy: string[]; };
 };
 companySpecs: {
  large: { specs: string[]; };
  medium: { specs: string[]; };
  small: { specs: string[]; };
 };
 clientStatusAnalysis: {
  currentStatus: string;
  targetStatus: string;
  gapAnalysis: string[];
 };
 recommendedJobs?: {
  jobsCd?: string;
  jobs: {
   title: string;
   matchRate: number;
   reason: string;
   strategy: string;
  }[];
  contingencyPlan: string[];
 };
}

interface ClientData {
 name: string;
 age: string;
 gender?: string;
 schoolName?: string;
 major: string;
 education: string;
 additionalInfo: string;
 desiredJob1: string;
 desiredJob2?: string;
 desiredJobCode1?: string;
 desiredLocation1?: string;
 desiredLocation2?: string;
 issueDate?: string;
 counselorName?: string;
}

interface Props {
 data: ReportData;
 clientData: ClientData;
 jobDetailsList?: JobDetails[];
 isJobsLoading?: boolean;
 onUpdate?: (newData: ReportData) => void;
 isEditing?: boolean;
 setIsEditing?: (isEditing: boolean) => void;
 onChange?: (newData: ReportData) => void;
}

const highlightKeywords = (text: string | undefined) => {
  if (!text) return null;
  const regex = /([가-힣A-Za-z0-9]+(?:능력|기술|지식|자격증|경험|과정|분석|개발|설계|관리|기획|평가|지원|운영|시스템|데이터|서비스|프로젝트|업무|환경|도구|프로그램|솔루션|트렌드|동향|전략|마케팅|디자인|네트워크|보안|엔지니어|전문가|담당자|관리자|책임자|연구원|컨설턴트|기획자|개발자|디자이너|마케터|영업|고객|상담|응대|센터|문의|불만|요구|니즈|경험|가치|관계|소통))/g;
  const parts = text.split(regex);
  return parts.map((part, i) => {
    if (part.match(regex)) {
      return <strong key={i} className="font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-1 rounded">{part}</strong>;
    }
    return part;
  });
};

export const DashboardReport: React.FC<Props> = ({ data, clientData, jobDetailsList, isJobsLoading, onUpdate, isEditing: externalIsEditing, setIsEditing: externalSetIsEditing, onChange }) => {
 const [openQna, setOpenQna] = React.useState<number | null>(null);
 const [checkedItems, setCheckedItems] = React.useState<Set<number>>(new Set());
 const [internalIsEditing, setInternalIsEditing] = useState(false);
 const isEditing = externalIsEditing !== undefined ? externalIsEditing : internalIsEditing;
 const setIsEditing = externalSetIsEditing || setInternalIsEditing;
 const [editableData, setEditableData] = useState<ReportData>(data);
 const [jobCategoryTarget, setJobCategoryTarget] = useState<any>(null);
 const [selectedJobForDetails, setSelectedJobForDetails] = useState<{cd: string, nm: string} | null>(null);
 const [jobProspectData, setJobProspectData] = useState<any>(null);

 useEffect(() => {
   if (clientData.desiredJobCode1) {
     supabase
       .from('job_categories')
       .select('*')
       .eq('id', clientData.desiredJobCode1)
       .single()
       .then(({ data, error }) => {
         if (!error && data) {
           setJobCategoryTarget(data);
         }
       });
       
     // Fetch job prospect data
     fetch(`/api/job-details-extra?jobCd=${clientData.desiredJobCode1}&dtlGb=4`)
       .then(r => r.text())
       .then(xml => {
         const parser = new XMLParser();
         const json = parser.parse(xml);
         if (json && json.salProspect) {
           setJobProspectData(json.salProspect);
         }
       })
       .catch(err => console.error('Failed to fetch job prospect data:', err));
   }
 }, [clientData.desiredJobCode1]);

  const blessings = [
    {
      text: "길이 당신 앞에 나타나기를,\n바람이 언제나 당신의 등 뒤에서 불어오기를.\n태양은 당신의 얼굴 위로 따스하게 내리쬐고,\n비는 당신의 들판 위에 부드럽게 내리기를.",
      author: "아일랜드 켈트족 기도문"
    },
    {
      text: "아름다움이 내 앞에 있기를,\n아름다움이 내 뒤에 있기를,\n아름다움이 내 주위에 있기를.\n나는 아름다움 속에서 언제나 평온하게 걷기를.",
      author: "나바호족 인디언 연가"
    },
    {
      text: "성공은 최종적인 것도 아니고,\n실패는 치명적인 것도 아니다.\n중요한 것은 계속 나아가는 용기다.",
      author: "윈스턴 처칠"
    },
    {
      text: "가장 위대한 영광은\n결코 넘어지지 않는 데 있는 것이 아니라,\n넘어질 때마다 다시 일어나는 데에 있다.",
      author: "넬슨 만델라"
    },
    {
      text: "미래는\n자신의 꿈의 아름다움을 믿는\n사람들의 것이다.",
      author: "엘리너 루스벨트"
    },
    {
      text: "비록 아무도 과거로 돌아가\n새 출발을 할 순 없지만,\n누구나 지금 시작해 새 엔딩을 만들 수 있다.",
      author: "카를 바르트"
    },
    {
      text: "나무를 심기 가장 좋은 시기는\n20년 전이었다.\n두 번째로 좋은 시기는 바로 지금이다.",
      author: "아프리카 속담"
    }
  ];
  const [blessingIndex] = useState(() => Math.floor(Math.random() * blessings.length));

 useEffect(() => {
  setEditableData(data);
 }, [data, isEditing]);

 useEffect(() => {
  if (onChange) {
   onChange(editableData);
  }
 }, [editableData, onChange]);

  const [activeSection, setActiveSection] = useState<string>('header');
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [hiddenSections, setHiddenSections] = useState<Set<string>>(new Set());

  const DeleteButton = ({ id }: { id: string }) => {
    if (!isEditing || id === 'header') return null;
    return (
      <button 
        onClick={() => setHiddenSections(prev => new Set(prev).add(id))} 
        className="absolute top-4 right-4 p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors z-10 print:hidden"
        title="이 카테고리 삭제"
      >
        <Trash2 className="w-5 h-5" />
      </button>
    );
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -80% 0px' }
    );

    const sections = [
      'header', 'hard-skills', 'practical-experience', 'executive-summary', 'competency-evaluation', 'swot', 
      'action-plan', 'roadmap', 'recommended-jobs', 'job-details', 'interview', 'required-skills', 'workforce-status', 'comprehensive-opinion', 'core-strengths', 'weakness-priority', 'custom-strategy', 'employment-duration', 'employment-paths', 'company-specs', 'client-status-analysis', 'expert-suggestion'
    ];

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [editableData, isJobsLoading, jobDetailsList]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const formatPercentile = (percentile: number) => {
    if (percentile <= 50) return `상위 ${percentile}%`;
    return `하위 ${100 - percentile}%`;
  };

  const navItems = [
    { id: 'header', label: '기본 정보', icon: User },
    { id: 'hard-skills', label: '핵심보유스펙', icon: Award },
    { id: 'practical-experience', label: '실무경험 및 성과', icon: Briefcase },
    { id: 'executive-summary', label: '내담자 특이사항', icon: Quote },
    { id: 'competency-evaluation', label: '종합역량평가', icon: TrendingUp },
    { id: 'swot', label: 'SWOT 분석', icon: Target },
    { id: 'action-plan', label: '전문가 제언 및 액션플랜', icon: Lightbulb },
    { id: 'roadmap', label: '취업 성공 로드맵', icon: TrendingUp },
    { id: 'recommended-jobs', label: '유사 가능 직무 추천', icon: Plus },
    { id: 'job-details', label: '직무 상세 분석', icon: Briefcase },
    { id: 'interview', label: '현직자 인터뷰', icon: MessageSquare },
    { id: 'required-skills', label: '요구 직무능력', icon: Users },
    { id: 'workforce-status', label: '인력 현황 및 전망', icon: BarChart2 },
    { id: 'comprehensive-opinion', label: '종합의견 및 제언', icon: Lightbulb },
    { id: 'core-strengths', label: '핵심 강점 활용 전략', icon: CheckCircle2 },
    { id: 'weakness-priority', label: '약점 보완 우선순위', icon: AlertCircle },
    { id: 'custom-strategy', label: '맞춤형 취업 전략 제안', icon: TrendingUp },
    { id: 'employment-duration', label: '기업규모별 취업소요기간', icon: Clock },
    { id: 'employment-paths', label: '기업규모별 취업경로', icon: Target },
    { id: 'company-specs', label: '기업규모별 합격 스펙', icon: Bookmark },
    { id: 'client-status-analysis', label: '내담자 현황 분석', icon: TrendingUp },
    { id: 'expert-suggestion', label: '전문가 최종 제언', icon: Lightbulb },
  ];

 const toggleQna = (index: number) => {
  if (openQna === index) {
   setOpenQna(null);
  } else {
   setOpenQna(index);
  }
 };

 const handleSave = () => {
  if (onUpdate) {
   onUpdate(editableData);
  }
  setIsEditing(false);
 };

 const handleCancel = () => {
  setEditableData(data);
  setIsEditing(false);
 };

 const updateDiagnosis = (field: keyof ReportData['diagnosisResult'], value: string | number) => {
  setEditableData(prev => ({
   ...prev,
   diagnosisResult: {
    ...prev.diagnosisResult,
    [field]: value
   }
  }));
 };

 const updateCompetency = (index: number, value: number) => {
  const newCompetencies = [...editableData.coreCompetencies];
  newCompetencies[index] = { ...newCompetencies[index], percentage: value };
  setEditableData(prev => ({ ...prev, coreCompetencies: newCompetencies }));
 };

 const updateRoadmap = (index: number, field: keyof ReportData['roadmap'][0], value: any) => {
  const newRoadmap = [...editableData.roadmap];
  newRoadmap[index] = { ...newRoadmap[index], [field]: value };
  setEditableData(prev => ({ ...prev, roadmap: newRoadmap }));
 };

 const updateQna = (index: number, field: keyof ReportData['qna'][0], value: string) => {
  const newQna = [...editableData.qna];
  newQna[index] = { ...newQna[index], [field]: value };
  setEditableData(prev => ({ ...prev, qna: newQna }));
 };

 const updateAdminChecklist = (index: number, value: string) => {
  const newChecklist = [...editableData.adminChecklist];
  newChecklist[index] = value;
  setEditableData(prev => ({ ...prev, adminChecklist: newChecklist }));
 };

 const updateEncouragement = (field: keyof ReportData['encouragementMessage'], value: string) => {
  setEditableData(prev => ({
   ...prev,
   encouragementMessage: {
    ...prev.encouragementMessage,
    [field]: value
   }
  }));
 };

 const updateRequiredSkills = (index: number, field: keyof ReportData['requiredSkills'][0], value: string | number) => {
  const newSkills = [...editableData.requiredSkills];
  newSkills[index] = { ...newSkills[index], [field]: value };
  setEditableData(prev => ({ ...prev, requiredSkills: newSkills }));
 };

 const renderSwotSection = (
  title: string,
  letter: string,
  bgClass: string,
  borderClass: string,
  textClass: string,
  iconBgClass: string,
  items: string[],
  category: keyof ReportData['swotAnalysis']
 ) => (
  <div className={`${bgClass} p-5 rounded-xl border ${borderClass} `}>
   <div className="flex items-center gap-2 mb-3">
    <div className={`w-8 h-8 rounded-lg ${iconBgClass} flex items-center justify-center ${textClass} font-medium text-lg`}>{letter}</div>
    <h3 className={`font-medium ${textClass}`}>{title}</h3>
   </div>
   <ul className="space-y-2">
    {items.map((item, idx) => (
     <li key={idx} className="flex items-start gap-2">
      <span className={`${textClass} mt-1`}>•</span>
      {isEditing ? (
       <div className="flex-1 flex gap-2">
        <input
         type="text"
         className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[15px] text-slate-700 dark:text-slate-300"
         value={item}
         onChange={(e) => {
          const newArr = [...editableData.swotAnalysis[category]];
          newArr[idx] = e.target.value;
          setEditableData({
           ...editableData,
           swotAnalysis: { ...editableData.swotAnalysis, [category]: newArr }
          });
         }}
        />
        <button
         onClick={() => {
          const newArr = editableData.swotAnalysis[category].filter((_, i) => i !== idx);
          setEditableData({
           ...editableData,
           swotAnalysis: { ...editableData.swotAnalysis, [category]: newArr }
          });
         }}
         className="p-2 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
        >
         <Trash2 className="w-4 h-4" />
        </button>
       </div>
      ) : (
       <span className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">{item}</span>
      )}
     </li>
    ))}
   </ul>
   {isEditing && (
    <button
     onClick={() => {
      setEditableData({
       ...editableData,
       swotAnalysis: {
        ...editableData.swotAnalysis,
        [category]: [...editableData.swotAnalysis[category], '']
       }
      });
     }}
     className={`mt-3 flex items-center gap-1 text-[15px] font-medium ${textClass} opacity-80 hover:opacity-100 transition-opacity`}
    >
     <Plus className="w-4 h-4" />
     항목 추가
    </button>
   )}
  </div>
 );

 return (
  <div className="bg-[#F9F9F9] dark:bg-[#000000] text-slate-800 dark:text-slate-300 font-sans p-4 sm:p-8 rounded-xl w-full max-w-6xl mx-auto relative text-[15px] transition-colors duration-300 space-y-6 sm:space-y-8">
      
      {/* Floating Navigation Popup */}
      <div className="fixed bottom-8 right-8 z-50 print:hidden">
        {/* Popup Menu */}
        <div className={`absolute bottom-20 right-0 w-64 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-xl border border-slate-200 dark:border-[#333333] rounded-2xl shadow-2xl p-4 transition-all duration-300 origin-bottom-right ${isNavOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}`}>
          <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Contents</h3>
            <button onClick={() => setIsNavOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          <nav className="space-y-1 max-h-[60vh] overflow-y-auto scrollbar-hide pr-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              
              if (item.id === 'hard-skills' && !editableData.hardSkills) return null;
              if (item.id === 'swot' && !editableData.swotAnalysis) return null;
              if (item.id === 'action-plan' && !editableData.expertActionPlan) return null;
              if (item.id === 'job-details' && !isJobsLoading && (!jobDetailsList || jobDetailsList.length === 0)) return null;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (hiddenSections.has(item.id)) {
                      setHiddenSections(prev => {
                        const next = new Set(prev);
                        next.delete(item.id);
                        return next;
                      });
                      setTimeout(() => scrollToSection(item.id), 100);
                    } else {
                      scrollToSection(item.id);
                      setIsNavOpen(false);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive 
                      ? 'bg-slate-100 dark:bg-[#1A1A1A] text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200 dark:border-[#333333]' 
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#1A1A1A] hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <div className={`flex items-center gap-3 ${hiddenSections.has(item.id) ? 'opacity-50' : 'opacity-100'}`}>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                    <span className={hiddenSections.has(item.id) ? 'line-through' : ''}>{item.label}</span>
                  </div>
                  {hiddenSections.has(item.id) && (
                    <span className="text-[10px] text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 dark:text-indigo-400 px-2 py-0.5 rounded-full font-bold">복구</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Floating Button */}
        <button
          onClick={() => setIsNavOpen(!isNavOpen)}
          className="w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-indigo-500/30"
        >
          {isNavOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>
   {/* Edit Controls removed from here */}

   {/* Blessing Card */}
   <div className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] p-8 sm:p-10 rounded-xl mb-8 border border-indigo-500/20 shadow-xl relative overflow-hidden print:hidden">
     {/* Decorative elements */}
     <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -tranne-y-1/2 translate-x-1/2"></div>
     <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
     <div className="relative z-10 flex flex-col items-center text-center">
       <Sparkles className="w-8 h-8 text-indigo-400 mb-6 opacity-80" />
       <p className="text-lg sm:text-xl md:text-2xl font-serif text-slate-200 leading-relaxed whitespace-pre-wrap italic">
         "{blessings[blessingIndex].text}"
       </p>
       <div className="mt-8 pt-6 border-t border-slate-700/50 w-full max-w-sm">
         <span className="text-sm font-medium text-slate-400 tracking-wider">
           — {blessings[blessingIndex].author} —
         </span>
       </div>
     </div>
   </div>

   {/* Header */}
   <div id="header" className="scroll-mt-8">
     {/* Blue Title Box */}
     <div className="bg-[#2554e3] text-white p-8 sm:p-10 rounded-xl mb-6 shadow-sm">
       <div className="flex items-start gap-4">
         <FileText className="w-8 h-8 mt-1 opacity-90" />
         <div>
           <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">직업역량 정밀진단 리포트</h1>
           <p className="text-blue-200 text-base sm:text-lg mb-8 font-medium">Career Competency Assessment Report</p>
           <p className="text-blue-100 text-sm">발행일: {clientData.issueDate || '2026년 3월 30일'}</p>
         </div>
       </div>
     </div>

     {/* Client Info Card */}
     <div className="bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] shadow-sm">
       <div className="flex items-center gap-3 mb-8">
         <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
         <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">내담자 기본정보</h2>
       </div>
       
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-y-6 gap-x-12 text-[15px]">
         {/* Left Column */}
         <div className="grid grid-cols-[100px_1fr] gap-y-5 items-center">
           <span className="text-slate-500 font-medium">성명 / 연령</span>
           <span className="font-medium text-slate-900 dark:text-slate-100">{clientData.name || 'OOO'} / 만 {clientData.age || 'XX'}세</span>
           
           <span className="text-slate-500 font-medium">학력</span>
           <span className="font-medium text-slate-900 dark:text-slate-100">{clientData.schoolName || 'OO대학교'} {clientData.major ? clientData.major : (clientData.schoolName ? '' : '경영학부')}</span>
           
           <span className="text-slate-500 font-medium">근무경력</span>
           <span className="font-medium text-slate-900 dark:text-slate-100">{editableData.experienceSummary || '신입'}</span>
         </div>
         
         {/* Right Column */}
         <div className="grid grid-cols-[100px_1fr] gap-y-5 items-start">
           <span className="text-slate-500 font-medium mt-1.5">희망직무</span>
           <div className="flex flex-wrap gap-2">
             {clientData.desiredJob1 && (
               <span className="px-4 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-medium">
                 1순위: {clientData.desiredJob1}
               </span>
             )}
             {clientData.desiredJob2 && (
               <span className="px-4 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-medium">
                 2순위: {clientData.desiredJob2}
               </span>
             )}
           </div>
           
           <span className="text-slate-500 font-medium mt-1">희망지역</span>
           <span className="font-medium text-slate-900 dark:text-slate-100 mt-1">
             {clientData.desiredLocation1 || '전국'} {clientData.desiredLocation2 ? `(${clientData.desiredLocation2} 선호)` : ''}
           </span>
         </div>
       </div>
     </div>
   </div>



   {/* Hard Skills */}
      {editableData.hardSkills && (
        <div id="hard-skills" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('hard-skills') ? 'hidden' : ''}`}>
        <DeleteButton id="hard-skills" />
     <div className="flex items-center gap-3 mb-8 border-b border-slate-100 dark:border-[#262626] pb-4">
      <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg">
       <Award className="w-6 h-6 text-blue-600 dark:text-blue-400" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">핵심보유스펙</h2>
     </div>
     
     <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
      {/* Left Column: Certificates */}
      <div>
       <div className="flex items-center gap-2 mb-4">
        <Award className="w-5 h-5 text-orange-500" />
        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">자격증 ({editableData.hardSkills.certificates?.length || 0}개)</h3>
       </div>
       <ul className="space-y-3 pl-2">
        {editableData.hardSkills.certificates?.map((cert, idx) => (
         <li key={idx} className="flex items-start gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
          <span className="text-[15px] text-slate-700 dark:text-slate-300">{cert}</span>
         </li>
        ))}
       </ul>
      </div>

      {/* Right Column: Education & Language */}
      <div className="space-y-8">
       {/* Education */}
       <div>
        <div className="flex items-center gap-2 mb-4">
         <BookOpen className="w-5 h-5 text-purple-500" />
         <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">전문교육</h3>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl border border-purple-100 dark:border-purple-800/30">
         <div className="font-medium text-[15px] text-slate-800 dark:text-slate-200 mb-1">
          {editableData.hardSkills.education?.title}
         </div>
         <div className="text-[13px] text-slate-500 dark:text-slate-400">
          {editableData.hardSkills.education?.period}
         </div>
        </div>
       </div>

       {/* Language */}
       <div>
        <div className="flex items-center gap-2 mb-4">
         <span className="text-green-500 font-bold text-lg">A</span>
         <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">어학역량</h3>
        </div>
        <div className="pl-2">
         <span className="text-[15px] text-slate-700 dark:text-slate-300">
          {editableData.hardSkills.language}
         </span>
        </div>
       </div>
      </div>
     </div>
    </div>
   )}

   {/* Practical Experience and Achievements */}
   {editableData.practicalExperience && (
     <div id="practical-experience" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('practical-experience') ? 'hidden' : ''}`}>
      <DeleteButton id="practical-experience" />
       <div className="flex items-center gap-3 mb-8 border-b border-slate-100 dark:border-[#262626] pb-4">
         <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg">
           <Briefcase className="w-6 h-6 text-blue-600 dark:text-blue-400" />
         </div>
         <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">실무경험 및 성과</h2>
       </div>

       {(!editableData.practicalExperience.experiences || editableData.practicalExperience.experiences.length === 0) && 
        (!editableData.practicalExperience.keyAchievements || !editableData.practicalExperience.keyAchievements.items || editableData.practicalExperience.keyAchievements.items.length === 0) ? (
         <div className="flex flex-col items-center justify-center py-8 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/50">
           <Briefcase className="w-10 h-10 mb-3 text-slate-300 dark:text-slate-600" />
           <p className="font-medium">입력된 실무 경험 및 주요 성과가 없습니다.</p>
           <p className="text-sm mt-1">관련 경험을 추가하면 더 정확한 분석이 가능합니다.</p>
         </div>
       ) : (
         <>
           {editableData.practicalExperience.experiences && editableData.practicalExperience.experiences.length > 0 && (
             <div className="space-y-6 mb-8">
               {editableData.practicalExperience.experiences.map((exp, idx) => (
                 <div key={idx} className="relative pl-4 border-l-4 border-blue-600 dark:border-blue-500">
                   <div className="font-bold text-slate-800 dark:text-slate-200 text-lg mb-1">
                     {exp.title}
                   </div>
                   <div className="text-slate-500 dark:text-slate-400 text-[15px]">
                     {exp.description}
                   </div>
                 </div>
               ))}
             </div>
           )}

           {/* Key Achievements Box */}
           {editableData.practicalExperience.keyAchievements && editableData.practicalExperience.keyAchievements.items && editableData.practicalExperience.keyAchievements.items.length > 0 && (
             <div className="bg-[#FFFBEB] dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800/30 rounded-xl p-6 relative">
               <div className="flex items-center gap-2 mb-4">
                 <Trophy className="w-6 h-6 text-orange-500" />
                 <h3 className="font-bold text-lg text-orange-700 dark:text-orange-400">주요 성과</h3>
               </div>
               
               <div className="space-y-3 mb-6">
                 {editableData.practicalExperience.keyAchievements.items.map((item, idx) => (
                   <div key={idx} className={`${item.isHighlighted ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-700 dark:text-slate-300 font-medium'}`}>
                     {item.text}
                   </div>
                 ))}
               </div>

               {editableData.practicalExperience.keyAchievements.award && (
                 <div className="inline-flex items-center gap-3 bg-white dark:bg-slate-800 px-4 py-3 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
                   <Medal className="w-5 h-5 text-orange-500" />
                   <div>
                     <div className="font-bold text-slate-800 dark:text-slate-200 text-[15px]">{editableData.practicalExperience.keyAchievements.award.title}</div>
                     <div className="text-slate-400 dark:text-slate-500 text-[13px]">{editableData.practicalExperience.keyAchievements.award.organization}</div>
                   </div>
                 </div>
               )}
             </div>
           )}
         </>
       )}
     </div>
   )}

   {/* Executive Summary (Moved and Renamed) */}
   <div id="executive-summary" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('executive-summary') ? 'hidden' : ''}`}>
    <DeleteButton id="executive-summary" />
    <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-[#262626] pb-4">
     <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg">
      <Quote className="w-6 h-6 text-slate-800 dark:text-slate-300" />
     </div>
     <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
      내담자 특이사항
      {editableData.clientType && (
        <span className="text-red-600 dark:text-red-500 font-bold ml-1">[{editableData.clientType}]</span>
      )}
     </h2>
    </div>

    {/* Special Notes */}
    {editableData.specialNotes && editableData.specialNotes.length > 0 && (
     <div className="mb-6 bg-white dark:bg-slate-900/50 rounded-2xl border-2 border-indigo-600 dark:border-indigo-500 p-6 sm:p-8 space-y-6">
      {editableData.specialNotes.map((note, index) => (
       <div key={index} className="relative">
        {isEditing ? (
         <div className="space-y-3">
          <div className="flex justify-between items-start gap-2">
           <input
            type="text"
            className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-semibold text-slate-800 dark:text-slate-200"
            value={note.title}
            onChange={(e) => {
             const newNotes = [...editableData.specialNotes!];
             newNotes[index].title = e.target.value;
             setEditableData({ ...editableData, specialNotes: newNotes });
            }}
           />
           <button
            onClick={() => {
             const newNotes = editableData.specialNotes!.filter((_, i) => i !== index);
             setEditableData({ ...editableData, specialNotes: newNotes });
            }}
            className="p-2 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
           >
            <Trash2 className="w-4 h-4" />
           </button>
          </div>
          <textarea
           className="w-full p-3 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-[15px] text-slate-600 dark:text-slate-400 min-h-[80px]"
           value={note.description}
           onChange={(e) => {
            const newNotes = [...editableData.specialNotes!];
            newNotes[index].description = e.target.value;
            setEditableData({ ...editableData, specialNotes: newNotes });
           }}
          />
         </div>
        ) : (
         <div>
          <h3 className="text-[17px] font-bold text-red-600 dark:text-red-500 mb-2 flex items-start gap-1">
           <span className="mt-0.5">*</span>
           {note.title}
          </h3>
          <p className="text-[16px] text-red-600/90 dark:text-red-400/90 leading-relaxed font-bold pl-3">
           {note.description}
          </p>
         </div>
        )}
       </div>
      ))}
      {isEditing && (
       <button
        onClick={() => {
         setEditableData({
          ...editableData,
          specialNotes: [...(editableData.specialNotes || []), { title: '새 특이사항', description: '내용을 입력하세요' }]
         });
        }}
        className="mt-4 flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium text-sm"
       >
        <Plus className="w-4 h-4" />
        특이사항 추가
       </button>
      )}
     </div>
    )}

    <div className="bg-slate-50 dark:bg-[#1A1A1A] border border-slate-200 dark:border-[#262626] p-6 rounded-lg">
    {isEditing ? (
     <textarea
      className="w-full p-4 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-700 dark:text-slate-300 font-medium min-h-[100px]"
      value={editableData.executiveSummary}
      onChange={(e) => setEditableData({ ...editableData, executiveSummary: e.target.value })}
     />
    ) : (
     <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
      {editableData.executiveSummary || '내담자의 역량 분석 결과가 생성 중입니다.'}
     </p>
    )}
   </div>
   </div>

    {/* Comprehensive Competency Evaluation (종합역량평가) */}
    <div id="competency-evaluation" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('competency-evaluation') ? 'hidden' : ''}`}>
      <DeleteButton id="competency-evaluation" />
      <div className="flex items-center gap-3 mb-8 border-b border-slate-100 dark:border-[#262626] pb-4">
        <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg">
          <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">종합역량평가</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left: Type Card & Progress Bars */}
        <div className="space-y-8">
          {/* Competency Type Card */}
          <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30">
            <div className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-2">역량 유형</div>
            {isEditing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  className="w-full p-2 text-xl font-bold border border-blue-200 dark:border-blue-800 rounded bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={editableData.diagnosisResult.type}
                  onChange={(e) => updateDiagnosis('type', e.target.value)}
                />
                <input
                  type="text"
                  className="w-full p-2 text-sm italic border border-blue-200 dark:border-blue-800 rounded bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={editableData.diagnosisResult.typeEnglishName}
                  onChange={(e) => updateDiagnosis('typeEnglishName', e.target.value)}
                />
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-blue-700 dark:text-blue-400 mb-1">
                  {editableData.diagnosisResult.type}
                </div>
                <div className="text-slate-500 dark:text-slate-400 text-sm italic">
                  {editableData.diagnosisResult.typeEnglishName}
                </div>
              </>
            )}
          </div>

          {/* Key Competency Analysis */}
          <div className="space-y-5">
            {editableData.coreCompetencies.map((comp, idx) => {
              const color = comp.percentage >= 80 ? 'bg-green-600 dark:bg-green-500' : 'bg-blue-600 dark:bg-blue-500';
              return (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{comp.name}</span>
                  {isEditing ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className="w-16 p-1 text-right border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
                        value={comp.percentage}
                        onChange={(e) => updateCompetency(idx, Number(e.target.value))}
                      />
                      <span className="text-slate-500">/100</span>
                    </div>
                  ) : (
                    <span className="font-mono text-slate-500 dark:text-slate-400">{comp.percentage}/100</span>
                  )}
                </div>
                <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${comp.percentage}%` }}
                    transition={{ duration: 1, delay: idx * 0.1 }}
                    className={`h-full rounded-full ${color}`}
                  />
                </div>
              </div>
            )})}
          </div>
        </div>

        {/* Right: Radar Chart */}
        <div className="h-[350px] w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={editableData.coreCompetencies.map(c => {
              let targetScore = 0;
              if (jobCategoryTarget) {
                if (c.name === '실무경험') targetScore = jobCategoryTarget.practical_experience || 0;
                if (c.name === '자격보유') targetScore = jobCategoryTarget.certifications || 0;
                if (c.name === '전문교육') targetScore = jobCategoryTarget.professional_training || 0;
                if (c.name === '어학역량') targetScore = jobCategoryTarget.language_skills || 0;
                if (c.name === '직무적합성') targetScore = jobCategoryTarget.job_suitability || 0;
              }
              return { subject: c.name, A: c.percentage, B: targetScore, fullMark: 100 };
            })}>
              <PolarGrid stroke="#e2e8f0" dark:stroke="#333333" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Tooltip formatter={(value, name) => [value, name === 'A' ? '내 역량' : '직무 평균']} />
              <Legend />
              {jobCategoryTarget && (
                <Radar
                  name="직무 평균"
                  dataKey="B"
                  stroke="#94a3b8"
                  fill="#94a3b8"
                  fillOpacity={0.3}
                />
              )}
              <Radar
                name="내 역량"
                dataKey="A"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.5}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>

   {/* SWOT Analysis */}
      {editableData.swotAnalysis && (
        <div id="swot" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('swot') ? 'hidden' : ''}`}>
        <DeleteButton id="swot" />
     <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-[#262626] pb-4">
      <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg">
       <Target className="w-6 h-6 text-slate-800 dark:text-slate-300" />
      </div>
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">SWOT 분석</h2>
     </div>
     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {renderSwotSection(
       "강점 (Strengths)", "S",
       "bg-emerald-50 dark:bg-emerald-900/20", "border-emerald-100 dark:border-emerald-800/50",
       "text-emerald-700 dark:text-emerald-300", "bg-emerald-100 dark:bg-emerald-800",
       editableData.swotAnalysis.strengths, "strengths"
      )}
      {renderSwotSection(
       "약점 (Weaknesses)", "W",
       "bg-rose-50 dark:bg-rose-900/20", "border-rose-100 dark:border-rose-800/50",
       "text-rose-700 dark:text-rose-300", "bg-rose-100 dark:bg-rose-800",
       editableData.swotAnalysis.weaknesses, "weaknesses"
      )}
      {renderSwotSection(
       "기회 (Opportunities)", "O",
       "bg-blue-50 dark:bg-blue-900/20", "border-blue-100 dark:border-blue-800/50",
       "text-blue-700 dark:text-blue-300", "bg-blue-100 dark:bg-blue-800",
       editableData.swotAnalysis.opportunities, "opportunities"
      )}
      {renderSwotSection(
       "위협 (Threats)", "T",
       "bg-amber-50 dark:bg-amber-900/20", "border-amber-100 dark:border-amber-800/50",
       "text-amber-700 dark:text-amber-300", "bg-amber-100 dark:bg-amber-800",
       editableData.swotAnalysis.threats, "threats"
      )}
     </div>
    </div>
   )}

   {/* SWOT-based 4-step Employment Success Roadmap */}
   {editableData.roadmap && (
   <div id="roadmap" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 mt-8 ${hiddenSections.has('roadmap') ? 'hidden' : ''}`}>
     <DeleteButton id="roadmap" />
     <div className="flex items-center gap-2 mb-6 border-b border-slate-100 dark:border-[#262626] pb-4">
       <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg">
         <Target className="w-6 h-6 text-slate-800 dark:text-slate-300" />
       </div>
       <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">SWOT 기반 {editableData.roadmap?.length || 4}단계 취업성공 로드맵</h2>
     </div>
     
     <div className="space-y-4">
       {editableData.roadmap?.map((step, index) => {
         const colors = [
           { bg: 'bg-blue-50/50 dark:bg-blue-900/10', border: 'border-blue-300 dark:border-blue-800/50', badge: 'bg-blue-600' },
           { bg: 'bg-green-50/50 dark:bg-green-900/10', border: 'border-green-300 dark:border-green-800/50', badge: 'bg-green-600' },
           { bg: 'bg-purple-50/50 dark:bg-purple-900/10', border: 'border-purple-300 dark:border-purple-800/50', badge: 'bg-purple-600' },
           { bg: 'bg-orange-50/50 dark:bg-orange-900/10', border: 'border-orange-300 dark:border-orange-800/50', badge: 'bg-orange-600' },
           { bg: 'bg-slate-50/50 dark:bg-slate-900/10', border: 'border-slate-300 dark:border-slate-800/50', badge: 'bg-slate-600' },
         ];
         const color = colors[index % colors.length];

         return (
           <div key={index} className={`${color.bg} p-5 rounded-xl border ${color.border}`}>
             <div className="flex justify-between items-start mb-4">
               <div className="flex items-center gap-3">
                 <span className={`px-3 py-1 ${color.badge} text-white text-sm font-bold rounded-full`}>{step.step}</span>
                 <h4 className="font-bold text-slate-800 dark:text-slate-200 text-lg">{step.title}</h4>
               </div>
               <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-sm font-medium">
                 <Calendar className="w-4 h-4" /> {step.period}
               </div>
             </div>
             <ul className="space-y-2 mb-4">
               {step.tasks.map((task, taskIdx) => (
                 <li key={taskIdx} className="flex items-start gap-2 text-[15px] text-slate-700 dark:text-slate-300">
                   <CheckCircle2 className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                   <span>{task}</span>
                 </li>
               ))}
             </ul>
             <div className="bg-white dark:bg-[#1A1A1A] rounded-lg p-3 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-[#333333]">
               <TrendingUp className="w-4 h-4 text-slate-500" />
               목표: {step.description}
             </div>
           </div>
         );
       })}
     </div>
   </div>
   )}

   {/* Recommended Alternative Jobs */}
   {editableData.recommendedJobs && (
   <div id="recommended-jobs" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 mt-8 ${hiddenSections.has('recommended-jobs') ? 'hidden' : ''}`}>
     <DeleteButton id="recommended-jobs" />
     <div className="flex items-center gap-2 mb-6 border-b border-slate-100 dark:border-[#262626] pb-4">
       <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg">
         <Plus className="w-6 h-6 text-slate-800 dark:text-slate-300" />
       </div>
       <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">유사 가능 직무 추천 및 대응전략</h2>
     </div>
     
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
       {editableData.recommendedJobs.jobs.map((job, idx) => (
         <div key={idx} className="bg-slate-50 dark:bg-[#1A1A1A] rounded-xl p-5 border border-slate-200 dark:border-[#333333]">
           <div className="flex justify-between items-start mb-3">
             <h4 className="font-bold text-lg text-slate-800 dark:text-slate-200">{job.title}</h4>
             <span className="px-2.5 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-bold rounded-full">
               매칭률 {job.matchRate}%
             </span>
           </div>
           {isEditing ? (
             <div className="space-y-3">
               <div>
                 <label className="text-xs font-bold text-slate-500 mb-1 block">추천 사유</label>
                 <textarea
                   className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[13px] text-slate-700 dark:text-slate-300 min-h-[60px]"
                   value={job.reason}
                   onChange={(e) => {
                     const newJobs = [...editableData.recommendedJobs!.jobs];
                     newJobs[idx].reason = e.target.value;
                     setEditableData({
                       ...editableData,
                       recommendedJobs: { ...editableData.recommendedJobs!, jobs: newJobs }
                     });
                   }}
                 />
               </div>
               <div>
                 <label className="text-xs font-bold text-slate-500 mb-1 block">대응 전략</label>
                 <textarea
                   className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[13px] text-slate-700 dark:text-slate-300 min-h-[60px]"
                   value={job.strategy}
                   onChange={(e) => {
                     const newJobs = [...editableData.recommendedJobs!.jobs];
                     newJobs[idx].strategy = e.target.value;
                     setEditableData({
                       ...editableData,
                       recommendedJobs: { ...editableData.recommendedJobs!, jobs: newJobs }
                     });
                   }}
                 />
               </div>
             </div>
           ) : (
             <div className="space-y-3">
               <div>
                 <div className="text-xs font-bold text-slate-500 mb-1">추천 사유</div>
                 <div className="text-[14px] text-slate-700 dark:text-slate-300 leading-relaxed">{job.reason}</div>
               </div>
               <div>
                 <div className="text-xs font-bold text-slate-500 mb-1">대응 전략</div>
                 <div className="text-[14px] text-slate-700 dark:text-slate-300 leading-relaxed">{job.strategy}</div>
               </div>
             </div>
           )}
         </div>
       ))}
     </div>

     <div className="bg-red-50 dark:bg-rose-900/10 p-6 rounded-xl border border-red-100 dark:border-rose-800/30">
       <div className="flex items-center gap-2 mb-3">
         <AlertCircle className="w-5 h-5 text-red-500" />
         <h4 className="font-bold text-lg text-slate-800 dark:text-slate-200">컨틴전시 플랜 (Contingency Plan)</h4>
       </div>
       <ul className="space-y-2">
         {editableData.recommendedJobs.contingencyPlan.map((plan, idx) => (
           <li key={idx} className="flex items-start gap-2 text-[15px] text-slate-700 dark:text-slate-300">
             <span className="text-red-500 mt-0.5">•</span>
             {isEditing ? (
               <input
                 type="text"
                 className="flex-1 p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[14px]"
                 value={plan}
                 onChange={(e) => {
                   const newPlan = [...editableData.recommendedJobs!.contingencyPlan];
                   newPlan[idx] = e.target.value;
                   setEditableData({
                     ...editableData,
                     recommendedJobs: { ...editableData.recommendedJobs!, contingencyPlan: newPlan }
                   });
                 }}
               />
             ) : (
               <span className="leading-relaxed">{plan}</span>
             )}
           </li>
         ))}
       </ul>
     </div>
   </div>
   )}

   <RecruitmentJobBoard jobsCd={editableData.recommendedJobs?.jobsCd} />

   {/* Expert Advice & Action Plan (전문가 제언 및 액션플랜) */}
   {editableData.expertActionPlan && (
     <div id="action-plan" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('action-plan') ? 'hidden' : ''}`}>
       <DeleteButton id="action-plan" />
       <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-[#262626] pb-4">
         <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg">
           <Lightbulb className="w-6 h-6 text-slate-800 dark:text-slate-300" />
         </div>
         <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">전문가 제언 및 액션플랜</h2>
       </div>
       
        {/* Employment Readiness Analysis */}
        {editableData.jobReadiness && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">취업준비도 분석 ({clientData.desiredJob1 || '희망 직무'} 기준)</h3>
          </div>
          
          <div className="bg-[#F8FAFC] dark:bg-[#1A1A1A] p-6 rounded-xl border border-slate-100 dark:border-[#333333]">
            {/* Progress Bar Area */}
            <div className="mb-8">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">내담자 위치</span>
                {isEditing ? (
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">상위</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={editableData.jobReadiness.overallPercentile}
                      onChange={(e) => setEditableData(prev => ({
                        ...prev,
                        jobReadiness: {
                          ...prev.jobReadiness,
                          overallPercentile: Number(e.target.value)
                        }
                      }))}
                      className="w-16 p-1 text-right border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">%</span>
                  </div>
                ) : (
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{formatPercentile(editableData.jobReadiness.overallPercentile)}</span>
                )}
              </div>
              
              <div className="relative h-3 bg-slate-200 dark:bg-slate-700 rounded-full">
                <div 
                  className="absolute top-0 left-0 h-full bg-slate-900 dark:bg-slate-100 rounded-full"
                  style={{ width: `${100 - editableData.jobReadiness.overallPercentile}%` }}
                ></div>
                {/* Marker */}
                <div 
                  className="absolute top-0 w-3 h-3 bg-blue-600 rotate-45 transform -translate-y-1/2 -translate-x-1/2"
                  style={{ left: `${100 - editableData.jobReadiness.overallPercentile}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between items-center mt-2 text-xs text-slate-400 dark:text-slate-500">
                <span>하위</span>
                <span>평균</span>
                <span>상위</span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">자격증</div>
                {isEditing ? (
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">상위</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={editableData.jobReadiness.certificatesPercentile}
                      onChange={(e) => setEditableData(prev => ({
                        ...prev,
                        jobReadiness: {
                          ...prev.jobReadiness,
                          certificatesPercentile: Number(e.target.value)
                        }
                      }))}
                      className="w-16 p-1 text-right border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">%</span>
                  </div>
                ) : (
                  <div className="text-sm font-bold text-blue-600 dark:text-blue-400">{formatPercentile(editableData.jobReadiness.certificatesPercentile)}</div>
                )}
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">전문교육</div>
                {isEditing ? (
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">상위</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={editableData.jobReadiness.educationPercentile}
                      onChange={(e) => setEditableData(prev => ({
                        ...prev,
                        jobReadiness: {
                          ...prev.jobReadiness,
                          educationPercentile: Number(e.target.value)
                        }
                      }))}
                      className="w-16 p-1 text-right border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">%</span>
                  </div>
                ) : (
                  <div className="text-sm font-bold text-blue-600 dark:text-blue-400">{formatPercentile(editableData.jobReadiness.educationPercentile)}</div>
                )}
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">실무경험</div>
                {isEditing ? (
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-sm font-bold text-orange-500">상위</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={editableData.jobReadiness.experiencePercentile}
                      onChange={(e) => setEditableData(prev => ({
                        ...prev,
                        jobReadiness: {
                          ...prev.jobReadiness,
                          experiencePercentile: Number(e.target.value)
                        }
                      }))}
                      className="w-16 p-1 text-right border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-orange-500 outline-none"
                    />
                    <span className="text-sm font-bold text-orange-500">%</span>
                  </div>
                ) : (
                  <div className="text-sm font-bold text-orange-500">{formatPercentile(editableData.jobReadiness.experiencePercentile)}</div>
                )}
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Expert Mindset */}
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <Quote className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">전문가 제언 (Mindset)</h3>
          </div>
          
          <div className="bg-[#F5F3FF] dark:bg-indigo-900/10 p-6 rounded-xl border border-indigo-100 dark:border-indigo-800/30">
            {isEditing ? (
              <textarea
                value={editableData.expertActionPlan.mindset}
                onChange={(e) => setEditableData(prev => ({
                  ...prev,
                  expertActionPlan: {
                    ...prev.expertActionPlan,
                    mindset: e.target.value
                  }
                }))}
                className="w-full p-3 bg-white dark:bg-[#111111] border border-indigo-200 dark:border-indigo-800 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-[15px] text-slate-700 dark:text-slate-300 min-h-[100px]"
              />
            ) : (
              <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                "{editableData.expertActionPlan.mindset}"
              </p>
            )}
          </div>
        </div>

        {/* Action Plan */}
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-orange-500" />
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">핵심 액션플랜</h3>
          </div>
          
          <div className="space-y-4">
            {[editableData.expertActionPlan.action1, editableData.expertActionPlan.action2, editableData.expertActionPlan.action3].map((action, idx) => {
              const actionKey = `action${idx + 1}` as 'action1' | 'action2' | 'action3';
              return (
              <div key={idx} className="bg-white dark:bg-[#1A1A1A] p-5 rounded-xl border border-slate-200 dark:border-[#333333] flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full flex items-center justify-center font-bold">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={action.title}
                        onChange={(e) => setEditableData(prev => ({
                          ...prev,
                          expertActionPlan: {
                            ...prev.expertActionPlan,
                            [actionKey]: { ...prev.expertActionPlan[actionKey], title: e.target.value }
                          }
                        }))}
                        className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[15px] font-bold text-slate-800 dark:text-slate-200"
                      />
                      <textarea
                        value={action.description}
                        onChange={(e) => setEditableData(prev => ({
                          ...prev,
                          expertActionPlan: {
                            ...prev.expertActionPlan,
                            [actionKey]: { ...prev.expertActionPlan[actionKey], description: e.target.value }
                          }
                        }))}
                        className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[14px] text-slate-600 dark:text-slate-400 min-h-[80px]"
                      />
                    </div>
                  ) : (
                    <>
                      <h4 className="font-bold text-[15px] text-slate-800 dark:text-slate-200 mb-1">{action.title}</h4>
                      <p className="text-[14px] text-slate-600 dark:text-slate-400 leading-relaxed">{action.description}</p>
                    </>
                  )}
                </div>
              </div>
            )})}
          </div>
        </div>
     </div>
   )}



   {/* Job Details Section */}
      {isJobsLoading ? (
        <div id="job-details" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('job-details') ? 'hidden' : ''}`}>
        <DeleteButton id="job-details" />
     <div className="space-y-6 sm:space-y-8">
     <div className="relative animate-pulse">
      <div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-[#262626] pb-4">
       <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-slate-200 dark:bg-slate-800 flex items-center justify-center shadow-lg"></div>
        <div className="h-8 bg-slate-200 dark:bg-slate-800 w-64 rounded"></div>
       </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
       <div className="space-y-6">
        <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
       </div>
       <div className="space-y-6">
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
       </div>
      </div>
     </div>
    </div>
    </div>
   ) : jobDetailsList && jobDetailsList.length > 0 && (
        <div id="job-details" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('job-details') ? 'hidden' : ''}`}>
        <DeleteButton id="job-details" />
     <div className="space-y-6 sm:space-y-8">
     {jobDetailsList.map((jobDetails, index) => (
      <div key={index} className="relative">
       <div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-[#262626] pb-4">
        <div className="flex items-center gap-4">
         <h2 
           className="text-2xl font-semibold text-slate-900 dark:text-slate-100 tracking-tighter uppercase italic font-serif cursor-pointer hover:text-indigo-600 transition-colors"
           onClick={() => setSelectedJobForDetails({ cd: jobDetails.jobCd, nm: jobDetails.jobNm })}
           title="클릭하여 직무 세부항목 보기"
         >
           희망 직무 상세 분석: {jobDetails.jobNm}
         </h2>
        </div>
        <div className="flex items-center gap-2 px-4 py-1.5 bg-[#F3F4F6] dark:bg-[#262626] rounded-full border border-slate-200 dark:border-[#333333]">
         <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium font-mono">Job ID: {jobDetails.jobCd}</span>
        </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Summary & Path */}
        <div className="space-y-6">
         <div className="bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] p-6 dark:shadow-none">
          <div className="flex items-center gap-3 mb-4">
           <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg text-slate-800 dark:text-slate-300 font-medium">
            <FileText className="w-5 h-5" />
           </div>
           <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-tight">직무 개요</h3>
          </div>
          <div className="text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium italic font-serif border-l-4 border-indigo-100 dark:border-indigo-900/50 pl-4 space-y-2" style={{ fontFamily: '"Nanum Gothic", sans-serif' }}>
           {jobDetails.jobSum?.split(/(?<=[.!?])\s+/).map((sentence, i) => (
             <p key={i}>{highlightKeywords(sentence)}</p>
           ))}
          </div>
         </div>

         {jobDetails.execJob && (
          <div className="bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] p-6 dark:shadow-none">
           <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg text-slate-800 dark:text-slate-300 font-medium">
             <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-tight">수행 직무</h3>
           </div>
           <div className="text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium italic font-serif border-l-4 border-blue-100 dark:border-blue-900/50 pl-4 space-y-2" style={{ fontFamily: '"Nanum Gothic", sans-serif' }}>
            {jobDetails.execJob.split('&#xd;\n').map((item, i) => (
              <p key={i}>{highlightKeywords(item.replace(/^-/, '').trim())}</p>
            ))}
           </div>
          </div>
         )}

         <div className="bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] p-6 dark:shadow-none">
          <div className="flex items-center gap-3 mb-4">
           <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg text-slate-800 dark:text-slate-300 font-medium">
            <MapPin className="w-5 h-5" />
           </div>
           <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-tight">되는 길 (입직 경로)</h3>
          </div>
          <div className="text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium italic font-serif border-l-4 border-emerald-100 dark:border-emerald-900/50 pl-4 space-y-2" style={{ fontFamily: '"Nanum Gothic", sans-serif' }}>
           {jobDetails.way?.split(/(?<=[.!?])\s+/).map((sentence, i) => (
             <p key={i}>{highlightKeywords(sentence)}</p>
           ))}
          </div>
         </div>

         {jobDetails.jobChr && (
          <div className="bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] p-6 dark:shadow-none">
           <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg text-slate-800 dark:text-slate-300 font-medium">
             <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-tight">직무 특성</h3>
           </div>
           <div className="text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed font-medium italic font-serif border-l-4 border-amber-100 dark:border-amber-900/50 pl-4 space-y-2" style={{ fontFamily: '"Nanum Gothic", sans-serif' }}>
            {jobDetails.jobChr?.split(/(?<=[.!?])\s+/).map((sentence, i) => (
              <p key={i}>{highlightKeywords(sentence)}</p>
            ))}
           </div>
          </div>
         )}
        </div>

        {/* Stats & Prospects */}
        <div className="bg-[#F9F9F9] dark:bg-[#1A1A1A] border border-slate-200 dark:border-[#333333] p-8 dark:shadow-none">
         <h3 className="text-[12px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-[0.2em] font-mono italic mb-8">Market Insights & Requirements</h3>
         
         <div className="space-y-8">
          {/* Salary */}
          <div className="flex items-start gap-5">
           <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#111111] flex items-center justify-center border border-slate-200 dark:border-[#333333] shrink-0">
            <Coins className="w-5 h-5 text-amber-500 font-medium" />
           </div>
           <div>
            <h4 className="text-[11px] font-medium text-slate-400 dark:text-slate-500 font-medium mb-1">Estimated Salary</h4>
            <p className="text-[15px] font-medium text-slate-900 dark:text-slate-100 leading-snug">{jobDetails.sal || '정보 없음'}</p>
           </div>
          </div>

          {/* Prospect */}
          <div className="flex items-start gap-5">
           <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#111111] flex items-center justify-center border border-slate-200 dark:border-[#333333] shrink-0">
            <TrendingUp className="w-5 h-5 text-indigo-500 font-medium" />
           </div>
           <div>
            <h4 className="text-[11px] font-medium text-slate-400 dark:text-slate-500 font-medium mb-1">Job Prospect</h4>
            <p className="text-[15px] font-medium text-slate-900 dark:text-slate-100 leading-snug">{jobDetails.jobProspect || '정보 없음'}</p>
           </div>
          </div>

          {/* Ability */}
          <div className="flex items-start gap-5">
           <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#111111] flex items-center justify-center border border-slate-200 dark:border-[#333333] shrink-0">
            <Zap className="w-5 h-5 text-rose-500 font-medium" />
           </div>
           <div>
            <h4 className="text-[11px] font-medium text-slate-400 dark:text-slate-500 font-medium mb-1">Required Abilities</h4>
            <div className="flex flex-wrap gap-2 mt-1">
             {jobDetails.jobAbil?.split('/').map((abil, idx) => (
              <span key={idx} className="px-2 py-0.5 bg-[#F3F4F6] dark:bg-[#262626] text-slate-800 dark:text-slate-300 text-[11px] font-medium rounded uppercase border border-rose-100 dark:border-rose-800">
               {abil.trim()}
              </span>
             ))}
            </div>
           </div>
          </div>

          {/* Knowledge */}
          <div className="flex items-start gap-5">
           <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#111111] flex items-center justify-center border border-slate-200 dark:border-[#333333] shrink-0">
            <BookOpen className="w-5 h-5 text-emerald-500 font-medium" />
           </div>
           <div>
            <h4 className="text-[11px] font-medium text-slate-400 dark:text-slate-500 font-medium mb-1">Essential Knowledge</h4>
            <div className="flex flex-wrap gap-2 mt-1">
             {jobDetails.knowldg?.split('/').map((know, idx) => (
              <span key={idx} className="px-2 py-0.5 bg-[#F3F4F6] dark:bg-[#262626] text-slate-800 dark:text-slate-300 text-[11px] font-medium rounded uppercase border border-emerald-100 dark:border-emerald-800">
               {know.trim()}
              </span>
             ))}
            </div>
           </div>
          </div>

          {/* Interests & Values */}
          {(jobDetails.jobIntrst || jobDetails.jobVals) && (
           <div className="pt-4 border-t border-slate-200 dark:border-[#333333] space-y-4">
            {jobDetails.jobIntrst && (
             <div>
              <h4 className="text-[11px] font-medium text-slate-400 dark:text-slate-500 font-medium mb-1">Interests</h4>
              <p className="text-[12px] font-medium text-slate-600 dark:text-slate-400 leading-relaxed italic">{jobDetails.jobIntrst}</p>
             </div>
            )}
            {jobDetails.jobVals && (
             <div>
              <h4 className="text-[11px] font-medium text-slate-400 dark:text-slate-500 font-medium mb-1">Values</h4>
              <p className="text-[12px] font-medium text-slate-600 dark:text-slate-400 leading-relaxed italic">{jobDetails.jobVals}</p>
             </div>
            )}
           </div>
          )}
         </div>
        </div>
       </div>
      </div>
     ))}
    </div>
   </div>
  )}

   {/* Incumbent Interview Section */}
   <div id="interview" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('interview') ? 'hidden' : ''}`}>
    <DeleteButton id="interview" />
    <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-[#262626] pb-4">
     <div className="p-2 bg-[#F3F4F6] dark:bg-[#262626] rounded-lg">
      <MessageSquare className="w-6 h-6 text-green-600 dark:text-green-400" />
     </div>
     <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">현직자 Q&A</h2>
    </div>

    <div className="space-y-4">
      {editableData.qna?.map((item, index) => (
        <div key={index} className="bg-green-50/50 dark:bg-green-900/10 rounded-xl border-l-4 border-green-500 p-6">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center text-green-600 dark:text-green-400 font-bold shrink-0 mt-0.5">
              Q
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-[16px] leading-relaxed pt-1">
              {item.question}
            </h3>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#00A651] flex items-center justify-center text-white font-bold shrink-0 mt-0.5">
              A
            </div>
            <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
              {item.answer}
            </p>
          </div>
        </div>
      ))}
    </div>
   </div>

   {/* Required Job Skills Section */}
   {editableData.requiredSkills && editableData.requiredSkills.length > 0 && (
   <div id="required-skills" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('required-skills') ? 'hidden' : ''}`}>
    <DeleteButton id="required-skills" />
    <div className="flex items-center gap-3 mb-6">
     <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
     <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">경력직 공고 기반 요구 직무능력 (상위 {editableData.requiredSkills.length}개 키워드)</h2>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {editableData.requiredSkills.map((skill, index) => (
        <div key={index} className="flex items-center justify-between bg-[#FDF8FF] dark:bg-purple-900/10 p-4 rounded-xl border border-purple-100 dark:border-purple-800/30">
          {isEditing ? (
            <>
              <input
                type="text"
                value={skill.name}
                onChange={(e) => updateRequiredSkills(index, 'name', e.target.value)}
                className="text-[15px] font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2 py-1 w-2/3"
              />
              <div className="flex items-center gap-1 w-1/4">
                <input
                  type="number"
                  value={skill.percentage}
                  onChange={(e) => updateRequiredSkills(index, 'percentage', Number(e.target.value))}
                  className="text-[15px] font-bold text-purple-600 dark:text-purple-400 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded px-2 py-1 w-full text-right"
                />
                <span className="text-slate-500">%</span>
              </div>
            </>
          ) : (
            <>
              <span className="text-[15px] font-medium text-slate-700 dark:text-slate-300">{skill.name}</span>
              <span className="text-[15px] font-bold text-purple-600 dark:text-purple-400">{skill.percentage}%</span>
            </>
          )}
        </div>
      ))}
    </div>
   </div>
   )}

   {/* Workforce Status and Demand Section */}
   <div id="workforce-status" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('workforce-status') ? 'hidden' : ''}`}>
    <DeleteButton id="workforce-status" />
    <div className="flex items-center gap-3 mb-6">
     <BarChart2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
     <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{editableData.workforceStatus?.jobName || '선택 직무'} 인력 현황 및 전망</h2>
    </div>

    <div className="bg-[#F4F6F9] dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-[#333333]">
      {!jobProspectData ? (
        <div className="text-center py-12 text-slate-500 dark:text-slate-400">데이터를 불러오는 중입니다...</div>
      ) : (
        <div className="space-y-8">
          <div className="h-[300px] w-full mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={Array.isArray(jobProspectData.jobSumProspect) ? jobProspectData.jobSumProspect : (jobProspectData.jobSumProspect ? [jobProspectData.jobSumProspect] : [])}
                margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
                layout="vertical"
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" domain={[0, 100]} axisLine={true} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <YAxis dataKey="jobSumProspectItem" type="category" axisLine={true} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 500 }} width={80} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#374151', marginBottom: '4px' }}
                  formatter={(value) => [`${value}점`, undefined]}
                />
                <Bar dataKey="jobSumProspectStatus" name="전망 수치" fill="#3B82F6" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-xl border border-slate-200 dark:border-[#333333] shadow-sm">
              <div className="text-[13px] font-medium text-slate-500 dark:text-slate-400 mb-2">평균 임금 수준</div>
              <div className="text-base font-bold text-indigo-600 dark:text-indigo-400">{jobProspectData.sal || '데이터 없음'}</div>
            </div>
            <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-xl border border-slate-200 dark:border-[#333333] shadow-sm">
              <div className="text-[13px] font-medium text-slate-500 dark:text-slate-400 mb-2">직업 만족도</div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{jobProspectData.jobSatis ? `${jobProspectData.jobSatis}점` : '데이터 없음'}</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-xl border border-slate-200 dark:border-[#333333] shadow-sm mt-4">
              <div className="text-[13px] font-medium text-slate-500 dark:text-slate-400 mb-2">향후 직업 전망</div>
              <div className="text-[14px] text-slate-700 dark:text-slate-300 leading-relaxed font-medium whitespace-pre-wrap">
                {jobProspectData.jobProspect ? jobProspectData.jobProspect.toString().replace(/<br\s*\/?>/gi, '\n') : '데이터 없음'}
              </div>
          </div>
        </div>
      )}
    </div>
   </div>

   {/* Comprehensive Opinion and Suggestions */}
   {editableData.comprehensiveOpinion && (
     <>
       <div id="comprehensive-opinion" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('comprehensive-opinion') ? 'hidden' : ''}`}>
        <DeleteButton id="comprehensive-opinion" />
        <div className="flex items-center gap-3 mb-6">
         <Lightbulb className="w-6 h-6 text-blue-600 dark:text-blue-400" />
         <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">종합의견 및 제언</h2>
        </div>

        <div className="bg-[#F0F7FF] dark:bg-blue-900/10 p-6 rounded-xl border border-blue-200 dark:border-blue-800/30">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-bold text-[16px] text-blue-900 dark:text-blue-300">종합 평가</h3>
          </div>
          <div className="space-y-4 text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
            {editableData.comprehensiveOpinion.evaluation.map((paragraph, idx) => (
              isEditing ? (
                <textarea
                  key={idx}
                  value={paragraph}
                  onChange={(e) => {
                    const newEvaluation = [...editableData.comprehensiveOpinion.evaluation];
                    newEvaluation[idx] = e.target.value;
                    setEditableData(prev => ({
                      ...prev,
                      comprehensiveOpinion: {
                        ...prev.comprehensiveOpinion,
                        evaluation: newEvaluation
                      }
                    }));
                  }}
                  className="w-full p-3 bg-white dark:bg-[#111111] border border-blue-200 dark:border-blue-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-[15px] text-slate-700 dark:text-slate-300 min-h-[100px]"
                />
              ) : (
                <p key={idx}>{paragraph}</p>
              )
            ))}
          </div>
        </div>
       </div>

       {/* Core Strengths Utilization Strategy */}
       <div id="core-strengths" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('core-strengths') ? 'hidden' : ''}`}>
        <DeleteButton id="core-strengths" />
        <div className="flex items-center gap-3 mb-6">
         <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
         <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">핵심 강점 활용 전략</h2>
        </div>

        <div className="space-y-4">
          {editableData.comprehensiveOpinion.coreStrengths.map((strength, idx) => (
            <div key={idx} className="bg-green-50/50 dark:bg-green-900/10 rounded-xl border-l-4 border-green-500 p-6">
              {isEditing ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={strength.title}
                    onChange={(e) => {
                      const newStrengths = [...editableData.comprehensiveOpinion.coreStrengths];
                      newStrengths[idx] = { ...newStrengths[idx], title: e.target.value };
                      setEditableData(prev => ({
                        ...prev,
                        comprehensiveOpinion: {
                          ...prev.comprehensiveOpinion,
                          coreStrengths: newStrengths
                        }
                      }));
                    }}
                    className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[16px] font-bold text-green-800 dark:text-green-400"
                  />
                  <textarea
                    value={strength.description}
                    onChange={(e) => {
                      const newStrengths = [...editableData.comprehensiveOpinion.coreStrengths];
                      newStrengths[idx] = { ...newStrengths[idx], description: e.target.value };
                      setEditableData(prev => ({
                        ...prev,
                        comprehensiveOpinion: {
                          ...prev.comprehensiveOpinion,
                          coreStrengths: newStrengths
                        }
                      }));
                    }}
                    className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[15px] text-slate-700 dark:text-slate-300 min-h-[80px]"
                  />
                </div>
              ) : (
                <>
                  <h3 className="font-bold text-[16px] text-green-800 dark:text-green-400 mb-2">{strength.title}</h3>
                  <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                    {strength.description}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
       </div>
     </>
   )}

   {/* Weakness Supplement Priority */}
   {editableData.comprehensiveOpinion && (
   <div id="weakness-priority" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('weakness-priority') ? 'hidden' : ''}`}>
    <DeleteButton id="weakness-priority" />
    <div className="flex items-center gap-3 mb-6">
     <AlertCircle className="w-6 h-6 text-[#FF5A00]" />
     <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">약점 보완 우선순위</h2>
    </div>

    <div className="space-y-8">
      {editableData.comprehensiveOpinion.weaknessPriority.map((weakness, idx) => (
        <div key={idx} className="flex gap-4 items-start">
          <div className={`text-white px-3 py-1 rounded-full text-[13px] font-bold shrink-0 mt-0.5 shadow-sm ${idx === 0 ? 'bg-[#FF5A00]' : idx === 1 ? 'bg-[#FF8A00]' : 'bg-[#FF9F00]'}`}>
            {weakness.priority}
          </div>
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={weakness.title}
                  onChange={(e) => {
                    const newPriority = [...editableData.comprehensiveOpinion.weaknessPriority];
                    newPriority[idx] = { ...newPriority[idx], title: e.target.value };
                    setEditableData(prev => ({
                      ...prev,
                      comprehensiveOpinion: {
                        ...prev.comprehensiveOpinion,
                        weaknessPriority: newPriority
                      }
                    }));
                  }}
                  className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[16px] font-bold text-slate-800 dark:text-slate-200"
                />
                <textarea
                  value={weakness.description}
                  onChange={(e) => {
                    const newPriority = [...editableData.comprehensiveOpinion.weaknessPriority];
                    newPriority[idx] = { ...newPriority[idx], description: e.target.value };
                    setEditableData(prev => ({
                      ...prev,
                      comprehensiveOpinion: {
                        ...prev.comprehensiveOpinion,
                        weaknessPriority: newPriority
                      }
                    }));
                  }}
                  className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[15px] text-slate-600 dark:text-slate-400 min-h-[80px]"
                />
              </div>
            ) : (
              <>
                <h3 className="text-[16px] font-bold text-slate-800 dark:text-slate-200 mb-2">{weakness.title}</h3>
                <p className="text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {weakness.description}
                </p>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
   </div>
   )}

   {/* Customized Employment Strategy Proposal */}
   {editableData.comprehensiveOpinion && (
   <div id="custom-strategy" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('custom-strategy') ? 'hidden' : ''}`}>
    <DeleteButton id="custom-strategy" />
    <div className="flex items-center gap-3 mb-6">
     <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
     <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">맞춤형 취업 전략 제안</h2>
    </div>

    <div className="bg-[#FDF8FF] dark:bg-purple-900/10 p-8 rounded-xl border border-purple-200 dark:border-purple-800/30">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
        
        {/* Target Companies */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-rose-500" />
            <h3 className="font-bold text-[16px] text-purple-900 dark:text-purple-300">타겟 기업군</h3>
          </div>
          <ul className="space-y-3 text-[15px] text-slate-700 dark:text-slate-300">
            {editableData.comprehensiveOpinion.customStrategy.targetCompanies.map((company, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-purple-400 mt-1">•</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => {
                      const newCompanies = [...editableData.comprehensiveOpinion.customStrategy.targetCompanies];
                      newCompanies[idx] = e.target.value;
                      setEditableData(prev => ({
                        ...prev,
                        comprehensiveOpinion: {
                          ...prev.comprehensiveOpinion,
                          customStrategy: {
                            ...prev.comprehensiveOpinion.customStrategy,
                            targetCompanies: newCompanies
                          }
                        }
                      }));
                    }}
                    className="flex-1 p-1 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded focus:ring-2 outline-none text-[15px] text-slate-700 dark:text-slate-300"
                  />
                ) : (
                  <span>{company}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Application Timing */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-blue-500" />
            <h3 className="font-bold text-[16px] text-purple-900 dark:text-purple-300">지원 타이밍</h3>
          </div>
          <ul className="space-y-3 text-[15px] text-slate-700 dark:text-slate-300">
            {editableData.comprehensiveOpinion.customStrategy.timing.map((time, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-purple-400 mt-1">•</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={time}
                    onChange={(e) => {
                      const newTiming = [...editableData.comprehensiveOpinion.customStrategy.timing];
                      newTiming[idx] = e.target.value;
                      setEditableData(prev => ({
                        ...prev,
                        comprehensiveOpinion: {
                          ...prev.comprehensiveOpinion,
                          customStrategy: {
                            ...prev.comprehensiveOpinion.customStrategy,
                            timing: newTiming
                          }
                        }
                      }));
                    }}
                    className="flex-1 p-1 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded focus:ring-2 outline-none text-[15px] text-slate-700 dark:text-slate-300"
                  />
                ) : (
                  <span>{time}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Application Channels */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Search className="w-5 h-5 text-cyan-500" />
            <h3 className="font-bold text-[16px] text-purple-900 dark:text-purple-300">지원 채널</h3>
          </div>
          <ul className="space-y-3 text-[15px] text-slate-700 dark:text-slate-300">
            {editableData.comprehensiveOpinion.customStrategy.channels.map((channel, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-purple-400 mt-1">•</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={channel}
                    onChange={(e) => {
                      const newChannels = [...editableData.comprehensiveOpinion.customStrategy.channels];
                      newChannels[idx] = e.target.value;
                      setEditableData(prev => ({
                        ...prev,
                        comprehensiveOpinion: {
                          ...prev.comprehensiveOpinion,
                          customStrategy: {
                            ...prev.comprehensiveOpinion.customStrategy,
                            channels: newChannels
                          }
                        }
                      }));
                    }}
                    className="flex-1 p-1 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded focus:ring-2 outline-none text-[15px] text-slate-700 dark:text-slate-300"
                  />
                ) : (
                  <span>{channel}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Differentiation Points */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-[16px] text-purple-900 dark:text-purple-300">차별화 포인트</h3>
          </div>
          <ul className="space-y-3 text-[15px] text-slate-700 dark:text-slate-300">
            {editableData.comprehensiveOpinion.customStrategy.differentiation.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-purple-400 mt-1">•</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={point}
                    onChange={(e) => {
                      const newDiff = [...editableData.comprehensiveOpinion.customStrategy.differentiation];
                      newDiff[idx] = e.target.value;
                      setEditableData(prev => ({
                        ...prev,
                        comprehensiveOpinion: {
                          ...prev.comprehensiveOpinion,
                          customStrategy: {
                            ...prev.comprehensiveOpinion.customStrategy,
                            differentiation: newDiff
                          }
                        }
                      }));
                    }}
                    className="flex-1 p-1 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded focus:ring-2 outline-none text-[15px] text-slate-700 dark:text-slate-300"
                  />
                ) : (
                  <span>{point}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
   </div>
   )}

   {/* Employment Duration by Company Size */}
   {editableData.employmentDuration && (
   <div id="employment-duration" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('employment-duration') ? 'hidden' : ''}`}>
    <DeleteButton id="employment-duration" />
    <div className="flex items-center gap-3 mb-6">
     <Clock className="w-6 h-6 text-blue-500" />
     <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">기업규모별 취업소요기간 ({clientData.desiredJob1 || '희망직무'} 기준)</h2>
    </div>

    <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-xl border border-slate-200 dark:border-[#333333] mb-6">
      <div className="h-[300px] w-full mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={[
              { name: '대기업', value: editableData.employmentDuration.large },
              { name: '중견', value: editableData.employmentDuration.medium },
              { name: '중소', value: editableData.employmentDuration.small },
            ]}
            margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
            barSize={60}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis dataKey="name" axisLine={true} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
            <YAxis axisLine={true} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} ticks={[0, 5, 10, 15, 20]} domain={[0, 20]} label={{ value: '개월', angle: -90, position: 'insideLeft', fill: '#6B7280', fontSize: 12, dy: -20 }} />
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              labelStyle={{ fontWeight: 'bold', color: '#374151', marginBottom: '4px' }}
            />
            <Bar dataKey="value" fill="#EF4444" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      {/* Custom Legend */}
      <div className="flex justify-center items-center gap-6 mt-2">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-500 rounded-sm"></div>
          <span className="text-[14px] text-blue-500 font-medium">평균 소요기간(개월)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-emerald-500 rounded-sm"></div>
          <span className="text-[14px] text-emerald-500 font-medium">최단(개월)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500 rounded-sm"></div>
          <span className="text-[14px] text-red-500 font-medium">최장(개월)</span>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Large Company */}
      <div className="bg-[#F0F7FF] dark:bg-blue-900/10 p-6 rounded-xl text-center border border-blue-100 dark:border-blue-800/30">
        <div className="text-[15px] font-bold text-slate-700 dark:text-slate-300 mb-2">대기업</div>
        <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2 flex items-center justify-center gap-1">
          {isEditing ? (
            <input
              type="number"
              value={editableData.employmentDuration.large}
              onChange={(e) => {
                setEditableData(prev => ({
                  ...prev,
                  employmentDuration: {
                    ...prev.employmentDuration,
                    large: Number(e.target.value)
                  }
                }));
              }}
              className="w-16 p-1 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded focus:ring-2 outline-none text-center"
            />
          ) : (
            editableData.employmentDuration.large
          )}
          <span>개월</span>
        </div>
        <div className="text-[13px] text-slate-500 dark:text-slate-400">지원~입사 평균</div>
      </div>

      {/* Medium Company */}
      <div className="bg-[#F0FDF4] dark:bg-green-900/10 p-6 rounded-xl text-center border border-green-100 dark:border-green-800/30">
        <div className="text-[15px] font-bold text-slate-700 dark:text-slate-300 mb-2">중견기업</div>
        <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mb-2 flex items-center justify-center gap-1">
          {isEditing ? (
            <input
              type="number"
              value={editableData.employmentDuration.medium}
              onChange={(e) => {
                setEditableData(prev => ({
                  ...prev,
                  employmentDuration: {
                    ...prev.employmentDuration,
                    medium: Number(e.target.value)
                  }
                }));
              }}
              className="w-16 p-1 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded focus:ring-2 outline-none text-center"
            />
          ) : (
            editableData.employmentDuration.medium
          )}
          <span>개월</span>
        </div>
        <div className="text-[13px] text-slate-500 dark:text-slate-400">지원~입사 평균</div>
      </div>

      {/* Small Company */}
      <div className="bg-[#FFF7ED] dark:bg-orange-900/10 p-6 rounded-xl text-center border border-orange-100 dark:border-orange-800/30">
        <div className="text-[15px] font-bold text-slate-700 dark:text-slate-300 mb-2">중소기업</div>
        <div className="text-3xl font-bold text-[#EA580C] dark:text-[#EA580C] mb-2 flex items-center justify-center gap-1">
          {isEditing ? (
            <input
              type="number"
              value={editableData.employmentDuration.small}
              onChange={(e) => {
                setEditableData(prev => ({
                  ...prev,
                  employmentDuration: {
                    ...prev.employmentDuration,
                    small: Number(e.target.value)
                  }
                }));
              }}
              className="w-16 p-1 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded focus:ring-2 outline-none text-center"
            />
          ) : (
            editableData.employmentDuration.small
          )}
          <span>개월</span>
        </div>
        <div className="text-[13px] text-slate-500 dark:text-slate-400">지원~입사 평균</div>
      </div>
    </div>
   </div>
   )}

   {/* Employment Paths by Company Size */}
   {editableData.employmentPaths && (
   <div id="employment-paths" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('employment-paths') ? 'hidden' : ''}`}>
    <DeleteButton id="employment-paths" />
    <div className="flex items-center gap-3 mb-6">
     <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
     <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">기업규모별 취업경로 및 접근전략</h2>
    </div>

    <div className="space-y-6">
      {/* Large Company */}
      <div className="bg-[#F4F8FF] dark:bg-blue-900/10 p-6 rounded-xl border border-blue-200 dark:border-blue-800/30">
        <div className="flex items-center gap-2 mb-4">
          <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="font-bold text-[18px] text-blue-900 dark:text-blue-300">대기업</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="text-[14px] font-bold text-blue-700 dark:text-blue-400 mb-2">주요 채용경로</div>
            <ul className="space-y-2 text-[14px] text-slate-700 dark:text-slate-300">
              {editableData.employmentPaths.large.channels.map((channel, idx) => (
                <li key={idx} className="flex items-start gap-2"><span className="text-slate-400 mt-1">•</span><span>{channel}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-[14px] font-bold text-blue-700 dark:text-blue-400 mb-2">접근전략</div>
            <ul className="space-y-2 text-[14px] text-slate-700 dark:text-slate-300">
              {editableData.employmentPaths.large.strategy.map((strategy, idx) => (
                <li key={idx} className="flex items-start gap-2"><span className="text-slate-400 mt-1">•</span><span>{strategy}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Medium Company */}
      <div className="bg-[#F0FDF4] dark:bg-green-900/10 p-6 rounded-xl border border-green-300 dark:border-green-700/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-green-600 dark:text-green-400" />
            <h3 className="font-bold text-[18px] text-green-900 dark:text-green-300">중견기업</h3>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
          <div>
            <div className="text-[14px] font-bold text-green-700 dark:text-green-400 mb-2">주요 채용경로</div>
            <ul className="space-y-2 text-[14px] text-slate-700 dark:text-slate-300">
              {editableData.employmentPaths.medium.channels.map((channel, idx) => (
                <li key={idx} className="flex items-start gap-2"><span className="text-slate-400 mt-1">•</span><span>{channel}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-[14px] font-bold text-green-700 dark:text-green-400 mb-2">접근전략</div>
            <ul className="space-y-2 text-[14px] text-slate-700 dark:text-slate-300">
              {editableData.employmentPaths.medium.strategy.map((strategy, idx) => (
                <li key={idx} className="flex items-start gap-2"><span className="text-slate-400 mt-1">•</span><span>{strategy}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Small Company */}
      <div className="bg-[#FFF7ED] dark:bg-orange-900/10 p-6 rounded-xl border border-orange-200 dark:border-orange-800/30">
        <div className="flex items-center gap-2 mb-4">
          <Building className="w-5 h-5 text-[#EA580C] dark:text-[#EA580C]" />
          <h3 className="font-bold text-[18px] text-orange-900 dark:text-orange-300">중소기업</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="text-[14px] font-bold text-[#EA580C] dark:text-orange-400 mb-2">주요 채용경로</div>
            <ul className="space-y-2 text-[14px] text-slate-700 dark:text-slate-300">
              {editableData.employmentPaths.small.channels.map((channel, idx) => (
                <li key={idx} className="flex items-start gap-2"><span className="text-slate-400 mt-1">•</span><span>{channel}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-[14px] font-bold text-[#EA580C] dark:text-orange-400 mb-2">접근전략</div>
            <ul className="space-y-2 text-[14px] text-slate-700 dark:text-slate-300">
              {editableData.employmentPaths.small.strategy.map((strategy, idx) => (
                <li key={idx} className="flex items-start gap-2"><span className="text-slate-400 mt-1">•</span><span>{strategy}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
   </div>
   )}

   {/* Company Specs Comparison */}
   {editableData.companySpecs && (
   <div id="company-specs" className={`relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] scroll-mt-8 ${hiddenSections.has('company-specs') ? 'hidden' : ''}`}>
    <DeleteButton id="company-specs" />
    <div className="flex items-center gap-3 mb-6">
     <Bookmark className="w-6 h-6 text-blue-600 dark:text-blue-400" />
     <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">기업규모별 합격 스펙</h2>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Large Company */}
      <div className="bg-[#F4F8FF] dark:bg-blue-900/10 p-6 rounded-xl border border-blue-200 dark:border-blue-800/30">
        <h3 className="font-bold text-[16px] text-blue-900 dark:text-blue-300 mb-4 text-center border-b border-blue-200 dark:border-blue-800/30 pb-3">대기업</h3>
        <ul className="space-y-3 text-[14px] text-slate-700 dark:text-slate-300">
          {editableData.companySpecs.large.specs.map((spec, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-blue-500 mt-1">•</span>
              {isEditing ? (
                <input
                  type="text"
                  value={spec}
                  onChange={(e) => {
                    const newSpecs = [...editableData.companySpecs.large.specs];
                    newSpecs[idx] = e.target.value;
                    setEditableData(prev => ({
                      ...prev,
                      companySpecs: {
                        ...prev.companySpecs,
                        large: { specs: newSpecs }
                      }
                    }));
                  }}
                  className="flex-1 p-1 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded focus:ring-2 outline-none"
                />
              ) : (
                <span>{spec}</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Medium Company */}
      <div className="bg-[#F0FDF4] dark:bg-green-900/10 p-6 rounded-xl border border-green-300 dark:border-green-700/50">
        <h3 className="font-bold text-[16px] text-green-900 dark:text-green-300 mb-4 text-center border-b border-green-200 dark:border-green-800/30 pb-3">중견기업</h3>
        <ul className="space-y-3 text-[14px] text-slate-700 dark:text-slate-300">
          {editableData.companySpecs.medium.specs.map((spec, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-green-500 mt-1">•</span>
              {isEditing ? (
                <input
                  type="text"
                  value={spec}
                  onChange={(e) => {
                    const newSpecs = [...editableData.companySpecs.medium.specs];
                    newSpecs[idx] = e.target.value;
                    setEditableData(prev => ({
                      ...prev,
                      companySpecs: {
                        ...prev.companySpecs,
                        medium: { specs: newSpecs }
                      }
                    }));
                  }}
                  className="flex-1 p-1 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded focus:ring-2 outline-none"
                />
              ) : (
                <span>{spec}</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Small Company */}
      <div className="bg-[#FFF7ED] dark:bg-orange-900/10 p-6 rounded-xl border border-orange-200 dark:border-orange-800/30">
        <h3 className="font-bold text-[16px] text-orange-900 dark:text-orange-300 mb-4 text-center border-b border-orange-200 dark:border-orange-800/30 pb-3">중소기업</h3>
        <ul className="space-y-3 text-[14px] text-slate-700 dark:text-slate-300">
          {editableData.companySpecs.small.specs.map((spec, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-[#EA580C] mt-1">•</span>
              {isEditing ? (
                <input
                  type="text"
                  value={spec}
                  onChange={(e) => {
                    const newSpecs = [...editableData.companySpecs.small.specs];
                    newSpecs[idx] = e.target.value;
                    setEditableData(prev => ({
                      ...prev,
                      companySpecs: {
                        ...prev.companySpecs,
                        small: { specs: newSpecs }
                      }
                    }));
                  }}
                  className="flex-1 p-1 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded focus:ring-2 outline-none"
                />
              ) : (
                <span>{spec}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
   </div>
   )}

   {/* Client Status Analysis */}
   {editableData.clientStatusAnalysis && (
   <div id="client-status-analysis" className={`relative bg-[#F0FDF4] dark:bg-green-900/10 p-8 rounded-xl border border-green-200 dark:border-green-800/30 scroll-mt-8 ${hiddenSections.has('client-status-analysis') ? 'hidden' : ''}`}>
    <DeleteButton id="client-status-analysis" />
    <div className="flex items-center gap-3 mb-6">
     <TrendingUp className="w-6 h-6 text-green-700 dark:text-green-500" />
     <h2 className="text-xl font-bold text-green-900 dark:text-green-300 tracking-tight">내담자 현황 분석</h2>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-700">
        <div className="text-[14px] font-medium text-slate-600 dark:text-slate-400 mb-2">현재 상태</div>
        {isEditing ? (
          <textarea
            value={editableData.clientStatusAnalysis.currentStatus}
            onChange={(e) => {
              setEditableData(prev => ({
                ...prev,
                clientStatusAnalysis: {
                  ...prev.clientStatusAnalysis,
                  currentStatus: e.target.value
                }
              }));
            }}
            className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[16px] font-bold text-slate-800 dark:text-slate-200 min-h-[60px]"
          />
        ) : (
          <div className="text-[16px] font-bold text-slate-800 dark:text-slate-200">{editableData.clientStatusAnalysis.currentStatus}</div>
        )}
      </div>
      <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-700">
        <div className="text-[14px] font-medium text-slate-600 dark:text-slate-400 mb-2">목표 상태</div>
        {isEditing ? (
          <textarea
            value={editableData.clientStatusAnalysis.targetStatus}
            onChange={(e) => {
              setEditableData(prev => ({
                ...prev,
                clientStatusAnalysis: {
                  ...prev.clientStatusAnalysis,
                  targetStatus: e.target.value
                }
              }));
            }}
            className="w-full p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[16px] font-bold text-green-700 dark:text-green-400 min-h-[60px]"
          />
        ) : (
          <div className="text-[16px] font-bold text-green-700 dark:text-green-400">{editableData.clientStatusAnalysis.targetStatus}</div>
        )}
      </div>
    </div>

    <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-700">
      <div className="text-[15px] font-bold text-slate-800 dark:text-slate-200 mb-4">갭(Gap) 분석 및 극복 방안</div>
      <ul className="space-y-3">
        {editableData.clientStatusAnalysis.gapAnalysis.map((gap, idx) => (
          <li key={idx} className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400 font-bold text-[12px] shrink-0 mt-0.5">{idx + 1}</div>
            {isEditing ? (
              <textarea
                value={gap}
                onChange={(e) => {
                  const newGaps = [...editableData.clientStatusAnalysis.gapAnalysis];
                  newGaps[idx] = e.target.value;
                  setEditableData(prev => ({
                    ...prev,
                    clientStatusAnalysis: {
                      ...prev.clientStatusAnalysis,
                      gapAnalysis: newGaps
                    }
                  }));
                }}
                className="flex-1 p-2 bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-lg focus:ring-2 outline-none text-[14px] text-slate-700 dark:text-slate-300 min-h-[60px]"
              />
            ) : (
              <span className="text-[14px] text-slate-700 dark:text-slate-300 leading-relaxed">{gap.replace(/\*\*(.*?)\*\*/g, '$1')}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
   </div>
   )}

   {/* Expert Final Suggestion */}
   {editableData.comprehensiveOpinion && (
   <div id="expert-suggestion" className={`relative bg-gradient-to-br from-blue-600 to-indigo-600 p-8 rounded-xl border border-blue-500 shadow-lg scroll-mt-8 text-white ${hiddenSections.has('expert-suggestion') ? 'hidden' : ''}`}>
    <DeleteButton id="expert-suggestion" />
    <div className="flex items-center gap-3 mb-6">
     <Lightbulb className="w-6 h-6 text-yellow-300" />
     <h2 className="text-xl font-bold tracking-tight">전문가 최종 제언</h2>
    </div>

    <div className="space-y-4 text-[15px] leading-relaxed mb-6">
      {editableData.comprehensiveOpinion.expertSuggestion.paragraphs.map((paragraph, idx) => (
        <div key={idx}>
          {isEditing ? (
            <textarea
              value={paragraph}
              onChange={(e) => {
                const newParagraphs = [...editableData.comprehensiveOpinion.expertSuggestion.paragraphs];
                newParagraphs[idx] = e.target.value;
                setEditableData(prev => ({
                  ...prev,
                  comprehensiveOpinion: {
                    ...prev.comprehensiveOpinion,
                    expertSuggestion: {
                      ...prev.comprehensiveOpinion.expertSuggestion,
                      paragraphs: newParagraphs
                    }
                  }
                }));
              }}
              className="w-full p-2 bg-white/10 border border-white/20 rounded-lg focus:ring-2 outline-none text-white min-h-[80px]"
            />
          ) : (
            <p>{paragraph}</p>
          )}
        </div>
      ))}
    </div>

    <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20 space-y-4 text-[15px] leading-relaxed">
      <div>
        <span className="font-bold text-yellow-300 block mb-1">▶ 추천 전략:</span>
        {isEditing ? (
          <textarea
            value={editableData.comprehensiveOpinion.expertSuggestion.strategy}
            onChange={(e) => {
              setEditableData(prev => ({
                ...prev,
                comprehensiveOpinion: {
                  ...prev.comprehensiveOpinion,
                  expertSuggestion: {
                    ...prev.comprehensiveOpinion.expertSuggestion,
                    strategy: e.target.value
                  }
                }
              }));
            }}
            className="w-full p-2 bg-white/10 border border-white/20 rounded-lg focus:ring-2 outline-none text-white min-h-[60px]"
          />
        ) : (
          <p>{editableData.comprehensiveOpinion.expertSuggestion.strategy}</p>
        )}
      </div>
      <div>
        <span className="font-bold text-yellow-300 block mb-1">▶ 전망:</span>
        {isEditing ? (
          <textarea
            value={editableData.comprehensiveOpinion.expertSuggestion.outlook}
            onChange={(e) => {
              setEditableData(prev => ({
                ...prev,
                comprehensiveOpinion: {
                  ...prev.comprehensiveOpinion,
                  expertSuggestion: {
                    ...prev.comprehensiveOpinion.expertSuggestion,
                    outlook: e.target.value
                  }
                }
              }));
            }}
            className="w-full p-2 bg-white/10 border border-white/20 rounded-lg focus:ring-2 outline-none text-white min-h-[60px]"
          />
        ) : (
          <p>{editableData.comprehensiveOpinion.expertSuggestion.outlook}</p>
        )}
      </div>
    </div>
   </div>
   )}
   
   {selectedJobForDetails && (
     <JobExtraDetailsModal 
       jobCd={selectedJobForDetails.cd} 
       jobNm={selectedJobForDetails.nm} 
       onClose={() => setSelectedJobForDetails(null)} 
     />
   )}
  </div>
 );
};

export default DashboardReport;