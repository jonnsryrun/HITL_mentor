import fs from 'fs';

const rawData = fs.readFileSync('src/data/raw_jobs.txt', 'utf-8');
const lines = rawData.split('\n').filter(line => line.trim() !== '');

const categories = [];
let currentDepth1 = null;
let currentDepth2 = null;

for (const line of lines) {
  const parts = line.split('\t');
  const id = parts[0].trim();
  const depth1 = parts[1] ? parts[1].trim() : '';
  const depth2 = parts[2] ? parts[2].trim() : '';
  const depth3 = parts[3] ? parts[3].trim() : '';

  if (id === '카테고리 ID') continue;

  if (id.length === 2) {
    currentDepth1 = { id, name: depth1, children: [] };
    categories.push(currentDepth1);
  } else if (id.length === 3) {
    currentDepth2 = { id, name: depth2, children: [] };
    if (currentDepth1) {
      currentDepth1.children.push(currentDepth2);
    }
  } else if (id.length === 4) {
    const depth3Obj = { id, name: depth3 };
    if (currentDepth2) {
      currentDepth2.children.push(depth3Obj);
    }
  }
}

const tsContent = `export interface JobCategory {
  id: string;
  name: string;
  children?: JobCategory[];
}

export const JOB_CATEGORIES: JobCategory[] = ${JSON.stringify(categories, null, 2)};
`;

fs.writeFileSync('src/data/jobs.ts', tsContent);
console.log('Successfully generated src/data/jobs.ts');
