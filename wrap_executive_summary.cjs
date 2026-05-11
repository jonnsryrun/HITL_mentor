const fs = require('fs');
const path = require('path');

function wrapExecutiveSummary(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  content = content.replace(
    /\{\/\* Executive Summary \*\/\}\n\s*<div className="mb-10 bg-indigo-50 dark:bg-indigo-900\/20 border-l-4 border-indigo-600 p-6 rounded-r-lg">\n\s*<div className="flex items-center gap-2 mb-3">\n\s*<Quote className="w-5 h-5 text-indigo-600 dark:text-indigo-400 font-bold" \/>\n\s*<h2 className="text-lg font-black text-indigo-900 dark:text-indigo-100 tracking-tight">종합역량평가 \(Executive Summary\)<\/h2>\n\s*<\/div>/,
    '{/* Executive Summary */}\n      <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n          <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">\n            <Quote className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />\n          </div>\n          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">종합역량평가 (Executive Summary)</h2>\n        </div>\n        <div className="bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-600 p-6 rounded-r-lg">'
  );

  content = content.replace(
    /<\/div>\s*\{\/\* Hard Skills \*\/\}/,
    '</div>\n      </div>\n\n      {/* Hard Skills */}'
  );

  fs.writeFileSync(filePath, content, 'utf8');
}

wrapExecutiveSummary(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done wrapping executive summary');
