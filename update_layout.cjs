const fs = require('fs');
const path = require('path');

function updateLayout(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // 1. Change main container background
  // From: <div className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 w-full max-w-6xl mx-auto relative text-[15px] transition-colors duration-300">
  // To: <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans p-6 sm:p-10 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 w-full max-w-6xl mx-auto relative text-[15px] transition-colors duration-300 space-y-16">
  content = content.replace(
    /<div className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 w-full max-w-6xl mx-auto relative text-\[15px\] transition-colors duration-300">/,
    '<div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 font-sans p-6 sm:p-10 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 w-full max-w-6xl mx-auto relative text-[15px] transition-colors duration-300 space-y-16">'
  );

  // 2. Wrap sections in cards.
  // We can just replace `<div className="mb-10">` or `<div className="mb-12">` with `<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">`
  // Wait, if we use space-y-16 on the parent, we don't need mb-10 or mb-12.
  
  // Let's replace specific section wrappers.
  // Hard Skills:
  content = content.replace(
    /<div className="mb-10">\s*<div className="flex items-center gap-2 mb-4">\s*<Award className="w-5 h-5 text-slate-800 dark:text-slate-200" \/>\s*<h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">핵심보유스펙 \(Hard Skills\)<\/h2>\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">\n              <Award className="w-6 h-6 text-blue-600 dark:text-blue-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">핵심보유스펙 (Hard Skills)</h2>\n          </div>'
  );

  // Soft Skills
  content = content.replace(
    /<div className="mb-12">\s*<div className="flex items-center gap-2 mb-4">\s*<Users className="w-5 h-5 text-slate-800 dark:text-slate-200" \/>\s*<h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">실무 경험 및 성과 \(Soft Skills & Experience\)<\/h2>\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">\n              <Users className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">실무 경험 및 성과 (Soft Skills & Experience)</h2>\n          </div>'
  );

  // SWOT
  content = content.replace(
    /<div className="mb-12">\s*<div className="flex items-center gap-2 mb-4">\s*<Target className="w-5 h-5 text-slate-800 dark:text-slate-200" \/>\s*<h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">SWOT 분석 및 시장 경쟁력<\/h2>\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-lg">\n              <Target className="w-6 h-6 text-purple-600 dark:text-purple-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">SWOT 분석 및 시장 경쟁력</h2>\n          </div>'
  );

  // Selling Points
  content = content.replace(
    /<div className="mb-12">\s*<div className="flex items-center gap-2 mb-4">\s*<Star className="w-5 h-5 text-slate-800 dark:text-slate-200" \/>\s*<h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">핵심 셀링 포인트 \(Selling Points\)<\/h2>\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-amber-50 dark:bg-amber-900/30 rounded-lg">\n              <Star className="w-6 h-6 text-amber-600 dark:text-amber-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">핵심 셀링 포인트 (Selling Points)</h2>\n          </div>'
  );

  // Expert Action Plan
  content = content.replace(
    /<div className="mb-12">\s*<div className="flex items-center gap-2 mb-4">\s*<Lightbulb className="w-5 h-5 text-slate-800 dark:text-slate-200" \/>\s*<h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">전문가 제언 및 액션플랜<\/h2>\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-rose-50 dark:bg-rose-900/30 rounded-lg">\n              <Lightbulb className="w-6 h-6 text-rose-600 dark:text-rose-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">전문가 제언 및 액션플랜</h2>\n          </div>'
  );

  // Detailed Profile Section
  content = content.replace(
    /<div className="mb-12">\s*<div className="flex items-center gap-2 mb-4">\s*<User className="w-5 h-5 text-slate-800 dark:text-slate-200" \/>\s*<h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">내담자 상세 프로필<\/h2>\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">\n              <User className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">내담자 상세 프로필</h2>\n          </div>'
  );

  // Roadmap Section
  content = content.replace(
    /<div className="mb-16">\s*<div className="flex items-center justify-between mb-12 border-b-2 border-slate-900 dark:border-white pb-4">/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n        <div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-slate-800 pb-4">'
  );

  // Job Details Section
  content = content.replace(
    /<div className="mb-12 space-y-12">/,
    '<div className="space-y-16">'
  );
  
  content = content.replace(
    /<div className="flex items-center justify-between mb-8 border-b-2 border-slate-900 dark:border-white pb-4">/g,
    '<div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-slate-800 pb-4">'
  );

  // QnA
  content = content.replace(
    /<div className="mb-12">\s*<h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">\s*<MessageSquare className="w-5 h-5 text-indigo-500" \/>\s*예상 면접 Q&A\s*<\/h2>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">\n              <MessageSquare className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">예상 면접 Q&A</h2>\n          </div>'
  );

  // Checklist
  content = content.replace(
    /<div className="mb-12">\s*<div className="flex items-center justify-between mb-4">\s*<h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">\s*<CheckSquare className="w-5 h-5 text-emerald-500" \/>\s*Admin Checklist\s*<\/h2>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center justify-between mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="flex items-center gap-3">\n              <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">\n                <CheckSquare className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />\n              </div>\n              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Admin Checklist</h2>\n            </div>'
  );

  // Encouragement
  content = content.replace(
    /<div className="mb-12">\s*<div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-700 text-white p-8 sm:p-12 shadow-xl">/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-700 text-white p-8 sm:p-12 shadow-xl">'
  );

  // Executive Summary wrapper fix
  content = content.replace(
    /<div className="mb-10 bg-indigo-50 dark:bg-indigo-900\/20 border-l-4 border-indigo-600 p-6 rounded-r-lg">/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n        <div className="bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-600 p-6 rounded-r-lg">'
  );
  // Need to close the extra div for Executive Summary
  content = content.replace(
    /<\/p>\s*<\/div>\s*\{\/\* Hard Skills \*\/\}/,
    '</p>\n        )}\n      </div>\n      </div>\n\n      {/* Hard Skills */}'
  );
  
  // Wait, let's just use a more precise replacement for Executive Summary
  
  fs.writeFileSync(filePath, content, 'utf8');
}

updateLayout(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done updating layout');
