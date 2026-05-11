const fs = require('fs');
const path = require('path');

function updateNumbers(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  content = content.replace(
    /<div className="w-12 h-12 bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 text-xl font-black shadow-lg rounded-lg">02<\/div>/,
    '<div className="w-12 h-12 bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 text-xl font-black shadow-lg rounded-lg">01</div>'
  );

  content = content.replace(
    /<div className="w-12 h-12 bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white text-xl font-black shadow-lg rounded-lg">03-\{index \+ 1\}<\/div>/g,
    '<div className="w-12 h-12 bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center text-white text-xl font-black shadow-lg rounded-lg">02-{index + 1}</div>'
  );

  fs.writeFileSync(filePath, content, 'utf8');
}

updateNumbers(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done updating numbers');
