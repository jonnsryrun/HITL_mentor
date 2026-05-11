const fs = require('fs');
const path = require('path');

function removeApiKeyModal(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  const regex = /  if \(needsApiKey && !isDemoMode\) \{\n    return \(\n      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">[\s\S]*?      <\/div>\n    \);\n  \}\n/;
  
  content = content.replace(regex, '');

  fs.writeFileSync(filePath, content, 'utf8');
}

removeApiKeyModal(path.join(__dirname, 'src/App.tsx'));
console.log('Done removing API key modal');
