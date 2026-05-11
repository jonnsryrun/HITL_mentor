const https = require('https');

function testUrl(url) {
  return new Promise((resolve) => {
    const req = https.get(url, { timeout: 5000 }, (res) => {
      resolve(`Success: ${url} - Status: ${res.statusCode}`);
    });
    req.on('error', (e) => resolve(`Error: ${url} - ${e.message}`));
    req.on('timeout', () => {
      req.destroy();
      resolve(`Timeout: ${url}`);
    });
  });
}

async function run() {
  console.log(await testUrl('https://www.work24.go.kr/cm/openApi/call/wk/callOpenApiSvcInfo210L01.do'));
  console.log(await testUrl('https://openapi.work.go.kr/opi/opi/opia/wantedApi.do'));
}
run();
