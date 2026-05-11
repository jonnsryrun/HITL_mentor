const fs = require('fs');
const path = require('path');

function updateMoreCards(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Detailed Profile Section
  content = content.replace(
    /<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">/,
    '<div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">'
  );
  // Close the card
  content = content.replace(
    /<\/div>\s*\{\/\* Roadmap Section \*\/\}/,
    '</div>\n        </div>\n\n      {/* Roadmap Section */}'
  );

  // Job Details Section
  content = content.replace(
    /\{\/\* Job Details Section \*\/\}\s*\{isJobsLoading \? \(\s*<div className="mb-12 space-y-12">/,
    '{/* Job Details Section */}\n      {isJobsLoading ? (\n        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="space-y-16">'
  );
  
  content = content.replace(
    /<\/div>\s*\) : jobDetailsList && jobDetailsList\.length > 0 && \(\s*<div className="mb-12 space-y-12">/,
    '</div>\n        </div>\n      ) : jobDetailsList && jobDetailsList.length > 0 && (\n        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">\n          <div className="space-y-16">'
  );

  content = content.replace(
    /<\/div>\s*\)\}\s*\{\/\* Bottom Sections \*\/\}/,
    '</div>\n        </div>\n      )}\n\n      {/* Bottom Sections */}'
  );

  // Replace all mb-10 and mb-12 with mb-16 or mb-20 to increase padding
  // Wait, if they are now inside space-y-16, we don't need mb-10 or mb-12 on the cards themselves.
  // Let's just remove mb-10 and mb-12 from the card wrappers, because the parent has space-y-16.
  // Wait, the parent has space-y-16, so the children don't need mb-*.
  content = content.replace(/<div className="mb-10 bg-white/g, '<div className="bg-white');
  content = content.replace(/<div className="mb-12 bg-white/g, '<div className="bg-white');
  content = content.replace(/<div className="mb-16 bg-white/g, '<div className="bg-white');
  
  // Let's change space-y-16 to space-y-16 or space-y-20
  content = content.replace(/space-y-16/g, 'space-y-16 sm:space-y-20');

  // Also remove border-b-2 from headers inside cards
  content = content.replace(/border-b-2 border-slate-900 dark:border-white/g, 'border-b border-slate-100 dark:border-slate-800');
  content = content.replace(/border-b-2 border-slate-200 dark:border-slate-800/g, 'border-b border-slate-100 dark:border-slate-800');

  fs.writeFileSync(filePath, content, 'utf8');
}

updateMoreCards(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done updating more cards');
