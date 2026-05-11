const https = require('https');

function testUrl(url) {
  return new Promise((resolve) => {
    const req = https.get(url, { timeout: 10000 }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(`Success: ${url} - Status: ${res.statusCode} - Data length: ${data.length}`));
    });
    req.on('error', (e) => resolve(`Error: ${url} - ${e.message}`));
    req.on('timeout', () => {
      req.destroy();
      resolve(`Timeout: ${url}`);
    });
  });
}

async function run() {
  const targetUrl = encodeURIComponent('https://www.work24.go.kr/cm/openApi/call/wk/callOpenApiSvcInfo210L01.do?authKey=e5fb5cfd-bf6a-4fd1-87f2-f378fb594a2d&callTp=L&returnType=XML&startPage=1&display=10');
  
  console.log(await testUrl(`https://api.allorigins.win/raw?url=${targetUrl}`));
  console.log(await testUrl(`https://corsproxy.io/?${targetUrl}`));
}
run();
