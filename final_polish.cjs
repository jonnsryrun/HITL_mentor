const fs = require('fs');
const path = require('path');

function finalPolish(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Change bg-slate-50 dark:bg-slate-800/50 to bg-[#F9F9F9] dark:bg-[#1A1A1A]
  content = content.replace(/bg-slate-50 dark:bg-slate-800\/50/g, 'bg-[#F9F9F9] dark:bg-[#1A1A1A]');
  content = content.replace(/bg-slate-50 dark:bg-slate-800/g, 'bg-[#F9F9F9] dark:bg-[#1A1A1A]');
  content = content.replace(/bg-slate-100 dark:bg-slate-800/g, 'bg-[#F3F4F6] dark:bg-[#262626]');
  
  // Make borders slightly more subtle in dark mode
  content = content.replace(/dark:border-slate-800/g, 'dark:border-[#262626]');
  content = content.replace(/dark:border-slate-700/g, 'dark:border-[#333333]');

  // Make text slightly more subtle
  content = content.replace(/text-slate-900 dark:text-white/g, 'text-slate-900 dark:text-slate-100');
  content = content.replace(/text-slate-800 dark:text-slate-200/g, 'text-slate-800 dark:text-slate-300');

  // Remove uppercase and tracking-widest from non-essential areas
  content = content.replace(/uppercase tracking-widest/g, 'font-medium');
  content = content.replace(/uppercase tracking-wider/g, 'font-medium');
  
  // Change font-bold to font-medium in some places to match Notion/Linear
  content = content.replace(/font-bold/g, 'font-medium');
  
  // But keep h1, h2, h3 as font-semibold
  content = content.replace(/<h1 className="(.*?)font-medium(.*?)"/g, '<h1 className="$1font-semibold$2"');
  content = content.replace(/<h2 className="(.*?)font-medium(.*?)"/g, '<h2 className="$1font-semibold$2"');
  content = content.replace(/<h3 className="(.*?)font-medium(.*?)"/g, '<h3 className="$1font-semibold$2"');

  fs.writeFileSync(filePath, content, 'utf8');
}

finalPolish(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done final polish');
