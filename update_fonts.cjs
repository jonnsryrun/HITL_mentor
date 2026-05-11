const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Increase text-xs to text-[13px]
  content = content.replace(/text-xs/g, 'text-[13px]');
  
  // Increase text-sm to text-[15px]
  content = content.replace(/text-sm/g, 'text-[15px]');
  
  // Ensure leading-relaxed is used instead of leading-normal or leading-tight for paragraphs
  content = content.replace(/leading-tight/g, 'leading-relaxed');
  content = content.replace(/leading-normal/g, 'leading-relaxed');
  
  fs.writeFileSync(filePath, content, 'utf8');
}

replaceInFile(path.join(__dirname, 'src/components/DashboardReport.tsx'));
replaceInFile(path.join(__dirname, 'src/App.tsx'));
console.log('Done');
