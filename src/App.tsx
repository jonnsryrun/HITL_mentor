/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { GoogleGenAI } from "@google/genai";
import { 
  User, 
  GraduationCap, 
  Award, 
  Heart, 
  Target, 
  MessageSquare, 
  Send, 
  Copy, 
  Check, 
  Loader2,
  FileText,
  Sparkles,
  Edit3,
  Save,
  ChevronRight,
  ChevronDown,
  ArrowDownCircle,
  Download,
  CheckCircle2,
  Quote,
  Lightbulb,
  BookOpen,
  Briefcase,
  MapPin,
  Info,
  X,
  Upload,
  Sun,
  Moon,
  LogOut,
  Twitter,
  Link,
  Key,
  Coins,
  Bot
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from './context/ThemeContext';
// @ts-ignore

import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

import { REGIONS } from './data/regions';
import { RegionSelector } from './components/RegionSelector';
import { MajorSelector } from './components/MajorSelector';
import { JobSelector } from './components/JobSelector';
import { EDUCATION_LEVELS } from './data/education';
import { DashboardReport } from './components/DashboardReport';
import { fetchJobDetails, JobDetails } from './services/jobService';
import { supabase } from './lib/supabase';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

const Type = {
  OBJECT: "OBJECT",
  STRING: "STRING",
  NUMBER: "NUMBER",
  ARRAY: "ARRAY",
  INTEGER: "INTEGER",
  BOOLEAN: "BOOLEAN",
  NULL: "NULL",
} as const;

// Helper to call Gemini API directly from frontend or via proxy
const callGeminiAPI = async (params: { model: string, contents: any, config?: any }) => {
  try {
    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: params.model,
        contents: params.contents,
        config: params.config,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error: any) {
    let errorMsg = error?.message || String(error);
    
    if (typeof errorMsg === 'string' && errorMsg.startsWith('{')) {
      try {
        const parsed = JSON.parse(errorMsg);
        if (parsed.error?.message) errorMsg = parsed.error.message;
        else if (parsed.error) errorMsg = parsed.error;
      } catch (e) {}
    }

    if (errorMsg !== "API_KEY_REQUIRED") {
      console.error("Gemini API Error:", errorMsg);
    }
    if (errorMsg.includes("Forbidden") || errorMsg.includes("403")) {
      throw new Error("API_KEY_FORBIDDEN");
    }
    throw new Error(errorMsg || "Failed to generate content");
  }
};

// Initialize Gemini API
// We will create the instance inside the functions to use the latest API key
interface Experience {
  job: string;
  period: string;
  tasks: string;
}

interface ClientData {
  name: string;
  age: string;
  gender: string;
  schoolName: string;
  education: string;
  majorCode: string;
  major: string;
  additionalInfo: string;
  desiredJobCode1: string;
  desiredJob1: string;
  desiredJobCode2: string;
  desiredJob2: string;
  desiredLocation1: string;
  desiredLocation2: string;
  desiredSalary: string;
  issueDate: string;
  counselorName: string;
}

interface JobPosting {
  wantedAuthNo: string;
  company: string;
  title: string;
  salTpNm: string;
  sal: string;
  region: string;
  minEdubg: string;
  career: string;
  closeDt: string;
  wantedInfoUrl: string;
  sourceJob?: string;
}

const INITIAL_DATA: ClientData = {
  name: '',
  age: '',
  gender: '',
  schoolName: '',
  education: '',
  majorCode: '',
  major: '',
  additionalInfo: '',
  desiredJobCode1: '',
  desiredJob1: '',
  desiredJobCode2: '',
  desiredJob2: '',
  desiredLocation1: '',
  desiredLocation2: '',
  desiredSalary: '',
  issueDate: new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }),
  counselorName: 'AI Job Mentor',
};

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
}

const SelfIntroLoader = () => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 1.05 }}
    className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center space-y-6 shadow-xl shadow-slate-200/50 dark:shadow-none"
  >
    <div className="relative">
      <div className="absolute inset-0 bg-orange-100 dark:bg-orange-900/50 blur-2xl rounded-full opacity-60 animate-pulse"></div>
      <div className="relative w-20 h-20 border-[4px] border-orange-50 dark:border-orange-900/30 border-t-orange-500 dark:border-t-orange-400 rounded-full animate-spin shadow-md"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-full shadow-sm flex items-center justify-center">
          <FileText className="w-5 h-5 text-orange-500 dark:text-orange-400 animate-pulse font-bold" />
        </div>
      </div>
    </div>
    <div className="space-y-2">
      <p className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">자기소개서 초안 작성 중</p>
      <p className="text-[15px] text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">내담자의 핵심 역량과 최신 채용 트렌드를 결합하여 설득력 있는 문장을 구성하고 있습니다.</p>
    </div>
  </motion.div>
);

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [data, setData] = useState<ClientData>(INITIAL_DATA);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [jobDetailsList, setJobDetailsList] = useState<JobDetails[]>([]);
  const [selfIntro, setSelfIntro] = useState<string | null>(null);
  const [isSelfIntroLoading, setIsSelfIntroLoading] = useState(false);
  const [isEditingSelfIntro, setIsEditingSelfIntro] = useState(false);
  const [isEditingReport, setIsEditingReport] = useState(false);
  const [tempReportData, setTempReportData] = useState<ReportData | null>(null);
  const [editableSelfIntro, setEditableSelfIntro] = useState<string>("");
  const [isCopied, setIsCopied] = useState(false);
  const [needsApiKey, setNeedsApiKey] = useState(false);
  const [apiKeyErrorType, setApiKeyErrorType] = useState<'missing' | 'forbidden' | 'change'>('missing');
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    const checkApiKey = async () => {
      let apiKey = "";
      try {
        const envKey = (process.env as any).GEMINI_API_KEY || (process.env as any).API_KEY;
        if (envKey && envKey !== "undefined" && envKey !== "MY_GEMINI_API_KEY" && envKey !== "") {
          apiKey = envKey;
        }
      } catch (e) {
        // Ignore process is not defined error
      }
      
      if (!apiKey || apiKey === "undefined" || apiKey === "MY_GEMINI_API_KEY" || apiKey === "") {
        try {
          const configRes = await fetch('/api/config');
          const configData = await configRes.json();
          if (configData.geminiApiKey && configData.geminiApiKey !== "MY_GEMINI_API_KEY") {
            apiKey = configData.geminiApiKey;
          }
        } catch (e) {
          console.warn("Failed to fetch runtime config:", e);
        }
      }
      
      // Removed setNeedsApiKey(true) to prevent the API selection screen from showing on load
    };
    checkApiKey();
  }, []);

  const handleCopySelfIntro = async () => {
    if (!selfIntro) return;
    try {
      await navigator.clipboard.writeText(selfIntro);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleDownloadSelfIntro = async () => {
    if (!selfIntro || !selfIntroRef.current) return;
    
    try {
      const element = selfIntroRef.current;
      
      // Wait for fonts to load and animations to finish
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const dataUrl = await toPng(element, { 
        quality: 0.98,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left'
        }
      });
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      let heightLeft = pdfHeight;
      let position = 0;

      pdf.addImage(dataUrl, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`${data.name || '내담자'}_맞춤형_자기소개서.pdf`);
    } catch (error) {
      console.error('PDF generation failed:', error);
      alert('PDF 생성 중 오류가 발생했습니다.');
    }
  };
  const [isJobsLoading, setIsJobsLoading] = useState(false);
  const [isJobsError, setIsJobsError] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isSurveyModalOpen, setIsSurveyModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  const pdfContentRef = useRef<HTMLDivElement>(null);
  const selfIntroRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLElement>(null);

  const downloadProfilePDF = async () => {
    if (!profileRef.current) return;
    
    try {
      const element = profileRef.current;
      
      // We need to wait for fonts to load and animations to finish
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const dataUrl = await toPng(element, { 
        quality: 0.98,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left'
        },
        filter: (node) => {
          if (node instanceof Element && node.classList && node.classList.contains('print:hidden')) {
            return false;
          }
          return true;
        }
      });
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      let heightLeft = pdfHeight;
      let position = 0;

      pdf.addImage(dataUrl, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`${data.name || '내담자'}_프로필.pdf`);
    } catch (error) {
      console.error('PDF generation failed:', error);
      alert('PDF 생성 중 오류가 발생했습니다.');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setData(prev => {
      const newData = { ...prev, [name]: value };
      if (name === 'education') {
        const requiresMajor = ['대졸(2~3년)', '대졸(4년)', '석사', '박사'].includes(value);
        if (!requiresMajor) {
          newData.majorCode = '';
          newData.major = '';
        }
      }
      return newData;
    });
  };

  const handleAutoFill = () => {
    setData({
      name: '김철수',
      age: '28',
      gender: '남성',
      schoolName: '한국대학교',
      education: '대졸(4년)',
      majorCode: '040801',
      major: '공학계열 > 컴퓨터·통신 > 컴퓨터공학',
      additionalInfo: `[경력 사항]
- 웹 개발자 (2022.01 - 2023.12): 프론트엔드 개발 및 유지보수
- IT 인턴 (2021.06 - 2021.09): QA 및 문서화 작업
- 교내 IT 동아리 (2020.03 - 2020.12): 웹 서비스 기획 및 개발 참여

[어학 및 자격증]
- 정보처리기사 자격증 보유
- 토익 850점

[핵심 역량 및 강점]
- React, TypeScript, Node.js, AWS 기초
- 문제 해결 능력, 원만한 커뮤니케이션, 학습 의지
- 꼼꼼하고 분석적인 성격, 팀워크를 중시하며 새로운 기술 학습에 거부감이 없음

[특이사항 및 제약사항]
- 실무 경험 부족 및 포트폴리오 정리의 어려움
- 연봉 3,500만원 이상, 워라밸이 보장되는 기업 선호
- 안정적인 수입 필요
- 상담사 의견: 개발에 대한 열정이 높으나 실무 경험이 다소 부족함. 국민취업지원제도 일경험 프로그램을 통한 실무 역량 강화가 필요해 보임.`,
      desiredJobCode1: '1333',
      desiredJob1: '정보통신 연구개발직 및 공학기술직 > 소프트웨어 개발자 > 웹 개발자',
      desiredJobCode2: '1332',
      desiredJob2: '정보통신 연구개발직 및 공학기술직 > 소프트웨어 개발자 > 응용 소프트웨어 개발자',
      desiredLocation1: '서울 강남구',
      desiredLocation2: '경기 성남시 분당구',
      desiredSalary: '3500만원 이상',
      issueDate: new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }),
      counselorName: '담당 직업상담사',
    });
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const generateReport = async () => {
    if (!data.name || !data.desiredJob1) {
      alert("내담자 이름과 희망 직무(1순위)는 필수 입력 사항입니다.");
      return;
    }

    setIsLoading(true);
    setIsJobsLoading(true);
    setReportData(null);
    setJobs([]);
    setJobDetailsList([]);
    
    try {
      const jobItems = [
        { name: data.desiredJob1, code: data.desiredJobCode1 },
        { name: data.desiredJob2, code: data.desiredJobCode2 }
      ].filter(j => j.name);

      let jobDetailsPromise = Promise.resolve();
      if (jobItems.length > 0) {
        jobDetailsPromise = Promise.all(jobItems.map(async (job) => {
          const jobParts = job.name.split('>');
          const keyword = jobParts[jobParts.length - 1].split(',')[0].trim();
          let details = await fetchJobDetails(keyword, job.code);
          
          if (!details || !details.jobCd) {
            if (isDemoMode) {
              return {
                jobCd: 'DEMO_JOB',
                jobNm: keyword,
                jobSum: `${keyword} 직무에 대한 데모 요약 설명입니다.`,
                way: "관련 전공 이수 및 실무 경험",
                sal: "평균 3,500만원",
                jobProspect: "유지",
                jobAbil: "문제해결능력, 커뮤니케이션",
                knowldg: "관련 분야 전문 지식",
                jobChr: "팀워크 중심의 업무 환경",
                jobIntrst: "탐구형",
                jobVals: "성취, 안정성"
              } as JobDetails;
            }
            // API에서 정보를 찾지 못한 경우, 빈 정보 반환 (AI 분석 생략)
            return details;
          }
          return details;
        }))
          .then(results => {
            const validDetails = results.filter((d): d is JobDetails => d !== null);
            setJobDetailsList(validDetails);
          });
      }

      const model = "gemini-2.5-flash";
      const prompt = `직업상담사 AI. 내담자 프로필 분석 후 JSON 반환. 간결한 핵심 키워드 위주.

[내담자 정보]
- 학력/전공: ${data.major} ${data.education}
- 희망직무: 1순위 ${data.desiredJob1 || '미정'}, 2순위 ${data.desiredJob2 || '미정'}
- 희망지역: 1순위 ${data.desiredLocation1 || '미정'}, 2순위 ${data.desiredLocation2 || '미정'}
${data.additionalInfo ? `- 추가정보:\n${data.additionalInfo}\n` : '- 추가정보: 없음 (입력된 자격증, 어학, 실무경험, 교육이수 내역이 전혀 없음)\n'}

[직무 정보 요약]
${jobDetailsList.map(job => `
- ${job.jobNm}: ${job.jobSum.substring(0, 100)}... / 요구능력: ${job.jobAbil.substring(0, 100)}...
`).join('\n')}

[출력 JSON 구조 및 조건]
1. clientType: 5개 중 택1 (<빠른취업준비유형>, <역량강화준비유형>, <종합지원준비유형>, <진로탐색집중유형>, <실무경험보완유형>)
2. specialNotes: 특이사항 2~3개 (title, description)
3. experienceSummary: 경력/인턴만 요약 (예: '인턴 3개월', '신입')
4. diagnosisResult.typeEnglishName: 역량 유형 영문명
5. coreCompetencies: 5개 항목 0~100점 평가 (실무경험, 자격보유, 전문교육, 어학역량, 직무적합성).
**[중요: 매우 엄격하고 명확한 종합역량평가 점수 산정 기준]**
- **실무경험**: 총 실무경력 5년 이상이면 100점, 4년 80점, 3년 60점, 2년 40점, 1년 20점, 1년 미만(인턴 등)은 10점, 없으면 반드시 0점 부여.
- **자격보유**: 5개 이상이면 100점, 4개 80점, 3개 60점, 2개 40점, 1개 20점, 없으면 반드시 0점 부여.
- **전문교육**: 교육 이수 항목이 5개 이상이면 100점, 4개 80점, 3개 60점, 2개 40점, 1개 20점, 없으면 반드시 0점 부여.
- **어학역량**: 토익 900점 이상(또는 이에 준하는 수준)이면 100점, 800점대 80점, 700점대 60점, 600점대 40점, 그 이하 20점, 어학 관련 내용이 없으면 반드시 0점 부여.
- **직무적합성**: 위 4개 항목(실무경험, 자격보유, 전문교육, 어학역량)의 실제 평균 점수로 계산하여 환산.
- 없는 사실을 지어내어 점수를 주지 말 것.
6. jobReadiness: 취업 준비도 상위 % (overallPercentile, certificatesPercentile, educationPercentile, experiencePercentile)
**[중요: 취업 준비도 상위 % 평가 기준]**
- **자격증(certificatesPercentile)**: 5개 이상이면 상위 5%, 4개 상위 15%, 3개 상위 30%, 2개 상위 50%, 1개 상위 70%, 전혀 없으면 상위 100% (가장 낮음).
- **전문교육(educationPercentile)**: 교육 이수 항목이 5개 이상이면 상위 5%, 그 이하는 개수에 비례하여 산정 (예: 1개 시 상위 70%, 없으면 상위 100%).
- **실무경험(experiencePercentile)**: 실무 경력이 총합 5년 이상이면 상위 5%, 4년 상위 15%, 3년 상위 30%, 2년 상위 50%, 1년 상위 70%, 1년 미만(인턴 등)은 상위 85%, 전혀 없으면 상위 100%.
- **overallPercentile**: 위 세 항목을 종합적으로 고려한 최종 상위 %.
7. hardSkills: 자격증(certificates), 전문교육(education), 어학(language) 추출. 없으면 빈 배열.
8. practicalExperience: 실무 경험(experiences), 주요 성과(keyAchievements) 추출. 없으면 빈 배열.
9. requiredSkills: 1순위 직무 핵심 요구능력 상위 8개 (키워드, percentage)
10. workforceStatus: 1순위 직무 인력현황 (jobName, data(4년치 seekers, postings), growthRate, supplyDemandRatio, marketOutlook)
11. comprehensiveOpinion: 종합 분석 (evaluation, coreStrengths, weaknessPriority, customStrategy, expertSuggestion)
12. employmentDuration: 기업규모별(대기업, 중견, 중소) 예상 취업 소요 기간(개월 수) 추정
13. employmentPaths: 기업규모별 주요 채용 경로(channels)와 접근 전략(strategy)
14. companySpecs: 기업규모별 실제 합격자 평균 스펙(specs) 4~5가지
15. clientStatusAnalysis: 내담자 현재 상태(currentStatus), 목표 상태(targetStatus), 갭 분석 및 극복 방안(gapAnalysis, ** 마크다운 등 특수기호 절대 사용 금지 및 평문으로만 작성)
16. qna: 현직자에게 가장 많이 묻는 질문(question)과 답변(answer) 5가지
17. recommendedJobs: 유사 가능 직무 추천 (jobsCd: 워크넷 직무코드 (예: 08(경영·행정·사무), 133(응용 SW), 16(영업·판매) 등 5자리/2자리 코드나 기타 유효한 분류코드), jobs: [{title: 직무명, matchRate: 매칭률, reason: 사유, strategy: 대응전략}], contingencyPlan: 컨틴전시플랜 배열)
- 주의: 모든 항목은 내담자 맞춤형으로 구체적으로 작성할 것.`.trim();

      const fetchJobsPromise = (async () => {
        setIsJobsError(false);
        try {
          const regionCode1 = REGIONS.find(r => r.name === data.desiredLocation1)?.code || '';
          const regionCode2 = REGIONS.find(r => r.name === data.desiredLocation2)?.code || '';
          const regionCodes = [regionCode1, regionCode2].filter(c => c && c !== '00000');
          if (regionCodes.length === 0) regionCodes.push(''); // fallback to all regions
          
          const jobsToFetch = [
            { name: data.desiredJob1, label: '1순위' },
            { name: data.desiredJob2, label: '2순위' }
          ].filter(j => j.name);

          if (jobsToFetch.length === 0 && data.major) {
            jobsToFetch.push({ name: data.major, label: '전공관련' });
          }

          const allFetchedJobs: JobPosting[] = [];

          for (const regionCode of regionCodes) {
            for (const jobInfo of jobsToFetch) {
              // Extract the most specific part of the job name (e.g., after '>' or '/')
              const keyword = jobInfo.name.split('>').pop()?.split('/')[0].trim() || jobInfo.name;
              if (!keyword) continue;

              let apiUrl = `/api/jobs?`;
              const params = new URLSearchParams();
              if (regionCode) params.append('region', regionCode);
              params.append('keyword', keyword);
              
              apiUrl += params.toString();

              try {
                const response = await fetch(apiUrl);
                if (!response.ok) continue;
              
              const xmlText = await response.text();
              const parser = new DOMParser();
              const xmlDoc = parser.parseFromString(xmlText, "text/xml");
              
              const wantedNodes = xmlDoc.getElementsByTagName("wanted");
              for (let i = 0; i < wantedNodes.length; i++) {
                const node = wantedNodes[i];
                allFetchedJobs.push({
                  wantedAuthNo: node.getElementsByTagName("wantedAuthNo")[0]?.textContent || '',
                  company: node.getElementsByTagName("company")[0]?.textContent || '',
                  title: node.getElementsByTagName("title")[0]?.textContent || '',
                  salTpNm: node.getElementsByTagName("salTpNm")[0]?.textContent || '',
                  sal: node.getElementsByTagName("sal")[0]?.textContent || '',
                  region: node.getElementsByTagName("region")[0]?.textContent || '',
                  minEdubg: node.getElementsByTagName("minEdubg")[0]?.textContent || '',
                  career: node.getElementsByTagName("career")[0]?.textContent || '',
                  closeDt: node.getElementsByTagName("closeDt")[0]?.textContent || '',
                  wantedInfoUrl: node.getElementsByTagName("wantedInfoUrl")[0]?.textContent || '',
                  sourceJob: jobInfo.label
                });
              }
            } catch (e) {
              console.error(`Failed to fetch jobs for ${keyword}:`, e);
            }
          }
        }
        
        // Deduplicate by wantedAuthNo, keeping the first occurrence (higher priority)
        const uniqueJobsMap = new Map<string, JobPosting>();
        for (const job of allFetchedJobs) {
          if (!uniqueJobsMap.has(job.wantedAuthNo)) {
            uniqueJobsMap.set(job.wantedAuthNo, job);
          }
        }
        setJobs(Array.from(uniqueJobsMap.values()));
      } catch (error) {
          console.error("Failed to fetch jobs:", error);
          setJobs([]);
          setIsJobsError(true);
        }
      })();

      Promise.all([fetchJobsPromise, jobDetailsPromise]).finally(() => {
        setIsJobsLoading(false);
      });

      const parts: any[] = [{ text: prompt }];

      if (isDemoMode) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        const mockReport: ReportData = {
          clientType: "취업준비생",
          specialNotes: [
            {
              title: "희망 직무 변경",
              description: "기존 마케팅 직무에서 데이터 분석 직무로 희망 직무를 변경함. 관련 경험 부족에 대한 우려가 있음."
            },
            {
              title: "공백기",
              description: "졸업 후 1년의 공백기가 있음. 이 기간 동안의 활동을 직무 역량과 연결하는 전략이 필요함."
            }
          ],
          executiveSummary: `${data.name}님은 ${data.major ? `${data.major} 전공 지식을 바탕으로 ` : ''}${data.desiredJob1 || '관련 직무'} 분야에서 성장할 잠재력을 갖추고 있습니다. 특히 데이터 분석 및 활용 능력과 꼼꼼한 업무 처리 능력이 돋보이며, 이는 실무에서 발생할 수 있는 다양한 문제를 해결하는 데 큰 강점이 될 것입니다.`,
          diagnosisResult: {
            type: "성장 잠재력형 인재",
            typeEnglishName: "Growth Potential Talent",
            typeDescription: "기본기가 탄탄하고 새로운 지식 습득에 대한 열의가 높아, 체계적인 교육과 실무 경험이 더해지면 빠르게 핵심 인재로 성장할 수 있는 유형입니다.",
            score: 85,
            scoreLevel: "우수"
          },
          experienceSummary: "인턴 경험 9개월",
          hardSkills: {
            certificates: data.additionalInfo.includes('자격') || data.additionalInfo.includes('기사') ? ["국제무역사 1급", "물류관리사", "원산지관리사", "유통관리사 2급", "컴퓨터활용능력 1급", "지게차운전기능사"] : [],
            education: data.additionalInfo.includes('교육') || data.additionalInfo.includes('과정') ? { title: "한국무역협회 무역전문가양성과정", period: "2024.01 ~ 2025.04 (16개월)" } : undefined,
            language: data.additionalInfo.includes('토익') || data.additionalInfo.includes('어학') || data.additionalInfo.includes('영어') ? "어학점수 보유" : undefined
          },
          practicalExperience: {
            experiences: data.additionalInfo.includes('인턴') || data.additionalInfo.includes('경력') || data.additionalInfo.includes('실무') ? [
              { title: "청주도시공사 (3개월 인턴)", description: "시설운영행정사무보조" },
              { title: "청주산업단지관리공단 (3개월 인턴)", description: "입주기업 지원 및 행정보조" },
              { title: "한국소비자원 (3개월 인턴)", description: "분쟁조정총괄팀 인턴" }
            ] : [],
            keyAchievements: data.additionalInfo.includes('인턴') || data.additionalInfo.includes('경력') || data.additionalInfo.includes('실무') ? {
              items: [
                { text: "중소기업 수출 지원 및 해외박람회 참가" },
                { text: "10만 달러 규모의 수출계약 성사에 기여", isHighlighted: true },
                { text: "단가절감액 데이터 분석을 통한 성과 창출" }
              ],
              award: {
                title: "지역무역전문가 인증 수여",
                organization: "산업통상자원부 장관"
              }
            } : { items: [] }
          },
          swotAnalysis: {
            strengths: ["탄탄한 전공 지식", "데이터 분석 역량", "꼼꼼한 업무 처리"],
            weaknesses: ["실무 경험 부족", "외국어 커뮤니케이션 능력 보완 필요"],
            opportunities: ["데이터 관련 직무 수요 증가", "신입 채용 확대 추세"],
            threats: ["동일 직무 지원자들의 높은 스펙", "빠르게 변화하는 기술 트렌드"]
          },
          sellingPoints: [
            { title: "데이터 기반의 문제 해결 능력", description: "객관적인 데이터를 바탕으로 문제를 분석하고 합리적인 해결책을 도출할 수 있습니다." },
            { title: "빠른 학습 능력과 적응력", description: "새로운 툴이나 기술을 빠르게 습득하고 실무에 적용할 수 있는 유연함을 갖추고 있습니다." }
          ],
          expertActionPlan: {
            mindset: "실무 경험 부족을 두려워하지 말고, 적극적으로 배우고 성장하려는 자세를 어필하세요.",
            action1: { title: "포트폴리오 고도화", description: "진행했던 프로젝트를 실무 관점에서 재정리하고, 본인의 기여도와 성과를 명확히 보여주는 포트폴리오를 완성하세요." },
            action2: { title: "직무 관련 자격증 취득", description: "데이터 분석 관련 자격증(ADsP, SQLD 등)을 취득하여 객관적인 역량을 증명하세요." },
            action3: { title: "실무 중심의 면접 준비", description: "본인의 경험을 직무 역량과 연결하여 설명하는 연습을 하고, 예상 질문에 대한 답변을 미리 준비하세요." }
          },
          coreCompetencies: [
            { name: "실무경험", percentage: data.additionalInfo.includes('인턴') || data.additionalInfo.includes('경력') || data.additionalInfo.includes('실무') ? 70 : 0 },
            { name: "자격보유", percentage: data.additionalInfo.includes('자격') || data.additionalInfo.includes('기사') ? 95 : 0 },
            { name: "전문교육", percentage: data.additionalInfo.includes('교육') || data.additionalInfo.includes('과정') ? 90 : 0 },
            { name: "어학역량", percentage: data.additionalInfo.includes('토익') || data.additionalInfo.includes('어학') || data.additionalInfo.includes('영어') ? 75 : 0 },
            { name: "직무적합성", percentage: data.major ? 85 : 30 }
          ],
          coreStrategy: "보유한 전공 지식과 데이터 분석 역량을 실무 프로젝트 경험과 연결하여 어필하는 전략이 필요합니다. 인턴십이나 직무 부트캠프 등을 통해 실전 경험을 쌓고, 이를 포트폴리오로 구체화하는 것을 추천합니다.",
          roadmap: [
            { step: "1단계", title: "직무 역량 강화", period: "1~2개월", description: "관련 자격증 취득 및 포트폴리오 재정비", tasks: ["ADsP 자격증 취득", "프로젝트 포트폴리오 완성"] },
            { step: "2단계", title: "실무 경험 축적", period: "3~6개월", description: "인턴십 또는 직무 부트캠프 참여", tasks: ["관련 직무 인턴십 지원", "실무 프로젝트 수행"] },
            { step: "3단계", title: "본격적인 구직 활동", period: "6개월 이후", description: "맞춤형 입사 지원 및 면접 준비", tasks: ["관심 기업 분석 및 지원서 작성", "모의 면접 진행"] }
          ],
          qna: [
            { question: "실무 경험이 부족한데 어떻게 어필해야 할까요?", answer: "학교 프로젝트나 개인적으로 진행한 과제를 실무 관점에서 재해석하여 어필하세요. 어떤 문제를 어떻게 해결했는지 구체적으로 설명하는 것이 중요합니다." },
            { question: "면접에서 가장 중요하게 평가하는 부분은 무엇인가요?", answer: "직무에 대한 이해도와 함께 일하고 싶은 태도를 가장 중요하게 평가합니다. 본인의 강점을 직무와 연결하여 자신감 있게 답변하세요." },
            { question: "비전공자도 해당 직무에 지원할 수 있나요?", answer: "네, 가능합니다. 전공 지식보다는 해당 직무를 수행하기 위해 그동안 어떤 노력을 해왔는지, 관련 교육이나 프로젝트 경험을 어떻게 쌓아왔는지를 구체적으로 보여주는 것이 더 중요합니다." },
            { question: "입사 후 가장 먼저 하게 되는 업무는 무엇인가요?", answer: "보통 온보딩 교육 후 팀의 보조 업무나 기존 데이터를 정리하는 작업부터 시작합니다. 이 과정에서 회사의 업무 프로세스와 실무 환경을 자연스럽게 익히게 됩니다." },
            { question: "워라밸(일과 삶의 균형)은 어떤 편인가요?", answer: "프로젝트 마감일 등 특정 시기에는 야근이 발생할 수 있지만, 전반적으로는 유연근무제 등을 도입하여 개인의 워라밸을 존중하는 문화가 자리잡고 있습니다." }
          ],
          adminChecklist: [
            "이력서 및 자기소개서 초안 작성 완료",
            "포트폴리오 구성 기획",
            "관심 기업 리스트업"
          ],
          encouragementMessage: {
            title: "당신의 잠재력을 믿습니다!",
            content: "지금까지 잘 해오셨습니다. 본인의 강점을 믿고 꾸준히 준비한다면 반드시 좋은 결과가 있을 것입니다. AI Job Mentor가 항상 응원하겠습니다."
          },
          jobReadiness: {
            overallPercentile: 25,
            certificatesPercentile: 15,
            educationPercentile: 20,
            experiencePercentile: 45
          },
          requiredSkills: [
            { name: "물류관리 시스템 (WMS/TMS)", percentage: 92 },
            { name: "재고관리 실무", percentage: 88 },
            { name: "Excel 고급 활용", percentage: 85 },
            { name: "운송관리 경험", percentage: 78 },
            { name: "입출고 프로세스", percentage: 76 },
            { name: "물류 관련 자격증", percentage: 72 },
            { name: "협력업체 커뮤니케이션", percentage: 68 },
            { name: "데이터 분석 능력", percentage: 65 }
          ],
          workforceStatus: {
            jobName: "물류사무원",
            data: [
              { year: '2022', seekers: 3200, postings: 3200 },
              { year: '2023', seekers: 3850, postings: 3850 },
              { year: '2024', seekers: 4400, postings: 4400 },
              { year: '2025', seekers: 5100, postings: 5100 },
            ],
            growthRate: "+15.4%",
            supplyDemandRatio: "1.11:1",
            marketOutlook: "긍정적"
          },
          comprehensiveOpinion: {
            evaluation: [
              "내담자는 물류·무역 분야에 특화된 6개의 전문 자격증과 16개월간의 무역전문가 양성과정을 이수하여 이론적 기반이 매우 탄탄합니다. 특히 10만 달러 규모의 수출계약 성사 경험과 산업통상자원부 장관 인증 수여는 실전 역량을 입증하는 강력한 증거입니다.",
              "다만, 인턴 경험이 각 3개월로 단기간인 점과 희망직무인 물류사무원의 핵심 요구사항인 ERP/WMS 시스템 실무 경험이 부족한 점이 약점으로 작용할 수 있습니다. 현재 취업준비도는 동일 직무 지원자 대비 상위 25% 수준이며, 추가적인 실무경험 확보 시 상위 10% 진입이 충분히 가능합니다."
            ],
            coreStrengths: [
              { title: "1. 차별화된 자격 포트폴리오 강조", description: "국제무역사 1급, 물류관리사, 원산지관리사 등의 조합은 일반 물류사무원 지원자와 차별화되는 강력한 경쟁력입니다. 자기소개서에서 '물류-무역-유통의 통합적 이해'를 가진 인재임을 부각하세요." },
              { title: "2. 수출계약 성과의 스토리텔링", description: "10만 달러 규모의 수출계약 성사 경험을 구체적 수치와 프로세스를 통해 설명하세요. '단가절감액 데이터 분석 → 협상 전략 수립 → 계약 성사'의 흐름을 강조하면 문제해결 능력을 효과적으로 어필할 수 있습니다." },
              { title: "3. 지역 전문성 활용", description: "청주도시공사, 청주산업단지관리공단 등 충북 지역 공공기관 경험은 지역 물류기업 지원 시 큰 장점입니다. 지역 산업 구조와 물류 네트워크에 대한 이해도를 강조하세요." }
            ],
            weaknessPriority: [
              { priority: "1순위", title: "실무경험 확대 (6개월 이상)", description: "중소기업진흥공단, 한국산업인력공단의 장기 인턴십 프로그램에 지원하여 6개월 이상의 정규 실무경험을 확보하세요. 단기 인턴 3회보다 장기 인턴 1회가 훨씬 효과적입니다." },
              { priority: "2순위", title: "ERP/WMS 시스템 실무 교육", description: "SAP, Oracle ERP, 또는 국내 물류관리시스템(WMS) 교육을 이수하세요. 한국생산성본부, 대한상공회의소 등에서 운영하는 실무 중심 과정을 추천합니다." },
              { priority: "3순위", title: "Excel 고급 기능 숙련", description: "피벗테이블, VLOOKUP, INDEX-MATCH, 매크로 등 물류 데이터 분석에 필수적인 Excel 고급 기능을 마스터하세요. 유튜브 강의나 온라인 과정으로도 충분히 학습 가능합니다." }
            ],
            customStrategy: {
              targetCompanies: ["충북 지역 중견 물류기업 (우선)", "오송 생명과학단지 입주기업", "청주 첨단산업단지 제조기업", "세종/대전 확장 고려"],
              timing: ["상반기 (2-4월): 대기업 공채", "연중 수시: 중견·중소기업", "하반기 (9-11월): 공공기관/대기업"],
              channels: ["워크넷, 사람인, 잡코리아", "충북인재육성재단", "한국무역협회 채용관", "기업 홈페이지 직접 지원"],
              differentiation: ["무역+물류 융합 역량 강조", "실제 수출계약 성과 부각", "지역 네트워크 활용", "장기 근속 의지 표현"]
            },
            expertSuggestion: {
              paragraphs: [
                "내담자는 물류·무역 분야에서 이론과 자격 측면에서 이미 상위 15% 수준의 우수한 기반을 갖추고 있습니다. 6개의 전문 자격증과 16개월의 체계적 교육, 그리고 10만 달러 수출계약 성사라는 실적은 신입 지원자로서는 매우 차별화된 경쟁력입니다.",
                "다만, 현재 가장 시급한 과제는 '실무 경험의 양적 확대'입니다. 각 3개월씩의 인턴 경험을 6개월 이상의 장기 실무경험 1건으로 전환하고, ERP/WMS 시스템 활용 능력을 구체적으로 증빙할 수 있다면 취업준비도는 상위 10% 수준으로 상승할 것입니다."
              ],
              strategy: "중견기업을 1순위 타겟으로 설정하되(적합도 88%), 성장 가능성 있는 중소 우량기업을 병행 지원하는 '투트랙 전략'을 권장합니다. 충북 지역 중견 물류기업은 보유 스펙과 가장 잘 매칭되며, 수시채용 비중이 높아 합격 가능성이 높습니다.",
              outlook: "물류산업의 지속적 성장세(연평균 15% 증가)와 충북 지역 산업단지 확대 추세를 고려할 때, 제시된 로드맵을 체계적으로 실행한다면 2026년 상반기 내 희망직무 취업 성공 가능성은 매우 높습니다."
            }
          },
          employmentDuration: {
            large: 12,
            medium: 8,
            small: 5
          },
          employmentPaths: {
            large: {
              channels: ["상·하반기 정기 공채 (2회/년)", "계열사 통합 채용", "인턴십 전환 채용 (15-20%)"],
              strategy: ["공채 일정 6개월 전 준비", "인적성 시험 대비 필수", "대기업 인턴 프로그램 적극 지원", "영어 성적 TOEIC 800점 이상"]
            },
            medium: {
              channels: ["수시 채용 (연중 상시)", "정기 공채 (1회/년)", "추천 채용 (20-30%)", "지역 일자리박람회"],
              strategy: ["수시 채용 집중 공략 (월 15-20개)", "실무 자격증 강조", "인턴 경험 구체적 기술", "장기 근속 의지 강조"]
            },
            small: {
              channels: ["수시 채용 (결원 발생 시)", "지인 추천 / 헤드헌팅", "취업포털 상시 지원"],
              strategy: ["즉시 투입 가능한 실무 역량 어필", "다양한 업무 수행 의지 표현", "조직 적합성(인성) 강조"]
            }
          },
          companySpecs: {
            large: {
              specs: ["학점 3.8 이상", "TOEIC 850점 이상", "관련 자격증 2개 이상", "인턴 경험 1회 이상", "어학연수/교환학생 경험"]
            },
            medium: {
              specs: ["학점 3.5 이상", "TOEIC 750점 이상", "관련 자격증 1-2개", "직무 관련 교육 이수", "실무 중심 자기소개서"]
            },
            small: {
              specs: ["학점 무관 (3.0 이상 권장)", "어학 성적 무관 (우대)", "관련 자격증 보유자 우대", "인성 및 성실성 중시", "즉시 출근 가능자 우대"]
            }
          },
          clientStatusAnalysis: {
            currentStatus: "이론/자격 우수, 실무경험 부족",
            targetStatus: "실무형 물류/무역 전문가",
            gapAnalysis: ["장기 인턴십을 통한 실무 경험 확보", "ERP/WMS 시스템 활용 능력 증빙", "외국어 회화 능력 향상"]
          },
          recommendedJobs: {
            jobsCd: "02",
            jobs: [
              {
                title: "수출입 영업지원",
                matchRate: 85,
                reason: "해외 영업 문서를 다루고 바이어와 소통하는 역할로, 국제무역사 등 보유 자격을 100% 활용 가능",
                strategy: "수출계약 10만 달러 성사 경험을 서류 상단에 배치하고, 문서 작성과 커뮤니케이션 역량을 집중 어필"
              },
              {
                title: "자재 관리 담당",
                matchRate: 75,
                reason: "물류 자격증과 제조업 지식을 연계하기 좋아 지역 내 중소/중견 제조기업 티오가 많음",
                strategy: "재고 관리에 대한 기본적인 이해도를 강조하고, ERP 교육 이수 계획을 추가로 명시"
              }
            ],
            contingencyPlan: [
              "목표 기업 채용이 감소할 경우, 계약직 파견이나 중소규모 물류센터 업무를 통해 6개월 단기 실무 경력을 채울 것",
              "어학 점수 만료 시 1달 이내에 갱신할 수 있는 오픽(OPIc) 단기 집중 플랜 준비"
            ]
          }
        };
        setReportData(mockReport);
        setIsLoading(false);
        setIsSurveyModalOpen(true);
        
        if (window.innerWidth < 1024) {
          setTimeout(() => {
            reportRef.current?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
        return;
      }

      const result = await callGeminiAPI({
        model: model,
        contents: [{ role: "user", parts: parts }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              clientType: { type: Type.STRING },
              executiveSummary: { type: Type.STRING },
              experienceSummary: { type: Type.STRING, description: "Extract ONLY work experience (e.g., 'Intern 3 months', 'Career 2 years') from the user's info. STRICTLY EXCLUDE language scores, certificates, or general education. If no work experience, return 'Newcomer'." },
              hardSkills: {
                type: Type.OBJECT,
                properties: {
                  certificates: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  education: {
                    type: Type.OBJECT,
                    properties: { title: { type: Type.STRING }, period: { type: Type.STRING } },
                    required: ["title", "period"]
                  },
                  language: { type: Type.STRING }
                },
                required: ["certificates", "education", "language"]
              },
              practicalExperience: {
                type: Type.OBJECT,
                properties: {
                  experiences: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING }
                      },
                      required: ["title", "description"]
                    }
                  },
                  keyAchievements: {
                    type: Type.OBJECT,
                    properties: {
                      items: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            text: { type: Type.STRING },
                            isHighlighted: { type: Type.BOOLEAN }
                          },
                          required: ["text"]
                        }
                      },
                      award: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          organization: { type: Type.STRING }
                        },
                        required: ["title", "organization"]
                      }
                    },
                    required: ["items"]
                  }
                },
                required: ["experiences", "keyAchievements"]
              },
              specialNotes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["title", "description"]
                }
              },
              swotAnalysis: {
                type: Type.OBJECT,
                properties: {
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                  opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                  threats: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["strengths", "weaknesses", "opportunities", "threats"]
              },
              sellingPoints: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["title", "description"]
                }
              },
              expertActionPlan: {
                type: Type.OBJECT,
                properties: {
                  mindset: { type: Type.STRING },
                  action1: {
                    type: Type.OBJECT,
                    properties: { title: { type: Type.STRING }, description: { type: Type.STRING } },
                    required: ["title", "description"]
                  },
                  action2: {
                    type: Type.OBJECT,
                    properties: { title: { type: Type.STRING }, description: { type: Type.STRING } },
                    required: ["title", "description"]
                  },
                  action3: {
                    type: Type.OBJECT,
                    properties: { title: { type: Type.STRING }, description: { type: Type.STRING } },
                    required: ["title", "description"]
                  }
                },
                required: ["mindset", "action1", "action2", "action3"]
              },
              diagnosisResult: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  typeEnglishName: { type: Type.STRING },
                  typeDescription: { type: Type.STRING },
                  score: { type: Type.NUMBER },
                  scoreLevel: { type: Type.STRING }
                },
                required: ["type", "typeEnglishName", "typeDescription", "score", "scoreLevel"]
              },
              coreCompetencies: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, enum: ["실무경험", "자격보유", "전문교육", "어학역량", "직무적합성"] },
                    percentage: { type: Type.NUMBER }
                  },
                  required: ["name", "percentage"]
                }
              },
              coreStrategy: { type: Type.STRING },
              roadmap: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    step: { type: Type.STRING },
                    title: { type: Type.STRING },
                    period: { type: Type.STRING },
                    description: { type: Type.STRING },
                    tasks: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    }
                  },
                  required: ["step", "title", "period", "description", "tasks"]
                }
              },
              qna: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING }
                  },
                  required: ["question", "answer"]
                }
              },
              recommendedJobs: {
                type: Type.OBJECT,
                properties: {
                  jobsCd: { type: Type.STRING },
                  jobs: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        matchRate: { type: Type.NUMBER },
                        reason: { type: Type.STRING },
                        strategy: { type: Type.STRING }
                      },
                      required: ["title", "matchRate", "reason", "strategy"]
                    }
                  },
                  contingencyPlan: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["jobsCd", "jobs", "contingencyPlan"]
              },
              adminChecklist: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              encouragementMessage: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING }
                },
                required: ["title", "content"]
              },
              jobReadiness: {
                type: Type.OBJECT,
                properties: {
                  overallPercentile: { type: Type.NUMBER },
                  certificatesPercentile: { type: Type.NUMBER },
                  educationPercentile: { type: Type.NUMBER },
                  experiencePercentile: { type: Type.NUMBER }
                },
                required: ["overallPercentile", "certificatesPercentile", "educationPercentile", "experiencePercentile"]
              },
              requiredSkills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    percentage: { type: Type.NUMBER }
                  },
                  required: ["name", "percentage"]
                }
              },
              workforceStatus: {
                type: Type.OBJECT,
                properties: {
                  jobName: { type: Type.STRING },
                  data: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        year: { type: Type.STRING },
                        seekers: { type: Type.NUMBER },
                        postings: { type: Type.NUMBER }
                      },
                      required: ["year", "seekers", "postings"]
                    }
                  },
                  growthRate: { type: Type.STRING },
                  supplyDemandRatio: { type: Type.STRING },
                  marketOutlook: { type: Type.STRING }
                },
                required: ["jobName", "data", "growthRate", "supplyDemandRatio", "marketOutlook"]
              },
              comprehensiveOpinion: {
                type: Type.OBJECT,
                properties: {
                  evaluation: { type: Type.ARRAY, items: { type: Type.STRING } },
                  coreStrengths: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING }
                      },
                      required: ["title", "description"]
                    }
                  },
                  weaknessPriority: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        priority: { type: Type.STRING },
                        title: { type: Type.STRING },
                        description: { type: Type.STRING }
                      },
                      required: ["priority", "title", "description"]
                    }
                  },
                  customStrategy: {
                    type: Type.OBJECT,
                    properties: {
                      targetCompanies: { type: Type.ARRAY, items: { type: Type.STRING } },
                      timing: { type: Type.ARRAY, items: { type: Type.STRING } },
                      channels: { type: Type.ARRAY, items: { type: Type.STRING } },
                      differentiation: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["targetCompanies", "timing", "channels", "differentiation"]
                  },
                  expertSuggestion: {
                    type: Type.OBJECT,
                    properties: {
                      paragraphs: { type: Type.ARRAY, items: { type: Type.STRING } },
                      strategy: { type: Type.STRING },
                      outlook: { type: Type.STRING }
                    },
                    required: ["paragraphs", "strategy", "outlook"]
                  }
                },
                required: ["evaluation", "coreStrengths", "weaknessPriority", "customStrategy", "expertSuggestion"]
              },
              employmentDuration: {
                type: Type.OBJECT,
                properties: {
                  large: { type: Type.NUMBER },
                  medium: { type: Type.NUMBER },
                  small: { type: Type.NUMBER }
                },
                required: ["large", "medium", "small"]
              },
              employmentPaths: {
                type: Type.OBJECT,
                properties: {
                  large: {
                    type: Type.OBJECT,
                    properties: {
                      channels: { type: Type.ARRAY, items: { type: Type.STRING } },
                      strategy: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["channels", "strategy"]
                  },
                  medium: {
                    type: Type.OBJECT,
                    properties: {
                      channels: { type: Type.ARRAY, items: { type: Type.STRING } },
                      strategy: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["channels", "strategy"]
                  },
                  small: {
                    type: Type.OBJECT,
                    properties: {
                      channels: { type: Type.ARRAY, items: { type: Type.STRING } },
                      strategy: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["channels", "strategy"]
                  }
                },
                required: ["large", "medium", "small"]
              },
              companySpecs: {
                type: Type.OBJECT,
                properties: {
                  large: {
                    type: Type.OBJECT,
                    properties: { specs: { type: Type.ARRAY, items: { type: Type.STRING } } },
                    required: ["specs"]
                  },
                  medium: {
                    type: Type.OBJECT,
                    properties: { specs: { type: Type.ARRAY, items: { type: Type.STRING } } },
                    required: ["specs"]
                  },
                  small: {
                    type: Type.OBJECT,
                    properties: { specs: { type: Type.ARRAY, items: { type: Type.STRING } } },
                    required: ["specs"]
                  }
                },
                required: ["large", "medium", "small"]
              },
              clientStatusAnalysis: {
                type: Type.OBJECT,
                properties: {
                  currentStatus: { type: Type.STRING },
                  targetStatus: { type: Type.STRING },
                  gapAnalysis: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["currentStatus", "targetStatus", "gapAnalysis"]
              }
            },
            required: ["clientType", "executiveSummary", "experienceSummary", "hardSkills", "practicalExperience", "specialNotes", "swotAnalysis", "sellingPoints", "expertActionPlan", "diagnosisResult", "coreCompetencies", "coreStrategy", "roadmap", "qna", "recommendedJobs", "adminChecklist", "encouragementMessage", "jobReadiness", "requiredSkills", "workforceStatus", "comprehensiveOpinion", "employmentDuration", "employmentPaths", "companySpecs", "clientStatusAnalysis"]
          }
        }
      });

      const text = result.text;
      if (text) {
        try {
          const parsedData = JSON.parse(text) as ReportData;
          setReportData(parsedData);
          setIsSurveyModalOpen(true);
        } catch (e) {
          console.error("Failed to parse JSON:", e);
        }
      }
      
      // Scroll to report on mobile
      if (window.innerWidth < 1024) {
        setTimeout(() => {
          reportRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } catch (error: any) {
      if (error?.message !== "API_KEY_REQUIRED") {
        console.error("Generation error:", error);
      }
      let errorMessage = error?.message || '알 수 없는 오류';
      
      if (errorMessage === "API_KEY_REQUIRED") {
        setApiKeyErrorType('missing');
        setNeedsApiKey(true);
        return;
      }
      
      if (errorMessage === "API_KEY_FORBIDDEN" || errorMessage.includes("Forbidden") || errorMessage.includes("403")) {
        errorMessage = "API 호출 권한이 없습니다. API 키가 유효한지, 그리고 해당 모델에 대한 권한이 있는지 확인해주세요.";
      } else if (errorMessage.includes("503") || errorMessage.includes("429") || errorMessage.includes("UNAVAILABLE") || errorMessage.includes("high demand") || errorMessage.includes("Too Many Requests")) {
        errorMessage = "현재 AI 모델 사용량이 많아 응답이 지연되고 있습니다. 잠시 후 다시 시도해주세요.";
      } else {
        try {
          if (typeof errorMessage === 'string' && errorMessage.startsWith('{')) {
            const parsedError = JSON.parse(errorMessage);
            if (parsedError.error === 'Forbidden') {
              errorMessage = "API 호출 권한이 없습니다. API 키가 유효한지, 그리고 해당 모델에 대한 권한이 있는지 확인해주세요.";
            } else if (parsedError.error?.message) {
              errorMessage = parsedError.error.message;
            } else if (parsedError.error) {
              errorMessage = parsedError.error;
            }
          }
        } catch (e) {
          // Ignore
        }
      }

      alert(`오류가 발생했습니다: ${errorMessage}\n다시 시도해주세요.`);
    } finally {
      setIsLoading(false);
    }
  };

  const generateSelfIntro = async () => {
    if (!reportData) return;

    setIsSelfIntroLoading(true);
    setSelfIntro(null);

    try {
      const model = "gemini-2.5-flash";
      const prompt = `커리어 컨설턴트 AI. 데이터 기반 자기소개서 작성. 간결하게.

[데이터]
- 전공: ${data.major}
- 진단: ${reportData.diagnosisResult.type}
- 역량: ${reportData.coreCompetencies.map(c => `${c.name}(${c.percentage}%)`).join(', ')}
- 전략: ${reportData.coreStrategy}
- 직무: ${data.desiredJob1 || '미정'}
- 추가정보: ${data.additionalInfo}

[가이드]
1. 지원동기, 직무역량, 성장과정, 성격장단점 구성.
2. 핵심 전략/역량을 자연스럽게 녹여 실무 중심으로 구체적 서술.
3. 마크다운 금지. 소제목은 [지원동기] 처럼 괄호 사용.
4. 인사말, 맺음말 없이 순수 자기소개서 본문만 출력.`.trim();

      if (isDemoMode) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        const mockIntro = `[지원동기 및 포부]
${data.desiredJob1 || '해당 직무'} 분야에서 저의 분석적 사고와 문제 해결 능력을 발휘하여 기업의 성장에 기여하고자 지원했습니다. ${data.major ? `대학 시절 ${data.major} 전공을 통해 탄탄한 이론적 배경을 쌓았으며, 이를` : '그동안 쌓아온 지식과 경험을'} 바탕으로 실무에서 발생할 수 있는 다양한 과제를 주도적으로 해결할 자신이 있습니다. 입사 후에는 빠르게 업무를 파악하고, 팀원들과 적극적으로 소통하며 조직의 핵심 인재로 성장하겠습니다.

[직무 역량]
저의 가장 큰 강점은 데이터 분석 능력과 꼼꼼한 업무 처리입니다. 학창 시절 다양한 프로젝트를 수행하며 데이터를 수집하고 분석하여 유의미한 인사이트를 도출하는 경험을 쌓았습니다. 또한, 새로운 지식이나 기술을 습득하는 데 두려움이 없으며, 변화하는 환경에 빠르게 적응할 수 있는 학습 민첩성을 갖추고 있습니다. 이러한 역량은 귀사의 비즈니스 목표를 달성하는 데 실질적인 도움이 될 것입니다.

[성장 과정]
어린 시절부터 호기심이 많고 새로운 것을 배우는 것을 좋아했습니다. 이러한 성향은 학창 시절 다양한 분야에 대한 관심으로 이어졌고, ${data.major ? `특히 ${data.major} 분야에 깊은 매력을 느껴 전공으로 선택하게 되었습니다.` : '현재의 진로를 선택하는 밑거름이 되었습니다.'} 학창 시절 동안 학업뿐만 아니라 다양한 활동에 참여하며 폭넓은 시야를 기르고, 타인과 소통하며 협력하는 방법을 배웠습니다.

[성격의 장단점 및 협업 경험]
저의 장점은 책임감이 강하고 맡은 일은 끝까지 완수해내는 끈기입니다. 팀 프로젝트를 진행할 때 항상 솔선수범하여 어려운 역할을 맡았고, 팀원들과의 원활한 소통을 통해 성공적인 결과를 이끌어낸 경험이 많습니다. 반면, 가끔 너무 완벽을 기하려다 보니 시간이 지체되는 경우가 있는데, 이를 보완하기 위해 업무의 우선순위를 정하고 시간 관리를 철저히 하는 습관을 기르고 있습니다.`;
        setSelfIntro(mockIntro);
        setEditableSelfIntro(mockIntro);
        setIsSelfIntroLoading(false);
        return;
      }

      const result = await callGeminiAPI({
        model: model,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      const responseText = result.text;
      if (responseText) {
        setSelfIntro(responseText);
        setEditableSelfIntro(responseText);
      }
    } catch (error: any) {
      if (error?.message !== "API_KEY_REQUIRED") {
        console.error("Self-intro generation error:", error);
      }
      let errorMessage = error?.message || '알 수 없는 오류';
      
      if (errorMessage === "API_KEY_REQUIRED") {
        setApiKeyErrorType('missing');
        setNeedsApiKey(true);
        return;
      }
      
      if (errorMessage === "API_KEY_FORBIDDEN" || errorMessage.includes("Forbidden") || errorMessage.includes("403")) {
        errorMessage = "API 호출 권한이 없습니다. API 키가 유효한지, 그리고 해당 모델에 대한 권한이 있는지 확인해주세요.";
      } else if (errorMessage.includes("503") || errorMessage.includes("429") || errorMessage.includes("UNAVAILABLE") || errorMessage.includes("high demand") || errorMessage.includes("Too Many Requests")) {
        errorMessage = "현재 AI 모델 사용량이 많아 응답이 지연되고 있습니다. 잠시 후 다시 시도해주세요.";
      } else {
        try {
          if (typeof errorMessage === 'string' && errorMessage.startsWith('{')) {
            const parsedError = JSON.parse(errorMessage);
            if (parsedError.error === 'Forbidden') {
              errorMessage = "API 호출 권한이 없습니다. API 키가 유효한지, 그리고 해당 모델에 대한 권한이 있는지 확인해주세요.";
            } else if (parsedError.error?.message) {
              errorMessage = parsedError.error.message;
            } else if (parsedError.error) {
              errorMessage = parsedError.error;
            }
          }
        } catch (e) {
          // Ignore
        }
      }

      alert(`자기소개서 생성 중 오류가 발생했습니다: ${errorMessage}`);
    } finally {
      setIsSelfIntroLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (reportData) {
      navigator.clipboard.writeText(JSON.stringify(reportData, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const downloadPDF = async () => {
    if (!pdfContentRef.current) return;
    
    try {
      const element = pdfContentRef.current;
      
      // We need to wait for fonts to load and animations to finish
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const dataUrl = await toPng(element, { 
        quality: 0.98,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left'
        },
        filter: (node) => {
          if (node instanceof Element && node.classList && node.classList.contains('print:hidden')) {
            return false;
          }
          return true;
        }
      });
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      let heightLeft = pdfHeight;
      let position = 0;

      pdf.addImage(dataUrl, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`${data.name || '내담자'}_취업진단리포트.pdf`);
    } catch (error) {
      console.error('PDF generation failed:', error);
      alert('PDF 생성 중 오류가 발생했습니다.');
    }
  };


  return (
    <div className="min-h-screen bg-[#FDFDFD] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-100 selection:text-indigo-900 transition-colors duration-300">
      {/* Subtle Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden print:hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-indigo-50 dark:bg-indigo-900/20 rounded-full blur-[120px] opacity-50" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-blue-50 dark:bg-blue-900/20 rounded-full blur-[120px] opacity-50" />
      </div>

      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 print:hidden transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg width="46" height="46" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="text-slate-900 dark:text-white">
              {/* Hexagon */}
              <polygon points="50,5 90,28 90,72 50,95 10,72 10,28" />
              {/* Inner lines forming the open box */}
              <line x1="50" y1="5" x2="50" y2="95" />
              <line x1="10" y1="28" x2="50" y2="50" />
              <line x1="90" y1="28" x2="50" y2="50" />

              {/* Network Graph (Left) */}
              <g fill="currentColor" strokeWidth="2">
                <line x1="25" y1="35" x2="15" y2="55" />
                <line x1="25" y1="35" x2="42" y2="50" />
                <line x1="15" y1="55" x2="42" y2="50" />
                <line x1="15" y1="55" x2="20" y2="75" />
                <line x1="42" y1="50" x2="38" y2="75" />
                <line x1="15" y1="55" x2="38" y2="75" />
                <line x1="20" y1="75" x2="38" y2="75" />
                
                <circle cx="25" cy="35" r="3.5" />
                <circle cx="42" cy="50" r="3.5" />
                <circle cx="15" cy="55" r="3.5" />
                <circle cx="20" cy="75" r="3.5" />
                <circle cx="38" cy="75" r="3.5" />
              </g>

              {/* Chart with 'J' hook (Right) */}
              <g strokeWidth="4">
                <path d="M 48 68 C 48 78, 55 78, 55 68 L 65 48 L 75 58 L 88 35" />
                <polyline points="76,35 88,35 88,47" />
              </g>
            </svg>
            <div className="text-[26px] font-black tracking-tight mt-1">
              <span className="text-slate-900 dark:text-white">AI </span>
              <span className="text-[#1a4393] dark:text-blue-500">JOB MENTOR</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-2xl border border-slate-200 dark:border-slate-700 transition-all active:scale-95"
              title={theme === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'}
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <button
              onClick={() => supabase.auth.signOut()}
              className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-red-200 dark:hover:border-red-800 transition-all active:scale-95"
              title="로그아웃"
            >
              <LogOut className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-4">
              <button
                onClick={() => setIsAboutOpen(true)}
                className="relative flex items-center gap-2 px-5 py-2 text-[14px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800/50 rounded-full transition-all hover:scale-105 group shadow-sm shadow-indigo-100 dark:shadow-none"
              >
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
                <Sparkles className="w-4 h-4 group-hover:animate-pulse" />
                서비스 소개 및 지향점
              </button>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
              <span className="text-[13px] font-medium text-slate-400">v1.5 Premium</span>
            </div>
          </div>
        </div>
      </header>

      {/* Notice Banner */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800/30 print:hidden">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex flex-col lg:flex-row gap-2 lg:gap-4 items-start lg:items-center text-[15px] text-amber-800 dark:text-amber-200/80">
            <div className="flex items-center gap-2 font-bold shrink-0">
              <span>💡</span>
              <span>이용 안내 및 면책 조항</span>
            </div>
            <div className="flex flex-col md:flex-row md:flex-wrap gap-x-4 gap-y-1 text-[13px] sm:text-[15px] opacity-90">
              <p><span className="font-semibold">Beta Service:</span> 본 서비스는 연구 목적으로 운영되는 'AI Job Mentor' 베타 버전입니다.</p>
              <p><span className="font-semibold">Privacy First:</span> 입력하신 데이터는 분석 즉시 휘발되며, 별도로 저장하거나 수집하지 않습니다.</p>
              <p><span className="font-semibold">Advice Only:</span> AI의 답변은 참고용이며, 최종적인 진로 결정은 사용자 본인의 판단이 필요합니다.</p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-10 relative print:p-0 print:max-w-none">
        <div className="flex flex-col gap-10 print:gap-0">
          
          {/* Top: Input Form */}
          <div className="w-full space-y-8 print:hidden">
            <section ref={profileRef} className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-300">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex justify-between items-center print:hidden">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-3 text-slate-800 dark:text-white">
                    <User className="w-6 h-6 text-indigo-600 dark:text-indigo-400 font-bold" />
                    내담자 프로필 분석
                  </h2>
                  <p className="text-[15px] text-slate-500 mt-1">AI Job Mentor 1페이지 리포트 생성을 위한 데이터를 입력하세요.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={downloadProfilePDF}
                    className="flex items-center gap-2 px-4 py-2 text-[15px] font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-all"
                  >
                    <Download className="w-4 h-4" />
                    PDF 저장하기
                  </button>
                  <button
                    onClick={handleAutoFill}
                    className="flex items-center gap-2 px-4 py-2 text-[15px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-xl transition-all"
                  >
                    <Sparkles className="w-4 h-4" />
                    자동입력 (샘플)
                  </button>
                </div>
              </div>
              
              <div className="p-8 space-y-8">
                {/* Basic Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[15px] font-bold text-slate-700 dark:text-slate-300 ml-1">내담자 이름/가명</label>
                    <input 
                      type="text" name="name" value={data.name} onChange={handleInputChange}
                      placeholder="홍길동"
                      className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-base font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-normal"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[15px] font-bold text-slate-700 dark:text-slate-300 ml-1">나이</label>
                    <input 
                      type="text" name="age" value={data.age} onChange={handleInputChange}
                      placeholder="28세"
                      className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-base font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-normal"
                    />
                  </div>
                </div>

                {/* Education */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[15px] font-bold text-slate-700 dark:text-slate-300">
                    <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400 font-bold" /> 학력 및 전공
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="relative">
                      <select
                        name="education"
                        value={data.education}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-base font-semibold text-slate-900 dark:text-white appearance-none"
                      >
                        <option value="" disabled className="dark:bg-slate-900">최종학력 선택</option>
                        {EDUCATION_LEVELS.map(level => (
                          <option key={level.code} value={level.name} className="dark:bg-slate-900">{level.name}</option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                    <input 
                      type="text" name="schoolName" value={data.schoolName} onChange={handleInputChange}
                      placeholder="학교명 (예: 서울대학교)"
                      className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-base font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-normal"
                    />
                    {['대졸(2~3년)', '대졸(4년)', '석사', '박사'].includes(data.education) && (
                      <MajorSelector 
                        value={data.majorCode} 
                        onChange={(code, name) => setData(prev => ({ ...prev, majorCode: code, major: name }))}
                      />
                    )}
                  </div>
                </div>

                {/* Desired Locations */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[15px] font-bold text-slate-700 dark:text-slate-300">
                    <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400 font-bold" /> 희망 근무 지역
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1">
                      <label className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 ml-1">1순위</label>
                      <RegionSelector 
                        value={data.desiredLocation1} 
                        onChange={(val) => setData(prev => ({ ...prev, desiredLocation1: val }))}
                        placeholderPrefix="1순위"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 ml-1">2순위</label>
                      <RegionSelector 
                        value={data.desiredLocation2} 
                        onChange={(val) => setData(prev => ({ ...prev, desiredLocation2: val }))}
                        placeholderPrefix="2순위"
                      />
                    </div>
                  </div>
                </div>

                {/* Desired Job */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[15px] font-bold text-slate-700 dark:text-slate-300">
                    <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400 font-bold" /> 희망 직무 (최대 2순위)
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1">
                      <label className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 ml-1">1순위 (필수)</label>
                      <JobSelector
                        value={data.desiredJobCode1}
                        onChange={(code, name) => setData(prev => ({ ...prev, desiredJobCode1: code, desiredJob1: name }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 ml-1">2순위 (선택)</label>
                      <JobSelector
                        value={data.desiredJobCode2}
                        onChange={(code, name) => setData(prev => ({ ...prev, desiredJobCode2: code, desiredJob2: name }))}
                      />
                    </div>
                  </div>
                </div>

                {/* Desired Salary */}
                <div className="space-y-2">
                  <label className="text-[15px] font-bold text-slate-700 dark:text-slate-300 ml-1 flex items-center gap-2">
                    <Coins className="w-4 h-4 text-indigo-600 dark:text-indigo-400 font-bold" /> 희망 연봉
                  </label>
                  <input 
                    type="text" name="desiredSalary" value={data.desiredSalary} onChange={handleInputChange}
                    placeholder="예: 3000만원, 면접 후 결정 등"
                    className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-base font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-normal"
                  />
                </div>

                {/* Additional Info */}
                <div className="space-y-2">
                  <label className="text-[15px] font-bold text-slate-700 dark:text-slate-300 ml-1 flex items-center gap-2">
                    <Briefcase className="w-4 h-4" /> 인턴, 경력, 어학, 자격, 특이사항 입력
                  </label>
                  <textarea 
                    name="additionalInfo" value={data.additionalInfo} onChange={handleInputChange}
                    placeholder="예: 인턴 3개월, 토익 800점, 관련 자격증 보유, 실무 경험 부족 등..."
                    rows={8}
                    className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-base font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-normal resize-none"
                  />
                </div>

                {/* Report Metadata */}
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-6">
                  <div className="flex items-center gap-2 text-[15px] font-bold text-slate-700 dark:text-slate-300">
                    <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 font-bold" /> 리포트 발행 정보
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[15px] font-bold text-slate-700 dark:text-slate-300 ml-1">발행일</label>
                      <input 
                        type="text" name="issueDate" value={data.issueDate} onChange={handleInputChange}
                        placeholder="2024년 3월 23일"
                        className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-base font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-normal"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[15px] font-bold text-slate-700 dark:text-slate-300 ml-1">상담사 성함</label>
                      <input 
                        type="text" name="counselorName" value={data.counselorName} onChange={handleInputChange}
                        placeholder="홍길동 상담사"
                        className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-base font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-normal"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 mt-8 mb-4">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={isDemoMode}
                      onChange={(e) => setIsDemoMode(e.target.checked)}
                      className="w-5 h-5 rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                    />
                    <span className="text-[15px] font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors">
                      데모 모드로 실행 (API 키 없이 가상 데이터로 빠른 결과 확인)
                    </span>
                  </label>
                </div>

                <button 
                  onClick={generateReport}
                  disabled={isLoading}
                  className="w-full py-5 bg-slate-900 dark:bg-slate-800 hover:bg-black dark:hover:bg-slate-700 disabled:bg-slate-400 dark:disabled:bg-slate-600 text-white font-bold rounded-[2rem] shadow-2xl shadow-slate-300 dark:shadow-none transition-all flex items-center justify-center gap-3 group active:scale-[0.98]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>분석 엔진 가동 중...</span>
                    </>
                  ) : (
                    <>
                      <span>맞춤형 리포트 생성</span>
                      <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>

          {/* Bottom: Report Output */}
          <div className="w-full" ref={reportRef}>
            <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl shadow-slate-200/60 dark:shadow-none border border-slate-200 dark:border-slate-800 h-full flex flex-col min-h-[700px] overflow-hidden print:shadow-none print:border-none print:rounded-none print:min-h-0 print:overflow-visible">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/30 flex items-center justify-between print:hidden">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400 font-bold" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">진로 설계 리포트</h2>
                    <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">AI Job Mentor Analysis</p>
                  </div>
                </div>
                {reportData && (
                  <div className="flex flex-col items-end gap-3">
                    <div className="flex items-center gap-2">
                      {!isEditingReport ? (
                        <button 
                          onClick={() => setIsEditingReport(true)}
                          className="flex items-center gap-2 px-4 py-2 bg-[#F3F4F6] dark:bg-[#262626] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[13px] font-bold transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                          리포트 수정
                        </button>
                      ) : (
                        <>
                          <button 
                            onClick={() => {
                              if (tempReportData) {
                                setReportData(tempReportData);
                              }
                              setIsEditingReport(false);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[13px] font-bold transition-colors"
                          >
                            <Save className="w-4 h-4" />
                            저장
                          </button>
                          <button 
                            onClick={() => {
                              setTempReportData(reportData);
                              setIsEditingReport(false);
                            }}
                            className="flex items-center gap-2 px-4 py-2 bg-[#F3F4F6] dark:bg-[#262626] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[13px] font-bold transition-colors"
                          >
                            <X className="w-4 h-4" />
                            취소
                          </button>
                        </>
                      )}
                      <button 
                        onClick={copyToClipboard}
                        className="flex items-center gap-2 px-4 py-2 text-[13px] font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all border border-slate-200 dark:border-slate-700"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied ? '복사 완료' : '복사'}
                      </button>
                      <button 
                        onClick={downloadPDF}
                        className="flex items-center gap-2 px-4 py-2 text-[13px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-xl transition-all shadow-lg shadow-indigo-100 dark:shadow-none"
                      >
                        <Download className="w-4 h-4" />
                        PDF 다운로드
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(window.location.href);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        }}
                        className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-all font-bold"
                        title="링크 복사"
                      >
                        <Link className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          const url = encodeURIComponent(window.location.href);
                          const text = encodeURIComponent('AI Job Mentor 진로 설계 리포트');
                          window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank');
                        }}
                        className="p-2 text-slate-500 hover:text-sky-500 dark:text-slate-400 dark:hover:text-sky-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-all"
                        title="트위터 공유"
                      >
                        <Twitter className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-1 p-8 sm:p-12 overflow-y-auto bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] print:p-0 print:bg-none print:overflow-visible">
                <AnimatePresence mode="wait">
                  {isLoading ? (
                    <motion.div 
                      key="loading"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.05 }}
                      className="h-full flex flex-col items-center justify-center text-center space-y-8"
                    >
                      <div className="relative">
                        <div className="absolute inset-0 bg-indigo-100 dark:bg-indigo-900/50 blur-3xl rounded-full opacity-60 animate-pulse"></div>
                        <div className="relative w-28 h-28 border-[6px] border-indigo-50 dark:border-indigo-900/30 border-t-indigo-600 dark:border-t-indigo-400 rounded-full animate-spin shadow-lg"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-14 h-14 bg-white dark:bg-slate-800 rounded-full shadow-sm flex items-center justify-center">
                            <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400 animate-pulse font-bold" />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <p className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">AI Job Mentor 분석 엔진 가동 중</p>
                        <p className="text-[15px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">KEIS 직업 체계와 내담자 프로필을 정밀하게 매칭하여 최적의 진로 경로를 설계하고 있습니다.</p>
                      </div>
                    </motion.div>
                      ) : reportData ? (
                    <motion.div 
                      key="report"
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ type: "spring", damping: 25, stiffness: 120 }}
                      className="h-full"
                    >
                      <div ref={pdfContentRef} className="w-full relative print-area">
                        <div className="w-full">
                          <DashboardReport 
                            data={reportData} 
                            clientData={data} 
                            jobDetailsList={jobDetailsList} 
                            isJobsLoading={isJobsLoading}
                            onUpdate={(updatedData) => {
                              setReportData(updatedData);
                              setIsEditingReport(false);
                            }}
                            isEditing={isEditingReport}
                            setIsEditing={setIsEditingReport}
                            onChange={setTempReportData}
                          />
                        </div>

                        {/* Self-Introduction Generator Section */}
                        <div className="mt-6 bg-white dark:bg-slate-900 p-8 sm:p-14 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/60 dark:border-slate-800 ring-1 ring-slate-900/5 dark:ring-white/5 print:hidden">
                          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center">
                                <FileText className="w-5 h-5 text-orange-600 dark:text-orange-400 font-bold" />
                              </div>
                              <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">맞춤형 자기소개서 생성</h2>
                                <p className="text-[13px] text-slate-500 dark:text-slate-400 font-medium">리포트 데이터를 기반으로 최신 트렌드를 반영한 자소서를 작성합니다.</p>
                              </div>
                            </div>
                            <button 
                              onClick={generateSelfIntro}
                              disabled={isSelfIntroLoading}
                              className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-xl text-[15px] font-bold transition-all shadow-lg shadow-orange-100 dark:shadow-none active:scale-95"
                            >
                              {isSelfIntroLoading ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  생성 중...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-4 h-4" />
                                  자기소개서 생성하기
                                </>
                              )}
                            </button>
                          </div>

                          <AnimatePresence mode="wait">
                            {isSelfIntroLoading ? (
                              <SelfIntroLoader key="loader" />
                            ) : selfIntro && (
                              <motion.div 
                                key="content"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden"
                              >
                                {/* Result Header */}
                                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
                                    <span className="text-[15px] font-bold text-slate-700 dark:text-slate-300">생성된 자기소개서 초안</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {isEditingSelfIntro ? (
                                      <>
                                        <button 
                                          onClick={() => {
                                            setSelfIntro(editableSelfIntro);
                                            setIsEditingSelfIntro(false);
                                          }}
                                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[13px] font-bold transition-all shadow-sm"
                                          title="저장"
                                        >
                                          <Save className="w-3.5 h-3.5" />
                                          저장
                                        </button>
                                        <button 
                                          onClick={() => {
                                            setEditableSelfIntro(selfIntro);
                                            setIsEditingSelfIntro(false);
                                          }}
                                          className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-500 dark:text-slate-400 rounded-lg text-[13px] font-bold transition-all"
                                          title="취소"
                                        >
                                          <X className="w-3.5 h-3.5" />
                                          취소
                                        </button>
                                      </>
                                    ) : (
                                      <>
                                        <button 
                                          onClick={handleCopySelfIntro}
                                          className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-lg text-[13px] font-bold transition-all"
                                          title="클립보드 복사"
                                        >
                                          {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500 font-bold" /> : <Copy className="w-3.5 h-3.5" />}
                                          {isCopied ? '복사됨' : '복사'}
                                        </button>
                                        <button 
                                          onClick={handleDownloadSelfIntro}
                                          className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 rounded-lg text-[13px] font-bold transition-all"
                                          title="PDF 파일로 다운로드"
                                        >
                                          <Download className="w-3.5 h-3.5" />
                                          PDF 다운로드
                                        </button>
                                        <button 
                                          onClick={() => {
                                            setEditableSelfIntro(selfIntro);
                                            setIsEditingSelfIntro(true);
                                          }}
                                          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-lg text-[13px] font-bold transition-all"
                                          title="내용 수정"
                                        >
                                          <Edit3 className="w-3.5 h-3.5" />
                                          수정
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </div>
                                
                                <div ref={selfIntroRef} className="p-8 bg-white dark:bg-slate-900">
                                  {isEditingSelfIntro ? (
                                    <textarea 
                                      className="w-full min-h-[500px] p-6 bg-slate-50 dark:bg-slate-950 border-2 border-indigo-100 dark:border-indigo-900/50 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 font-medium whitespace-pre-wrap"
                                      value={editableSelfIntro}
                                      onChange={(e) => setEditableSelfIntro(e.target.value)}
                                      placeholder="자기소개서 내용을 수정하세요..."
                                    />
                                  ) : (
                                    <div className="prose prose-slate dark:prose-invert max-w-none prose-sm sm:prose-base prose-p:leading-relaxed prose-headings:text-slate-900 dark:prose-headings:text-white">
                                      <div className="text-slate-700 dark:text-slate-300 font-medium whitespace-pre-wrap leading-relaxed">
                                        <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>{selfIntro}</ReactMarkdown>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Footer Tip */}
                                {!isEditingSelfIntro && (
                                  <div className="px-8 py-4 bg-indigo-50/50 dark:bg-indigo-900/10 border-t border-indigo-100/50 dark:border-indigo-900/30">
                                    <div className="flex items-start gap-3">
                                      <Lightbulb className="w-4 h-4 text-indigo-500 mt-0.5 font-bold" />
                                      <p className="text-[12px] text-indigo-600 dark:text-indigo-400 font-medium leading-relaxed font-bold">
                                        AI가 생성한 초안입니다. 내담자의 실제 경험과 구체적인 사례를 추가하여 보완하면 더욱 완성도 높은 자기소개서가 됩니다.
                                      </p>
                                    </div>
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {/* Job Recommendation Section */}
                        <div className="mt-6 bg-white dark:bg-slate-900 p-8 sm:p-14 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/60 dark:border-slate-800 ring-1 ring-slate-900/5 dark:ring-white/5 print:hidden">
                          {isJobsLoading ? (
                          <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 py-8">
                            <Loader2 className="w-8 h-8 animate-spin text-indigo-500 dark:text-indigo-400 mb-4 font-bold" />
                            <p className="text-[15px] font-medium">맞춤 채용 정보를 불러오는 중입니다...</p>
                          </div>
                        ) : jobs.length > 0 ? (
                          <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex flex-col gap-2 mb-6">
                              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                                <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 shadow-sm border border-indigo-100/50 dark:border-indigo-900/50 font-bold">
                                  <Briefcase className="w-5 h-5" />
                                </span>
                                추천 채용 정보
                              </h2>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-[13px] font-bold rounded-md border border-indigo-100 dark:border-indigo-800/50">
                                  검색 조건
                                </span>
                                <span className="text-[15px] font-medium text-slate-600 dark:text-slate-400">
                                  희망지역 ({data.desiredLocation1 || '전국'}{data.desiredLocation2 ? `, ${data.desiredLocation2}` : ''}) 
                                  <span className="text-indigo-500 mx-1.5 font-bold">·</span> 
                                  희망직무 ({data.desiredJob1 || '미정'})
                                  {data.desiredSalary && (
                                    <>
                                      <span className="text-indigo-500 mx-1.5 font-bold">·</span> 
                                      희망연봉 ({data.desiredSalary})
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col gap-8">
                                {['1순위', '2순위', '전공관련'].map(priority => {
                                  const groupJobs = jobs.filter(j => j.sourceJob === priority);
                                  if (groupJobs.length === 0) return null;
                                  
                                  const jobTitle = priority === '1순위' ? data.desiredJob1 : 
                                                   priority === '2순위' ? data.desiredJob2 : 
                                                   data.major;

                                  return (
                                    <div key={priority} className="flex flex-col gap-4">
                                      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                                        <span className="px-2.5 py-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-[13px] font-black rounded uppercase border border-indigo-200 dark:border-indigo-800">
                                          {priority}
                                        </span>
                                        {jobTitle} 추천 채용정보
                                      </h3>
                                      <div className="grid grid-cols-1 gap-4">
                                        {groupJobs.map((job) => {
                                          let matchScore = 0;
                                          const loc1 = data.desiredLocation1?.split(' ')[0] || '';
                                          const loc2 = data.desiredLocation2?.split(' ')[0] || '';
                                          if (loc1 && job.region.includes(loc1)) matchScore += 40;
                                          else if (loc2 && job.region.includes(loc2)) matchScore += 20;
                                          else matchScore += 10;

                                          if (priority === '1순위') matchScore += 40;
                                          else if (priority === '2순위') matchScore += 30;
                                          else if (priority === '전공관련') matchScore += 20;

                                          if (data.desiredSalary) {
                                            if (job.sal && !job.sal.includes('면접후결정')) matchScore += 20;
                                            else matchScore += 10;
                                          } else {
                                            matchScore += 20;
                                          }
                                          
                                          matchScore = Math.min(matchScore, 99);
                                          if (matchScore < 60) matchScore += 20;
                                          
                                          return { ...job, matchScore };
                                        }).sort((a, b) => b.matchScore - a.matchScore).map((job, idx) => (
                                          <a 
                                            key={idx} 
                                            href={job.wantedInfoUrl} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="block p-5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 hover:shadow-md dark:hover:shadow-none hover:border-indigo-200 dark:hover:border-indigo-500/50 transition-all group relative overflow-hidden"
                                          >
                                            <div className={`absolute top-0 right-0 text-white px-3 py-1.5 rounded-bl-xl font-bold text-[13px] flex items-center gap-1 shadow-sm ${job.matchScore >= 80 ? 'bg-indigo-500' : job.matchScore >= 60 ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                                              <Target className="w-3.5 h-3.5" /> 매칭률 {job.matchScore}%
                                            </div>
                                            <div className="flex items-center justify-between mb-1 pr-24">
                                              <div className="text-[15px] font-bold text-indigo-600 dark:text-indigo-400">{job.company}</div>
                                            </div>
                                            <div className="text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors pr-24">{job.title}</div>
                                            <div className="flex flex-wrap gap-3 text-[15px] text-slate-600 dark:text-slate-400">
                                              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.region}</span>
                                              <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4" /> {job.minEdubg}</span>
                                              <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {job.career}</span>
                                              <span className="flex items-center gap-1"><span className="font-semibold">{job.salTpNm}:</span> {job.sal}</span>
                                            </div>
                                            <div className="mt-3 text-[13px] text-slate-400 dark:text-slate-500">마감일: {job.closeDt}</div>
                                          </a>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })}
                            </div>
                          </div>
                        ) : isJobsError ? (
                          <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 py-8">
                            <Briefcase className="w-8 h-8 text-red-300 dark:text-red-900/50 mb-4" />
                            <p className="text-[15px] font-medium text-red-500 dark:text-red-400">워크넷 채용 정보를 불러오는 중 오류가 발생했습니다.</p>
                            <p className="text-[13px] text-slate-400 dark:text-slate-500 mt-1">잠시 후 다시 시도하거나, 검색 조건을 변경해 보세요.</p>
                          </div>
                        ) : (
                          <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 py-8">
                            <Briefcase className="w-8 h-8 text-slate-300 dark:text-slate-700 mb-4" />
                            <p className="text-[15px] font-medium">조건에 맞는 워크넷 채용 정보가 없습니다.</p>
                            <p className="text-[13px] text-slate-400 dark:text-slate-500 mt-1">
                              검색 조건: 희망지역 ({data.desiredLocation1 || '전국'}{data.desiredLocation2 ? `, ${data.desiredLocation2}` : ''}) · 희망직무 ({data.desiredJob1 || '미정'}) {data.desiredSalary ? `· 희망연봉 (${data.desiredSalary})` : ''}
                            </p>
                          </div>
                        )}
                        </div>
                        
                        {/* PDF Footer Info */}
                        <div className="mt-6 pt-8 border-t border-slate-100 dark:border-slate-800 flex justify-between items-end text-[11px] text-slate-400 dark:text-slate-500">
                          <div>
                            <p className="font-bold text-slate-500 dark:text-slate-400 mb-1">AI Job Mentor Career Intelligence System</p>
                            <p>본 리포트는 AI 분석을 통해 생성되었으며, 상담사의 검토를 거쳐 최종 확정됩니다.</p>
                          </div>
                          <div className="text-right">
                            <p>발행일: {data.issueDate}</p>
                            <p>상담사: {data.counselorName}</p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Survey Link Banner */}
                      <div className="mt-12 p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800/50 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-sm shrink-0">
                            <Heart className="w-6 h-6 text-indigo-500" />
                          </div>
                          <div className="text-left">
                            <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">서비스 이용에 만족하셨나요?</h3>
                            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">더 나은 서비스 제공을 위해 소중한 의견을 들려주세요.</p>
                          </div>
                        </div>
                        <a 
                          href="https://forms.gle/ViDmPWAYsn3emyFR7" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="shrink-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[14px] font-bold rounded-xl transition-all shadow-md shadow-indigo-200 dark:shadow-none flex items-center gap-2"
                        >
                          <FileText className="w-4 h-4" />
                          만족도 조사 참여하기
                        </a>
                      </div>

                      {/* Bottom Action */}
                      <div className="mt-16 pt-10 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6 print:hidden">
                        <div className="flex items-center gap-3 text-slate-400 dark:text-slate-500">
                          <Sparkles className="w-5 h-5" />
                          <span className="text-[13px] font-medium italic">AI Job Mentor Career Intelligence System</span>
                        </div>
                        <button 
                          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                          className="flex items-center gap-2 text-[13px] font-bold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                        >
                          <ArrowDownCircle className="w-4 h-4 rotate-180" />
                          맨 위로 이동
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="h-full flex flex-col items-center justify-center text-center space-y-6"
                    >
                      <div className="relative">
                        <div className="absolute inset-0 bg-indigo-100 dark:bg-indigo-900/30 blur-2xl rounded-full opacity-50"></div>
                        <div className="relative w-28 h-28 rounded-[2rem] bg-white dark:bg-slate-800 flex items-center justify-center border border-slate-100 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-none">
                          <FileText className="w-12 h-12 text-indigo-200 dark:text-indigo-900/50" />
                          <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-indigo-600 dark:bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-none">
                            <Sparkles className="w-5 h-5 text-white" />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="text-xl font-bold text-slate-800 dark:text-white">분석 대기 중</p>
                        <p className="text-[15px] text-slate-500 dark:text-slate-400 max-w-[280px] leading-relaxed">좌측 패널에 내담자 정보를 입력하고 분석을 시작하면, 맞춤형 진로설계 리포트가 이곳에 생성됩니다.</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-200 dark:border-slate-800 mt-20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
              <Sparkles className="w-4 h-4" />
              <span className="text-[11px] font-bold uppercase tracking-widest">AI Job Mentor Intelligence v1.5</span>
            </div>
            <p className="text-[13px] text-slate-400 dark:text-slate-500 max-w-md leading-relaxed">
              본 시스템은 대한민국 고용노동부 및 한국고용정보원(KEIS)의 직업 분류 체계를 따르며, 최신 채용 트렌드를 반영합니다. 생성된 결과는 상담사의 최종 검토가 권장됩니다.
            </p>
          </div>
          <div className="flex gap-8">
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-slate-300 dark:text-slate-700 uppercase tracking-widest">System Status</p>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[13px] font-bold text-slate-600 dark:text-slate-400">Secure & Operational</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* About Modal */}
      <AnimatePresence>
        {isAboutOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAboutOpen(false)}
              className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl dark:shadow-none overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                <h2 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 font-bold" />
                  AI Job Mentor 서비스 소개
                </h2>
                <button onClick={() => setIsAboutOpen(false)} className="p-2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Modal Content */}
              <div className="p-6 overflow-y-auto space-y-8">
                {/* Core Value */}
                <section className="bg-slate-900 dark:bg-slate-950 text-white p-8 rounded-3xl text-center shadow-lg relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-transparent pointer-events-none" />
                  <h3 className="text-[13px] font-bold text-indigo-400 uppercase tracking-widest mb-4 relative z-10">핵심 서비스 차별점</h3>
                  <p className="text-xl sm:text-2xl font-bold mb-3 leading-relaxed relative z-10">"있는 정보는 빠짐없이,<br className="sm:hidden" /> 없는 정보는 만들어내지 않는다"</p>
                  <p className="text-[15px] text-slate-300 dark:text-slate-400 relative z-10">정보 완전성 + 신뢰성을 동시에 확보한 AI 모델 기반 진로탐색기</p>
                </section>

                {/* HITL Section */}
                <section>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    AI의 정밀함, 사람의 따뜻함을 함께 담다
                  </h3>
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                    <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed mb-6">
                      우리 서비스는 단순한 인공지능 분석을 넘어섭니다. AI가 제공하는 빠르고 체계적인 진단 위에, 전문가가 직접 확인하고 보완하는 <strong>휴먼 인더루프(HITL)</strong> 시스템을 지향합니다.
                    </p>
                    <div className="space-y-4">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                          <Bot className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 text-[15px] mb-1">AI의 강점</h4>
                          <p className="text-[14px] text-slate-600 dark:text-slate-400 leading-relaxed">
                            방대한 데이터를 기반으로 직무 전망, 역량 분석, 채용 매칭을 신속하게 제공합니다.
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                          <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 text-[15px] mb-1">사람의 역할</h4>
                          <p className="text-[14px] text-slate-600 dark:text-slate-400 leading-relaxed">
                            상담 전문가가 결과를 검토하고, 개인의 상황에 맞는 맞춤형 조언을 더해줍니다.
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                          <Heart className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 text-[15px] mb-1">결과의 가치</h4>
                          <p className="text-[14px] text-slate-600 dark:text-slate-400 leading-relaxed">
                            단순한 숫자와 분석을 넘어, 신뢰할 수 있고 따뜻한 진로 안내를 경험할 수 있습니다.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Features */}
                <section>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    주요 제공 기능
                  </h3>
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                      <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2 text-base">① 체계적 로드맵 제공</h4>
                      <p className="text-[15px] text-indigo-900/80 dark:text-indigo-400 leading-relaxed">1단계(자격증 취득) → 2단계(실무 경험 강화) → 3단계(전문화 및 취업)로 이어지는 단계별 취업 성공 전략이 명확히 제시되어 있습니다.</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                      <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2 text-base">② 개인 맞춤형 분석</h4>
                      <p className="text-[15px] text-indigo-900/80 dark:text-indigo-400 leading-relaxed">내담자의 학력, 경력, 희망 직무·지역, 연봉 조건 등을 반영한 맞춤형 리포트로 일반적인 정보가 아닌 개인화된 결과를 제공합니다.</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                      <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2 text-base">③ SWOT 분석 기반 진단</h4>
                      <p className="text-[15px] text-indigo-900/80 dark:text-indigo-400 leading-relaxed">강점(IT 역량, 문제 해결력, 커뮤니케이션 능력 등), 약점, 기회, 위협을 구조적으로 제시하여 자기 이해와 전략 수립에 실질적인 도움을 줍니다.</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                      <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2 text-base">④ 직무별 상세 정보 제공</h4>
                      <p className="text-[15px] text-indigo-900/80 dark:text-indigo-400 leading-relaxed">직업상담사·사회복지사 등 희망 직무에 대해 전망, 임금, 요구 역량, 입직 경로까지 구체적으로 안내해 진로 탐색에 유용합니다.</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                      <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2 text-base">⑤ 매칭률 수치화 및 강점 활용</h4>
                      <p className="text-[15px] text-indigo-900/80 dark:text-indigo-400 leading-relaxed">채용정보와의 적합도를 수치화(예: 99%)하여 객관적인 기준을 제시하며, 이를 바탕으로 실질적인 강점 활용 전략을 도출합니다.</p>
                    </div>
                  </div>
                </section>

                {/* Table Section */}
                <section>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    기존 서비스의 한계
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full text-[15px] text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="px-4 py-3 border-r border-slate-200 dark:border-slate-700 w-1/4">구분</th>
                          <th className="px-4 py-3 border-r border-slate-200 dark:border-slate-700 w-3/8">경쟁사 A</th>
                          <th className="px-4 py-3 w-3/8">경쟁사 B</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
                        <tr>
                          <td className="px-4 py-3 border-r border-slate-200 dark:border-slate-700 font-bold bg-slate-50/50 dark:bg-slate-800/50">기술 방식</td>
                          <td className="px-4 py-3 border-r border-slate-200 dark:border-slate-700">룰앤베이스</td>
                          <td className="px-4 py-3">AI 생성 기반 설계</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 border-r border-slate-200 dark:border-slate-700 font-bold bg-slate-50/50 dark:bg-slate-800/50">핵심 한계</td>
                          <td className="px-4 py-3 border-r border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 font-medium font-bold">DB에 없는 정보는 미노출<br/><span className="text-[13px] text-slate-500 dark:text-slate-500 font-normal mt-1 inline-block">→ 정보 공백 발생</span></td>
                          <td className="px-4 py-3 text-rose-600 dark:text-rose-400 font-medium font-bold">AI가 없는 정보를 만들어냄<br/><span className="text-[13px] text-slate-500 dark:text-slate-500 font-normal mt-1 inline-block">→ 환각(Hallucination) 정보 노출</span></td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3 border-r border-slate-200 dark:border-slate-700 font-bold bg-slate-50/50 dark:bg-slate-800/50">사용자 경험</td>
                          <td className="px-4 py-3 border-r border-slate-200 dark:border-slate-700">탐색 가능한 직업·진로 범위가 제한적</td>
                          <td className="px-4 py-3">부정확한 정보로 인한 신뢰도 저하</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Differentiators */}
                <section>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    구조적 차별점 (BM 특허)
                  </h3>
                  <div className="space-y-4">
                    <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                      <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2 text-base">① 정보 완결성</h4>
                      <p className="text-[15px] text-indigo-900/80 dark:text-indigo-400 leading-relaxed">기존 룰앤베이스 방식과 달리, 사전 정의된 DB 범위에 구애받지 않고 폭넓은 진로·직업 정보 제공. 사용자가 탐색하는 정보가 누락되지 않음.</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                      <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2 text-base">② 환각(Hallucination) 제로 설계</h4>
                      <p className="text-[15px] text-indigo-900/80 dark:text-indigo-400 leading-relaxed">AI 생성 기반 서비스의 고질적 문제인 허위·부정확 정보 출력을 구조적으로 차단. 플랫폼 설계 단계부터 환각 정보가 외부로 노출되지 않는 아키텍처 적용.</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                      <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2 text-base">③ 전문가 견해 기반 진로 상담 (잡카운셀러)</h4>
                      <p className="text-[15px] text-indigo-900/80 dark:text-indigo-400 leading-relaxed">단순 정보 제공을 넘어, 전문가 관점이 반영된 진로 상담 기능 제공. 개인이 직접 진입하여 수행하는 자기주도형 진로탐색기 구현.</p>
                    </div>
                  </div>
                </section>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Survey Modal */}
      <AnimatePresence>
        {isSurveyModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSurveyModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl dark:shadow-none overflow-hidden flex flex-col"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                <h2 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 font-bold" />
                  사용자 경험 만족도 조사
                </h2>
                <button onClick={() => setIsSurveyModalOpen(false)} className="p-2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Modal Content */}
              <div className="p-8 text-center space-y-6">
                <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">분석이 완료되었습니다!</h3>
                <p className="text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  AI Job Mentor의 분석 결과를 확인하시기 전에,<br/>
                  더 나은 서비스 제공을 위한 만족도 조사에 참여해주세요.
                </p>
                <div className="pt-4 flex flex-col items-center">
                  <a 
                    href="https://forms.gle/ViDmPWAYsn3emyFR7" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={() => setIsSurveyModalOpen(false)}
                    className="inline-flex items-center justify-center gap-2 w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-[15px] transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
                  >
                    <FileText className="w-5 h-5" />
                    만족도 조사 참여하기
                  </a>
                  <button 
                    onClick={() => setIsSurveyModalOpen(false)}
                    className="mt-4 text-[14px] text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 font-medium transition-colors"
                  >
                    나중에 하기
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
