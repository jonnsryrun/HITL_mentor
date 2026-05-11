const fs = require('fs');
const path = require('path');

function makeFloatingSidebar(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Add Menu to lucide-react imports
  if (!content.includes('Menu,')) {
    content = content.replace(/import \{ /, 'import { Menu, ');
  }

  // 2. Add isNavOpen state
  if (!content.includes('isNavOpen')) {
    content = content.replace(
      /const \[activeSection, setActiveSection\] = useState<string>\('header'\);/,
      "const [activeSection, setActiveSection] = useState<string>('header');\n  const [isNavOpen, setIsNavOpen] = useState(false);"
    );
  }

  // 3. Replace the layout and sidebar with floating popup
  const oldSidebarRegex = /<div className="bg-\[#F9F9F9\] dark:bg-\[#000000\] text-slate-800 dark:text-slate-300 font-sans p-4 sm:p-8 rounded-xl w-full max-w-\[1600px\] mx-auto relative text-\[15px\] transition-colors duration-300 flex flex-col xl:flex-row gap-8 items-start">\s*\{\/\* Sidebar Navigation \*\/\}\s*<div className="hidden xl:block w-64 shrink-0 sticky top-8 max-h-\[calc\(100vh-4rem\)\] overflow-y-auto pr-2 print:hidden scrollbar-hide">[\s\S]*?<\/nav>\s*<\/div>\s*\{\/\* Main Content Area \*\/\}\s*<div className="flex-1 min-w-0 w-full space-y-16 sm:space-y-20">/;

  const newFloatingSidebar = `<div className="bg-[#F9F9F9] dark:bg-[#000000] text-slate-800 dark:text-slate-300 font-sans p-4 sm:p-8 rounded-xl w-full max-w-6xl mx-auto relative text-[15px] transition-colors duration-300 space-y-16 sm:space-y-20">
      
      {/* Floating Navigation Popup */}
      <div className="fixed bottom-8 right-8 z-50 print:hidden">
        {/* Popup Menu */}
        <div className={\`absolute bottom-20 right-0 w-64 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-xl border border-slate-200 dark:border-[#333333] rounded-2xl shadow-2xl p-4 transition-all duration-300 origin-bottom-right \${isNavOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}\`}>
          <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Contents</h3>
            <button onClick={() => setIsNavOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          <nav className="space-y-1 max-h-[60vh] overflow-y-auto scrollbar-hide pr-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              
              if (item.id === 'hard-skills' && !editableData.hardSkills) return null;
              if (item.id === 'soft-skills' && !editableData.softSkillsAndExperience) return null;
              if (item.id === 'swot' && !editableData.swotAnalysis) return null;
              if (item.id === 'selling-points' && !editableData.sellingPoints) return null;
              if (item.id === 'action-plan' && !editableData.expertActionPlan) return null;
              if (item.id === 'job-details' && !isJobsLoading && (!jobDetailsList || jobDetailsList.length === 0)) return null;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    scrollToSection(item.id);
                    setIsNavOpen(false);
                  }}
                  className={\`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 \${
                    isActive 
                      ? 'bg-slate-100 dark:bg-[#1A1A1A] text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200 dark:border-[#333333]' 
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#1A1A1A] hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                  }\`}
                >
                  <Icon className={\`w-4 h-4 \${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}\`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Floating Button */}
        <button
          onClick={() => setIsNavOpen(!isNavOpen)}
          className="w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-indigo-500/30"
        >
          {isNavOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>`;

  content = content.replace(oldSidebarRegex, newFloatingSidebar);

  // 4. Remove the extra closing divs at the end of the file
  content = content.replace(
    /      <\/div>\n     <\/div>\n    <\/div>\n   <\/div>\n  <\/div>\n <\/div>\n\);\n\};\n\nexport default DashboardReport;/,
    '      </div>\n     </div>\n    </div>\n   </div>\n  </div>\n );\n};\n\nexport default DashboardReport;'
  );

  fs.writeFileSync(filePath, content, 'utf8');
}

makeFloatingSidebar(path.join(__dirname, 'src/components/DashboardReport.tsx'));
console.log('Done making floating sidebar');
