const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Increase text-xs to text-sm
  content = content.replace(/text-xs/g, 'text-[14px]');
  
  // Increase text-sm to text-[15px]
  content = content.replace(/text-sm/g, 'text-[15px]');
  
  // Ensure leading-relaxed is used instead of leading-normal or leading-tight for paragraphs
  content = content.replace(/leading-tight/g, 'leading-relaxed');
  content = content.replace(/leading-normal/g, 'leading-relaxed');
  
  // Make sure important info is bold (font-bold or font-semibold)
  // We'll just ensure text-[15px] has font-medium or font-semibold where appropriate
  // Actually, let's just do the font size and line height first.
  
  fs.writeFileSync(filePath, content, 'utf8');
}

replaceInFile(path.join(__dirname, 'src/components/DashboardReport.tsx'));
replaceInFile(path.join(__dirname, 'src/App.tsx'));
console.log('Done');
