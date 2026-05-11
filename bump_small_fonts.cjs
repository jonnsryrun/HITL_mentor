const fs = require('fs');
const path = require('path');

function bumpSmallFonts(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Increase text-[11px] to text-[12px]
  content = content.replace(/text-\[11px\]/g, 'text-[12px]');
  
  // Increase text-[10px] to text-[11px]
  content = content.replace(/text-\[10px\]/g, 'text-[11px]');
  
  fs.writeFileSync(filePath, content, 'utf8');
}

bumpSmallFonts(path.join(__dirname, 'src/components/DashboardReport.tsx'));
bumpSmallFonts(path.join(__dirname, 'src/App.tsx'));
console.log('Done bumping small fonts');
