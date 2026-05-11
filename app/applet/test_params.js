const params = ['kecoCd', 'keco', 'jobEcd', 'dJobEcd', 'jobCd', 'kecoCode', 'keco_cd', 'keco_code', 'job_cd', 'job_code', 'job_class', 'job_type', 'empCd', 'empJobCd', 'dJobCd', 'dJobCdSeq', 'dJobNm', 'dJobEcdNm', 'jobEcdNm', 'jobEcd', 'jobEcdSeq', 'dJobEcdSeq', 'kecoEcd', 'kecoEcdSeq', 'jobDicCd', 'jobDicCdSeq', 'kecoCdSeq', 'jobCdSeq', 'jobDicSeq', 'jobDic', 'jobDicEcd', 'jobDicEcdSeq', 'dJobEcd', 'dJobEcdSeq', 'dJobCd', 'dJobCdSeq', 'dJobNm', 'dJobEcdNm', 'jobEcdNm', 'jobEcd', 'jobEcdSeq', 'dJobEcdSeq', 'kecoEcd', 'kecoEcdSeq'];
async function test() {
  for (const p of params) {
    const res = await fetch(`https://www.work24.go.kr/cm/openApi/call/wk/callOpenApiSvcInfo212D50.do?authKey=389a90da-c9e9-4b43-96c9-64845e070a75&returnType=XML&target=dJobCd&srchType=E&${p}=1333`);
    const text = await res.text();
    if (!text.includes('한국고용직업분류가 입력되지 않았습니다.')) {
      console.log(`Success with ${p}:`, text);
      return;
    }
  }
  console.log('None worked');
}
test();
