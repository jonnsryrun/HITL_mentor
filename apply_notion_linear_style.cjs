const fs = require('fs');
const path = require('path');

function applyNotionLinearStyle(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Unify Icon Backgrounds and Colors (Accent: Indigo)
  // Replace all bg-{color}-50 dark:bg-{color}-900/30 with a subtle slate background
  const colors = ['blue', 'emerald', 'purple', 'amber', 'rose', 'teal', 'orange', 'indigo'];
  colors.forEach(color => {
    const bgRegex = new RegExp(`bg-${color}-50 dark:bg-${color}-900/30`, 'g');
    content = content.replace(bgRegex, 'bg-slate-100 dark:bg-slate-800');
    
    const textRegex = new RegExp(`text-${color}-600 dark:text-${color}-400`, 'g');
    content = content.replace(textRegex, 'text-slate-800 dark:text-slate-200');
  });

  // Keep the main header, but make it look more like Notion/Linear
  content = content.replace(
    /<div className="bg-\[#111111\] text-white p-6 rounded-lg mb-10 shadow-xl">/,
    '<div className="bg-white dark:bg-[#111111] text-slate-900 dark:text-white p-8 rounded-xl mb-10 border border-slate-200 dark:border-slate-800 shadow-sm">'
  );
  
  // Update header text colors
  content = content.replace(
    /<div className="flex divide-x divide-slate-700">/,
    '<div className="flex divide-x divide-slate-200 dark:divide-slate-800">'
  );
  content = content.replace(
    /<div className="col-span-4 h-px bg-slate-800 my-1"><\/div>/g,
    '<div className="col-span-4 h-px bg-slate-200 dark:bg-slate-800 my-1"></div>'
  );
  content = content.replace(
    /<div className="col-span-2 h-px bg-slate-800 my-1"><\/div>/g,
    '<div className="col-span-2 h-px bg-slate-200 dark:bg-slate-800 my-1"></div>'
  );

  // 2. Typography: Replace font-black with font-bold or font-semibold for a cleaner look
  content = content.replace(/font-black/g, 'font-bold');
  
  // 3. Executive Summary Callout
  content = content.replace(
    /<div className="bg-indigo-50 dark:bg-indigo-900\/20 border-l-4 border-indigo-600 p-6 rounded-r-lg">/,
    '<div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-6 rounded-lg">'
  );

  // 4. SWOT Analysis colors
  content = content.replace(/bg-blue-50 dark:bg-blue-900\/20/g, 'bg-slate-50 dark:bg-slate-800/50');
  content = content.replace(/border-blue-100 dark:border-blue-800\/50/g, 'border-slate-200 dark:border-slate-700');
  content = content.replace(/text-blue-700 dark:text-blue-300/g, 'text-slate-800 dark:text-slate-200');
  content = content.replace(/bg-blue-100 dark:bg-blue-800/g, 'bg-slate-200 dark:bg-slate-700');

  content = content.replace(/bg-emerald-50 dark:bg-emerald-900\/20/g, 'bg-slate-50 dark:bg-slate-800/50');
  content = content.replace(/border-emerald-100 dark:border-emerald-800\/50/g, 'border-slate-200 dark:border-slate-700');
  content = content.replace(/text-emerald-700 dark:text-emerald-300/g, 'text-slate-800 dark:text-slate-200');
  content = content.replace(/bg-emerald-100 dark:bg-emerald-800/g, 'bg-slate-200 dark:bg-slate-700');

  content = content.replace(/bg-rose-50 dark:bg-rose-900\/20/g, 'bg-slate-50 dark:bg-slate-800/50');
  content = content.replace(/border-rose-100 dark:border-rose-800\/50/g, 'border-slate-200 dark:border-slate-700');
  content = content.replace(/text-rose-700 dark:text-rose-300/g, 'text-slate-800 dark:text-slate-200');
  content = content.replace(/bg-rose-100 dark:bg-rose-800/g, 'bg-slate-200 dark:bg-slate-700');

  content = content.replace(/bg-orange-50 dark:bg-orange-900\/20/g, 'bg-slate-50 dark:bg-slate-800/50');
  content = content.replace(/border-orange-100 dark:border-orange-800\/50/g, 'border-slate-200 dark:border-slate-700');
  content = content.replace(/text-orange-700 dark:text-orange-300/g, 'text-slate-800 dark:text-slate-200');
  content = content.replace(/bg-orange-100 dark:bg-orange-800/g, 'bg-slate-200 dark:bg-slate-700');

  // 5. Expert Action Plan Colors
  content = content.replace(/bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900\/20 dark:to-indigo-900\/20/g, 'bg-slate-50 dark:bg-slate-800/50');
  content = content.replace(/bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900\/20 dark:to-teal-900\/20/g, 'bg-slate-50 dark:bg-slate-800/50');
  content = content.replace(/bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900\/20 dark:to-orange-900\/20/g, 'bg-slate-50 dark:bg-slate-800/50');

  content = content.replace(/border-blue-100 dark:border-blue-800\/50/g, 'border-slate-200 dark:border-slate-700');
  content = content.replace(/border-emerald-100 dark:border-emerald-800\/50/g, 'border-slate-200 dark:border-slate-700');
  content = content.replace(/border-amber-100 dark:border-amber-800\/50/g, 'border-slate-200 dark:border-slate-700');

  content = content.replace(/text-blue-900 dark:text-blue-100/g, 'text-slate-800 dark:text-slate-200');
  content = content.replace(/text-emerald-900 dark:text-emerald-100/g, 'text-slate-800 dark:text-slate-200');
  content = content.replace(/text-amber-900 dark:text-amber-100/g, 'text-slate-800 dark:text-slate-200');

  // 6. Detailed Profile Section
  content = content.replace(/border-2 border-slate-900 dark:border-slate-700 shadow-\[4px_4px_0px_0px_rgba\(0,0,0,0\.05\)\]/g, 'border border-slate-200 dark:border-slate-700 shadow-sm rounded-xl');

  // 7. Roadmap Section
  content = content.replace(/border-2 border-slate-900 dark:border-slate-700 rounded-none/g, 'border border-slate-200 dark:border-slate-700 rounded-lg');
  content = content.replace(/border-l-4 border-slate-900 dark:border-slate-700/g, 'border-l-2 border-slate-300 dark:border-slate-600');
  content = content.replace(/border-2 border-slate-900 dark:border-slate-700/g, 'border border-slate-200 dark:border-slate-700');
  content = content.replace(/bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900/g, 'bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200');

  // 8. Main container background
  content = content.replace(/bg-slate-50\/50 dark:bg-slate-900\/20/g, 'bg-[#F7F7F5] dark:bg-[#191919]');

  // 9. Job Details Icon
  content = content.replace(/bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white/g, 'bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200');

  // 10. Encouragement Message
  content = content.replace(/bg-gradient-to-br from-indigo-900 via-slate-900 to-black text-white/g, 'bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white');
  content = content.replace(/text-indigo-200/g, 'text-slate-500 dark:text-slate-400');
  content = content.replace(/text-indigo-100/g, 'text-slate-600 dark:text-slate-300');

  fs.writeFileSync(filePath, content, 'utf8');
}

applyNotionLinearStyle(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done applying Notion/Linear style');
