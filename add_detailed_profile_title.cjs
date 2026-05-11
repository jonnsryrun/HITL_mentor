const fs = require('fs');
const path = require('path');

function addDetailedProfileTitle(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Add User to imports
  content = content.replace(
    /import \{ (.*) \} from 'lucide-react';/,
    "import { $1, User } from 'lucide-react';"
  );

  // Add title to Detailed Profile Section
  content = content.replace(
    /<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">\n          <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">\n            <User className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />\n          </div>\n          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">내담자 상세 프로필</h2>\n        </div>\n        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">'
  );

  fs.writeFileSync(filePath, content, 'utf8');
}

addDetailedProfileTitle(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done adding detailed profile title');
