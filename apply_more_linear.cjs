const fs = require('fs');
const path = require('path');

function applyMoreLinear(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Remove all shadow-sm from cards to make it flatter (Linear style)
  content = content.replace(/shadow-sm/g, '');
  
  // 2. Change rounded-2xl to rounded-xl for a slightly sharper, more technical look
  content = content.replace(/rounded-2xl/g, 'rounded-xl');
  content = content.replace(/rounded-3xl/g, 'rounded-2xl');

  // 3. Header redesign
  content = content.replace(
    /<div className="bg-white dark:bg-\[#111111\] text-slate-900 dark:text-white p-8 rounded-xl mb-10 border border-slate-200 dark:border-slate-800 ">/,
    '<div className="bg-white dark:bg-[#111111] text-slate-900 dark:text-white p-8 rounded-xl mb-10 border border-slate-200 dark:border-slate-800">'
  );

  // 4. Make icons inside cards use a unified subtle background instead of colored
  // We already did this, but let's check if there are any remaining colored backgrounds
  // like bg-indigo-50, bg-blue-50 etc.
  
  // 5. Typography: Change font-black to font-semibold
  content = content.replace(/font-black/g, 'font-semibold');

  // 6. Change "border-b-2" to "border-b" where it exists
  content = content.replace(/border-b-2/g, 'border-b');

  // 7. Change the main container background to pure white or very light gray
  content = content.replace(
    /className="bg-\[#F7F7F5\] dark:bg-\[#191919\] text-slate-800 dark:text-slate-200 font-sans p-4 sm:p-8 rounded-2xl w-full max-w-6xl mx-auto relative text-\[15px\] transition-colors duration-300 space-y-16 sm:space-y-20"/,
    'className="bg-[#FAFAFA] dark:bg-[#111111] text-slate-800 dark:text-slate-200 font-sans p-4 sm:p-8 rounded-xl w-full max-w-6xl mx-auto relative text-[15px] transition-colors duration-300 space-y-16 sm:space-y-20"'
  );

  // 8. Update the Executive Summary callout
  content = content.replace(
    /<div className="bg-slate-50 dark:bg-slate-800\/50 border border-slate-200 dark:border-slate-700 p-6 rounded-lg">/,
    '<div className="bg-slate-50 dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 p-6 rounded-lg">'
  );

  // 9. Update the Job Details Icon
  content = content.replace(
    /bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 text-xl font-semibold shadow-lg rounded-lg/g,
    'bg-slate-100 dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 text-xl font-semibold rounded-lg'
  );

  // 10. Update Roadmap Icon
  content = content.replace(
    /bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 text-xl font-semibold shadow-lg rounded-lg/g,
    'bg-slate-100 dark:bg-[#1A1A1A] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 text-xl font-semibold rounded-lg'
  );

  fs.writeFileSync(filePath, content, 'utf8');
}

applyMoreLinear(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done applying more Linear style');
