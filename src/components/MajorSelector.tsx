import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { MAJORS } from '../data/majors';

interface MajorSelectorProps {
  value: string; // This will be the majorCode
  onChange: (code: string, name: string) => void;
}

export const MajorSelector: React.FC<MajorSelectorProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Pre-compute full names for all majors
  const formattedMajors = useMemo(() => {
    return MAJORS.map(m => {
      let fullName = m.name;
      if (m.code.length === 4) {
        const parent = MAJORS.find(p => p.code === m.code.substring(0, 2));
        fullName = `${parent?.name} > ${m.name}`;
      } else if (m.code.length === 6) {
        const parent1 = MAJORS.find(p => p.code === m.code.substring(0, 2));
        const parent2 = MAJORS.find(p => p.code === m.code.substring(0, 4));
        fullName = `${parent1?.name} > ${parent2?.name} > ${m.name}`;
      }
      return { ...m, fullName };
    });
  }, []);

  // Find the currently selected major's full name
  const selectedMajor = useMemo(() => {
    return formattedMajors.find(m => m.code === value);
  }, [value, formattedMajors]);

  // Filter options based on search term
  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return formattedMajors;
    const lowerSearch = searchTerm.toLowerCase();
    return formattedMajors.filter(m => 
      m.name.toLowerCase().includes(lowerSearch) || 
      m.fullName.toLowerCase().includes(lowerSearch)
    );
  }, [searchTerm, formattedMajors]);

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
        
        {selectedMajor && !isOpen ? (
          <div className="flex-1 flex items-center justify-between min-w-0">
            <span className="text-base font-semibold text-slate-900 dark:text-white truncate">
              {selectedMajor.fullName}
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
            placeholder="전공 검색 (예: 컴퓨터, 경영, 디자인)"
            className="flex-1 bg-transparent border-none outline-none text-base font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-normal min-w-0"
          />
        )}
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-h-60 overflow-y-auto py-2">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <button
                key={option.code}
                type="button"
                onClick={() => handleSelect(option.code, option.name)}
                className={`w-full text-left px-4 py-2.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors flex flex-col ${
                  value === option.code ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''
                }`}
              >
                <span className={`text-sm ${value === option.code ? 'font-bold text-indigo-700 dark:text-indigo-400' : 'font-medium text-slate-900 dark:text-white'}`}>
                  {option.name}
                </span>
                {option.code.length > 2 && (
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {option.fullName}
                  </span>
                )}
              </button>
            ))
          ) : (
            <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              검색 결과가 없습니다.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
