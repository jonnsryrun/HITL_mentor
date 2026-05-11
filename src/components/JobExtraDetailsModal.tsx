import React, { useState, useEffect } from 'react';
import { X, Loader2, BookOpen, TrendingUp, Cpu, Heart, CheckCircle2 } from 'lucide-react';
import { XMLParser } from 'fast-xml-parser';

interface JobExtraDetailsModalProps {
  jobCd: string;
  jobNm: string;
  onClose: () => void;
}

export const JobExtraDetailsModal: React.FC<JobExtraDetailsModalProps> = ({ jobCd, jobNm, onClose }) => {
  const [activeTab, setActiveTab] = useState<number>(3);
  const [dataCache, setDataCache] = useState<Record<number, any>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const TABS = [
    { id: 3, label: '교육/자격/훈련', icon: BookOpen },
    { id: 4, label: '임금/직업만족도/전망', icon: TrendingUp },
    { id: 5, label: '능력/지식/환경', icon: Cpu },
    { id: 6, label: '성격/흥미/가치관', icon: Heart },
    { id: 7, label: '업무활동', icon: CheckCircle2 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      if (dataCache[activeTab]) return;

      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/job-details-extra?jobCd=${jobCd}&dtlGb=${activeTab}`);
        if (!res.ok) throw new Error('데이터를 불러오는데 실패했습니다.');
        const xmlText = await res.text();
        const parser = new XMLParser();
        const json = parser.parse(xmlText);
        setDataCache(prev => ({ ...prev, [activeTab]: json }));
      } catch (err: any) {
        setError(err.message || '오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab, jobCd, dataCache]);

  const renderArraySection = (title: string, list: any[], nameKey: string, descKey: string) => {
    if (!list || !Array.isArray(list) || list.length === 0) return null;
    return (
      <div className="mb-8">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-3">{title}</h3>
        <ul className="space-y-3">
          {list.map((item, idx) => (
            <li key={idx} className="bg-slate-50 dark:bg-[#1a1a1a] p-4 rounded-xl border border-slate-100 dark:border-[#2a2a2a] flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0"></div>
              <div>
                <strong className="text-slate-800 dark:text-slate-200 font-semibold block">{item[nameKey]}</strong>
                {item[descKey] && <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 whitespace-pre-wrap">{item[descKey]}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  const renderContent = () => {
    if (loading) return <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;
    if (error) return <div className="text-red-500 text-center py-8">{error}</div>;

    const rootData = dataCache[activeTab];
    if (!rootData) return null;

    if (activeTab === 3) {
      const data = rootData.way || {};
      return (
        <div className="space-y-6">
          <Section title="필요 기술 및 지식" content={data.technKnow} />
        </div>
      );
    }

    if (activeTab === 4) {
      const data = rootData.salProspect || {};
      return (
        <div className="space-y-6">
          <Section title="임금" content={data.sal} />
          <Section title="직업전망" content={data.jobProspect} />
        </div>
      );
    }

    if (activeTab === 5) {
      const data = rootData.ablKnwEnv || {};
      const jobAbil = Array.isArray(data.jobAbil) ? data.jobAbil : (data.jobAbil ? [data.jobAbil] : []);
      const Knwldg = Array.isArray(data.Knwldg) ? data.Knwldg : (data.Knwldg ? [data.Knwldg] : []);
      const jobsEnv = Array.isArray(data.jobsEnv) ? data.jobsEnv : (data.jobsEnv ? [data.jobsEnv] : []);
      
      return (
        <div className="space-y-6">
          {renderArraySection("업무능력", jobAbil, "jobAblNm", "jobAblCont")}
          {renderArraySection("지식", Knwldg, "knwldgNm", "knwldgCont")}
          {renderArraySection("업무환경", jobsEnv, "jobEnvNm", "jobEnvCont")}
        </div>
      );
    }

    if (activeTab === 6) {
      const data = rootData.chrIntrVals || {};
      const jobChr = Array.isArray(data.jobChr) ? data.jobChr : (data.jobChr ? [data.jobChr] : []);
      const jobIntrst = Array.isArray(data.jobIntrst) ? data.jobIntrst : (data.jobIntrst ? [data.jobIntrst] : []);
      const jobVals = Array.isArray(data.jobVals) ? data.jobVals : (data.jobVals ? [data.jobVals] : []);

      return (
        <div className="space-y-6">
          {renderArraySection("성격", jobChr, "jobChrNm", "jobChrCont")}
          {renderArraySection("흥미", jobIntrst, "intrstNm", "intrstCont")}
          {renderArraySection("가치관", jobVals, "valsNm", "valsCont")}
        </div>
      );
    }

    if (activeTab === 7) {
      const data = rootData.jobActv || {};
      const jobActvImprtnc = Array.isArray(data.jobActvImprtnc) ? data.jobActvImprtnc : (data.jobActvImprtnc ? [data.jobActvImprtnc] : []);

      return (
        <div className="space-y-6">
           {renderArraySection("주요 업무 활동", jobActvImprtnc, "jobActvImprtncNm", "jobActvImprtncCont")}
        </div>
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]">
      <div className="bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#333333] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden pointer-events-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-[#262626]">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{jobNm}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">세부 직무 분석</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-[#262626] rounded-full transition-colors cursor-pointer">
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto border-b border-slate-100 dark:border-[#262626] scrollbar-hide shrink-0">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                  isActive 
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-500/10' 
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1a1a1a]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

const Section = ({ title, content }: { title: string, content: string | undefined }) => {
  if (!content) return null;
  const cleanedContent = content.toString().replace(/<br\s*\/?>/gi, '\n');
  return (
    <div>
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-3">{title}</h3>
      <div className="text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-[#1a1a1a] p-5 rounded-xl border border-slate-100 dark:border-[#2a2a2a]" style={{ wordBreak: 'keep-all' }}>
        {cleanedContent}
      </div>
    </div>
  );
};
