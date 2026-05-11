const fs = require('fs');
const path = require('path');

function updateFooter(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Encouragement Message
  content = content.replace(
    /<div className="bg-gradient-to-br from-indigo-600 to-violet-700 dark:from-indigo-900 dark:to-violet-950 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-indigo-200 dark:shadow-none h-full flex flex-col">/,
    '<div className="bg-slate-900 dark:bg-black rounded-2xl p-8 text-white relative overflow-hidden shadow-sm h-full flex flex-col border border-slate-800">'
  );
  
  // Remove the blur circle
  content = content.replace(
    /<div className="absolute top-0 right-0 w-64 h-64 bg-white\/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"><\/div>/,
    ''
  );

  // Update text colors in encouragement
  content = content.replace(
    /text-slate-600 dark:text-slate-300 font-bold leading-relaxed mb-12 max-w-lg/g,
    'text-slate-300 font-medium leading-relaxed mb-12 max-w-lg'
  );

  content = content.replace(
    /text-slate-600 dark:text-slate-300 placeholder:text-white\/40/g,
    'text-slate-300 placeholder:text-white/40'
  );

  fs.writeFileSync(filePath, content, 'utf8');
}

updateFooter(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done updating footer');
