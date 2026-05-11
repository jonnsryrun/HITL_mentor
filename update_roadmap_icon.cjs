const fs = require('fs');
const path = require('path');

function updateRoadmapIcon(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  content = content.replace(
    /className="w-12 h-12 bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 text-xl font-black shadow-lg"/g,
    'className="w-12 h-12 bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 text-xl font-black shadow-lg rounded-lg"'
  );

  fs.writeFileSync(filePath, content, 'utf8');
}

updateRoadmapIcon(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done updating roadmap icon');
