export interface Recruitment {
  empSeqno: string;
  empWantedTitle: string;
  empBusiNm: string;
  coClcdNm: string;
  empWantedStdt: string;
  empWantedEndt: string;
  empWantedTypeNm: string;
  empWantedHomepgDetail: string;
  empWantedMobileUrl: string;
}

export const fetchRecruitments = async (jobsCd?: string): Promise<Recruitment[]> => {
  try {
    const match = jobsCd ? jobsCd.match(/[0-9]+/) : null;
    const cleanJobsCd = match ? match[0] : '';
    const jobsCdParam = cleanJobsCd ? `&jobsCd=${cleanJobsCd}` : '';
    const url = `https://www.work24.go.kr/cm/openApi/call/wk/callOpenApiSvcInfo210L21.do?authKey=e5fb5cfd-bf6a-4fd1-87f2-f378fb594a2d&callTp=L&returnType=XML&startPage=1&display=10${jobsCdParam}`;
    
    // Try primary proxy
    let xmlText = '';
    try {
      const proxyUrl1 = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
      const response1 = await fetch(proxyUrl1);
      if (response1.ok) {
        const data = await response1.json();
        if (data.contents) xmlText = data.contents;
      }
    } catch(e) {
      console.warn("Primary proxy failed, trying secondary...");
    }

    if (!xmlText) {
      // Secondary proxy
      const proxyUrl2 = `https://corsproxy.io/?${encodeURIComponent(url)}`;
      const response2 = await fetch(proxyUrl2);
      if (response2.ok) {
         xmlText = await response2.text();
      }
    }

    if (!xmlText) {
      throw new Error(`모든 프록시 서버를 통한 데이터 로드에 실패했습니다.`);
    }

    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    
    const items = xmlDoc.getElementsByTagName('dhsOpenEmpInfo');
    const recruitments: Recruitment[] = [];
    
    if (items.length === 0) {
      throw new Error(`해당 직무(${cleanJobsCd || '전체'})의 공채 정보를 찾을 수 없습니다. (검색 조건에 맞는 결과가 0건입니다)`);
    }

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        recruitments.push({
            empSeqno: item.getElementsByTagName('empSeqno')[0]?.textContent || '',
            empWantedTitle: item.getElementsByTagName('empWantedTitle')[0]?.textContent || '',
            empBusiNm: item.getElementsByTagName('empBusiNm')[0]?.textContent || '',
            coClcdNm: item.getElementsByTagName('coClcdNm')[0]?.textContent || '',
            empWantedStdt: item.getElementsByTagName('empWantedStdt')[0]?.textContent || '',
            empWantedEndt: item.getElementsByTagName('empWantedEndt')[0]?.textContent || '',
            empWantedTypeNm: item.getElementsByTagName('empWantedTypeNm')[0]?.textContent || '',
            empWantedHomepgDetail: item.getElementsByTagName('empWantedHomepgDetail')[0]?.textContent || '',
            empWantedMobileUrl: item.getElementsByTagName('empWantedMobileUrl')[0]?.textContent || '',
        });
    }
    
    return recruitments;
  } catch (error: any) {
    console.error('Failed to fetch recruitments:', error);
    throw error;
  }
};
