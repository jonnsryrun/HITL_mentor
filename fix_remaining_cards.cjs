const fs = require('fs');
const path = require('path');

function fixRemainingCards(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Add Users to imports if not there
  if (!content.includes('Users')) {
    content = content.replace(
      /import \{ (.*) \} from 'lucide-react';/,
      "import { $1, Users } from 'lucide-react';"
    );
  }

  // Soft Skills
  content = content.replace(
    /<div className="mb-10">\n\s*<div className="flex items-center gap-2 mb-4">\n\s*<Star className="w-5 h-5 text-slate-800 dark:text-slate-200" \/>\n\s*<h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">실무 경험 및 성과 \(Soft Skills & Experience\)<\/h2>\n\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">\n              <Users className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">실무 경험 및 성과 (Soft Skills & Experience)</h2>\n          </div>'
  );

  // SWOT Analysis
  content = content.replace(
    /<div className="mb-10">\n\s*<div className="flex items-center gap-2 mb-4">\n\s*<Crosshair className="w-5 h-5 text-slate-800 dark:text-slate-200" \/>\n\s*<h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">SWOT 분석 및 시장 경쟁력<\/h2>\n\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-lg">\n              <Target className="w-6 h-6 text-purple-600 dark:text-purple-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">SWOT 분석 및 시장 경쟁력</h2>\n          </div>'
  );

  // Selling Points
  content = content.replace(
    /<div className="mb-10">\n\s*<div className="flex items-center gap-2 mb-4">\n\s*<Award className="w-5 h-5 text-slate-800 dark:text-slate-200" \/>\n\s*<h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">핵심 셀링 포인트 \(Selling Points\)<\/h2>\n\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-amber-50 dark:bg-amber-900/30 rounded-lg">\n              <Star className="w-6 h-6 text-amber-600 dark:text-amber-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">핵심 셀링 포인트 (Selling Points)</h2>\n          </div>'
  );

  // Roadmap Section
  content = content.replace(
    /<div className="mb-16">\n\s*<div className="flex items-center justify-between mb-8 border-b-2 border-slate-900 dark:border-white pb-4">\n\s*<div className="flex items-center gap-4">\n\s*<div className="w-12 h-12 bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white text-xl font-black shadow-lg">02<\/div>\n\s*<h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic font-serif">취업 성공 로드맵<\/h2>\n\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="flex items-center gap-4">\n              <div className="w-12 h-12 bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white text-xl font-black shadow-lg rounded-lg">02</div>\n              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic font-serif">취업 성공 로드맵</h2>\n            </div>'
  );

  // Interview Q&A
  content = content.replace(
    /<div className="mb-16">\n\s*<div className="flex items-center gap-2 mb-6">\n\s*<MessageSquare className="w-6 h-6 text-slate-800 dark:text-slate-200" \/>\n\s*<h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">예상 면접 Q&A<\/h2>\n\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">\n              <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">예상 면접 Q&A</h2>\n          </div>'
  );

  // Admin Checklist
  content = content.replace(
    /<div className="mb-12">\n\s*<div className="flex items-center gap-2 mb-4">\n\s*<CheckSquare className="w-5 h-5 text-slate-800 dark:text-slate-200" \/>\n\s*<h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">Admin Checklist<\/h2>\n\s*<\/div>/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n            <div className="p-2 bg-teal-50 dark:bg-teal-900/30 rounded-lg">\n              <CheckSquare className="w-6 h-6 text-teal-600 dark:text-teal-400" />\n            </div>\n            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Admin Checklist</h2>\n          </div>'
  );

  // Encouragement Message
  content = content.replace(
    /<div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-black p-8 rounded-2xl text-white shadow-xl relative overflow-hidden mb-8">/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n        <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-black p-8 rounded-2xl text-white shadow-xl relative overflow-hidden">'
  );
  content = content.replace(
    /<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*\)\s*\}\s*export default DashboardReport;/,
    '</div>\n      </div>\n\n    </div>\n  </div>\n</div>\n</div>\n</div>\n  );\n}\n\nexport default DashboardReport;'
  );

  fs.writeFileSync(filePath, content, 'utf8');
}

fixRemainingCards(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done fixing remaining cards');
