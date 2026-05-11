import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface JobSelectorProps {
  value: string; // This will be the job code
  onChange: (code: string, name: string) => void;
}

export const JobSelector: React.FC<JobSelectorProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [flattenedJobs, setFlattenedJobs] = useState<{ code: string; name: string; fullName: string; depth: number }[]>([]);

  useEffect(() => {
    const fetchJobs = async () => {
      const { data, error } = await supabase
        .from('job_categories')
        .select('*');
      
      if (error) {
        console.error('Error fetching jobs:', error);
        return;
      }
      
      if (data) {
        const flatList = data.map((item: any) => ({
          code: item.id,
          name: item.name,
          fullName: `${item.parent_name} > ${item.name}`,
          depth: 2
        }));
        setFlattenedJobs(flatList);
      }
    };
    
    fetchJobs();
  }, []);

  // Find the currently selected job's full name
  const selectedJob = useMemo(() => {
    return flattenedJobs.find(j => j.code === value);
  }, [value, flattenedJobs]);

  // Filter options based on search term
  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return flattenedJobs;
    const lowerSearch = searchTerm.toLowerCase();
    return flattenedJobs.filter(j => 
      j.name.toLowerCase().includes(lowerSearch) || 
      j.fullName.toLowerCase().includes(lowerSearch)
    );
  }, [searchTerm, flattenedJobs]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: string, name: string) => {
    onChange(code, name);
    setSearchTerm('');
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('', '');
    setSearchTerm('');
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <div 
        className="relative flex items-center w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl cursor-text transition-all focus-within:bg-white dark:focus-within:bg-slate-900 focus-within:ring-4 focus-within:ring-indigo-500/10 focus-within:border-indigo-500"
        onClick={() => setIsOpen(true)}
      >
        <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 mr-2 shrink-0" />
        
        {selectedJob && !isOpen ? (
          <div className="flex-1 flex items-center justify-between min-w-0">
            <span className="text-base font-semibold text-slate-900 dark:text-white truncate" title={selectedJob.fullName}>
              {selectedJob.fullName}
            </span>
            <button 
              type="button"
              onClick={handleClear}
              className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors shrink-0 ml-2"
            >
              <X className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            </button>
          </div>
        ) : (
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="희망 직무 검색 (예: 개발자, 마케팅, 디자인)"
            className="flex-1 bg-transparent border-none outline-none text-base font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-normal min-w-0"
          />
        )}
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-h-80 overflow-y-auto">
          {filteredOptions.length > 0 ? (
            <ul className="py-2">
              {filteredOptions.map((job) => (
                <li 
                  key={job.code}
                  onClick={() => handleSelect(job.code, job.fullName)}
                  className="px-4 py-3 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 cursor-pointer transition-colors border-b border-slate-50 dark:border-slate-800 last:border-none"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {job.name}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {job.fullName}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-8 text-center text-slate-500 dark:text-slate-400 text-sm">
              {flattenedJobs.length === 0 && searchTerm === '' ? (
                <>Supabase <code>job_categories</code> 테이블이 비어있습니다.<br/>루트 디렉토리의 <code>seed_jobs.sql</code> 파일을 Supabase SQL Editor에서 실행하여 데이터를 추가해주세요.</>
              ) : (
                <>검색 결과가 없습니다.</>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
