const fs = require('fs');
const path = require('path');

function cleanUpShadowsAndBorders(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Remove any remaining shadow-[...]
  content = content.replace(/shadow-\[.*?\]/g, '');
  
  // Make sure all cards have dark:bg-[#111111] instead of dark:bg-slate-900
  content = content.replace(/bg-white dark:bg-slate-900/g, 'bg-white dark:bg-[#111111]');
  
  // Update the main container background to be slightly off-white and dark to be pure black
  content = content.replace(/bg-\[#FAFAFA\] dark:bg-\[#111111\]/g, 'bg-[#F9F9F9] dark:bg-[#000000]');

  // Remove any remaining border-2 and replace with border
  content = content.replace(/border-2/g, 'border');

  // Fix double spaces
  content = content.replace(/  /g, ' ');

  fs.writeFileSync(filePath, content, 'utf8');
}

cleanUpShadowsAndBorders(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done cleaning up shadows and borders');
