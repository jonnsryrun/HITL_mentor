const fs = require('fs');
const path = require('path');

function addBoldToColors(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  const colors = ['indigo', 'blue', 'emerald', 'purple', 'orange', 'rose', 'amber'];
  
  // We will use a regex to find className="..." and check if it has text-{color}-600
  // If it does, and doesn't have font-bold, font-semibold, or font-black, we add font-bold.
  
  content = content.replace(/className="([^"]+)"/g, (match, classNames) => {
    let hasColor = colors.some(c => classNames.includes(`text-${c}-600`) || classNames.includes(`text-${c}-500`) || classNames.includes(`text-${c}-700`));
    let hasWeight = classNames.includes('font-bold') || classNames.includes('font-semibold') || classNames.includes('font-black') || classNames.includes('font-extrabold');
    
    if (hasColor && !hasWeight) {
      return `className="${classNames} font-bold"`;
    }
    return match;
  });
  
  fs.writeFileSync(filePath, content, 'utf8');
}

addBoldToColors(path.join(__dirname, 'src/components/DashboardReport.tsx'));
addBoldToColors(path.join(__dirname, 'src/App.tsx'));
console.log('Done adding bold');
