import React from 'react';
import { Award, Target, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  diagnosisType: string;
  competencies: { name: string; percentage: number }[];
  strategy: string;
}

export const AnalysisSummary: React.FC<Props> = ({ diagnosisType, competencies, strategy }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 print:mb-6"
    >
      {/* Diagnosis */}
      <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-800 flex items-start gap-3 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-200 dark:shadow-none">
          <Award className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em] mb-1 font-mono">Diagnosis Result</p>
          <p className="text-sm font-black text-slate-900 dark:text-white leading-tight truncate italic font-serif" title={diagnosisType}>{diagnosisType}</p>
        </div>
      </div>

      {/* Competencies */}
      <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-800 flex items-start gap-3 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-200 dark:shadow-none">
          <Target className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.2em] mb-1 font-mono">Core Competencies</p>
          <div className="flex flex-wrap gap-x-2 gap-y-0.5">
            {competencies.slice(0, 3).map((c, i) => (
              <span key={i} className="text-[11px] font-black text-slate-700 dark:text-slate-300 whitespace-nowrap">
                #{c.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Strategy */}
      <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-2xl border border-orange-100 dark:border-orange-800 flex items-start gap-3 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shrink-0 shadow-lg shadow-orange-200 dark:shadow-none">
          <Lightbulb className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-black text-orange-600 dark:text-orange-400 uppercase tracking-[0.2em] mb-1 font-mono">Core Strategy</p>
          <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 leading-tight line-clamp-2 italic font-serif" title={strategy}>{strategy}</p>
        </div>
      </div>
    </motion.div>
  );
};
