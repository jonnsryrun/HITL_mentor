const fs = require('fs');
const path = require('path');

function updateBottomSections(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // QnA
  content = content.replace(
    /<div className="lg:col-span-12 mb-2">\n\s*<div className="flex items-center gap-2 mb-4">\n\s*<div className="w-1 h-4 bg-indigo-500 rounded-full"><\/div>\n\s*<h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">\n\s*<MessageSquare className="w-5 h-5" \/>\n\s*돌발 질문 대처 가이드\n\s*<\/h2>\n\s*<span className="text-\[13px\] text-slate-400 dark:text-slate-500 tracking-widest uppercase ml-2">Q&A Cheat Sheet<\/span>\n\s*<\/div>/,
    '<div className="lg:col-span-12 mb-2 bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">\n              <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">돌발 질문 대처 가이드 (Q&A Cheat Sheet)</h2>\n          </div>'
  );

  // Checklist
  content = content.replace(
    /<div className="lg:col-span-12 xl:col-span-5">\n\s*<div className="bg-slate-50 dark:bg-slate-800\/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 h-full shadow-sm">\n\s*<div className="flex items-center gap-2 mb-4">\n\s*<div className="w-1 h-4 bg-emerald-500 rounded-full"><\/div>\n\s*<h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">\n\s*<CheckSquare className="w-5 h-5" \/>\n\s*행정 체크리스트\n\s*<\/h2>\n\s*<\/div>/,
    '<div className="lg:col-span-12 xl:col-span-5">\n          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 h-full">\n            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n              <div className="p-2 bg-teal-50 dark:bg-teal-900/30 rounded-lg">\n                <CheckSquare className="w-6 h-6 text-teal-600 dark:text-teal-400" />\n              </div>\n              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">행정 체크리스트</h2>\n            </div>'
  );

  fs.writeFileSync(filePath, content, 'utf8');
}

updateBottomSections(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done updating bottom sections');
