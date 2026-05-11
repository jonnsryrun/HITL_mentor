const fs = require('fs');
const path = require('path');

function updateJobDetailsIcon(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  content = content.replace(
    /className="w-12 h-12 bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white text-xl font-black shadow-lg"/g,
    'className="w-12 h-12 bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white text-xl font-black shadow-lg rounded-lg"'
  );

  fs.writeFileSync(filePath, content, 'utf8');
}

updateJobDetailsIcon(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done updating job details icon');
