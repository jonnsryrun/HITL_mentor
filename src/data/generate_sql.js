import fs from 'fs';

const rawData = fs.readFileSync('src/data/raw_jobs.txt', 'utf-8');
const lines = rawData.split('\n').filter(line => line.trim() !== '');

const inserts = [];

let currentDepth1 = null;
let currentDepth2 = null;

for (const line of lines) {
  const parts = line.split('\t');
  const id = parts[0].trim();
  const depth1 = parts[1] ? parts[1].trim() : '';
  const depth2 = parts[2] ? parts[2].trim() : '';
  const depth3 = parts[3] ? parts[3].trim() : '';

  if (id === '카테고리 ID' || id === '') continue;

  if (id.length === 2) {
    currentDepth1 = { id, name: depth1 };
  } else if (id.length === 3) {
    currentDepth2 = { id, name: depth2 };
    if (currentDepth1) {
      inserts.push(`('${id}', '${depth2.replace(/'/g, "''")}', '${currentDepth1.id}', '${currentDepth1.name.replace(/'/g, "''")}')`);
    }
  } else if (id.length === 4) {
    if (currentDepth2) {
      inserts.push(`('${id}', '${depth3.replace(/'/g, "''")}', '${currentDepth2.id}', '${currentDepth2.name.replace(/'/g, "''")}')`);
    }
  }
}

let sql = `INSERT INTO public.job_categories (id, name, parent_id, parent_name) VALUES \n`;
sql += inserts.join(',\n');
sql += `\nON CONFLICT (id) DO NOTHING;`;

fs.writeFileSync('seed_jobs.sql', sql);
console.log('Successfully generated seed_jobs.sql (' + inserts.length + ' rows)');
