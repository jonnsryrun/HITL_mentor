import React, { useEffect, useState } from 'react';
import { ExternalLink, Briefcase, Calendar, Building, Clock } from 'lucide-react';
import { fetchRecruitments, Recruitment } from '../services/recruitmentService';

export function RecruitmentJobBoard({ jobsCd }: { jobsCd?: string }) {
  const [recruitments, setRecruitments] = useState<Recruitment[]>([]);
  const [loading, setLoading] = useState(true);

  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        const data = await fetchRecruitments(jobsCd);
        setRecruitments(data);
      } catch (e: any) {
        setErrorMsg(e.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [jobsCd]);

  if (loading) {
    return (
      <div className="relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] mt-8 flex justify-center items-center h-48">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] mt-8 text-center text-red-500">
        에러 발생: {errorMsg}
      </div>
    );
  }

  if (recruitments.length === 0) {
    return (
      <div className="relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] mt-8 text-center text-slate-500">
        공채속보 정보를 불러올 수 없거나 등록된 정보가 없습니다.
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr.length !== 8) return dateStr;
    return `${dateStr.substring(0, 4)}.${dateStr.substring(4, 6)}.${dateStr.substring(6, 8)}`;
  };

  return (
    <div id="recruitment-news" className="relative bg-white dark:bg-[#111111] p-8 rounded-xl border border-slate-200 dark:border-[#262626] mt-8 scroll-mt-8">
      <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-[#262626] pb-4">
        <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
          <Briefcase className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">실시간 공채속보</h2>
        <span className="ml-2 px-2.5 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold rounded-full animate-pulse">
          진행중
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recruitments.map((job) => (
          <a
            key={job.empSeqno}
            href={job.empWantedHomepgDetail || job.empWantedMobileUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="group block p-5 rounded-xl border border-slate-200 dark:border-[#333333] hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-md transition-all bg-slate-50/50 dark:bg-[#1A1A1A]"
          >
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-[15px] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 pr-4">{job.empWantedTitle}</h3>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 shrink-0 mt-1" />
            </div>
            
            <div className="flex flex-col gap-2 mt-4">
              <div className="flex items-center gap-2 text-[13px] text-slate-600 dark:text-slate-400">
                <Building className="w-4 h-4 shrink-0" />
                <span className="font-medium">{job.empBusiNm}</span>
                {job.coClcdNm && (
                  <span className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-[11px] text-slate-600 dark:text-slate-300">
                    {job.coClcdNm}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[13px] text-slate-600 dark:text-slate-400">
                <Clock className="w-4 h-4 shrink-0" />
                <span>{job.empWantedTypeNm}</span>
              </div>
              <div className="flex items-center gap-2 text-[13px] text-slate-600 dark:text-slate-400">
                <Calendar className="w-4 h-4 shrink-0" />
                <span className="font-medium text-indigo-600 dark:text-indigo-400">
                  {formatDate(job.empWantedStdt)} ~ {formatDate(job.empWantedEndt)}
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
