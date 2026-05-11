import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { REGIONS } from '../data/regions';

interface RegionSelectorProps {
  value: string;
  onChange: (value: string) => void;
  placeholderPrefix?: string;
}

export const RegionSelector: React.FC<RegionSelectorProps> = ({ value, onChange, placeholderPrefix = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Filter options based on search term
  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return REGIONS;
    const lowerSearch = searchTerm.toLowerCase();
    return REGIONS.filter(r => 
      r.name.toLowerCase().includes(lowerSearch)
    );
  }, [searchTerm]);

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

  const handleSelect = (name: string) => {
    onChange(name);
    setSearchTerm('');
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setSearchTerm('');
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <div 
        className="relative flex items-center w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl cursor-text transition-all focus-within:bg-white dark:focus-within:bg-slate-900 focus-within:ring-4 focus-within:ring-indigo-500/10 focus-within:border-indigo-500"
        onClick={() => setIsOpen(true)}
      >
        <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 mr-2 shrink-0" />
        
        {value && !isOpen ? (
          <div className="flex-1 flex items-center justify-between min-w-0">
            <span className="text-base font-semibold text-slate-900 dark:text-white truncate">
              {value}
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
            placeholder={`${placeholderPrefix} 지역 검색 (예: 서울, 강남구)`}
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
                onClick={() => handleSelect(option.name)}
                className={`w-full text-left px-4 py-2.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors flex flex-col ${
                  value === option.name ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''
                }`}
              >
                <span className={`text-sm ${value === option.name ? 'font-bold text-indigo-700 dark:text-indigo-400' : 'font-medium text-slate-900 dark:text-white'}`}>
                  {option.name}
                </span>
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
