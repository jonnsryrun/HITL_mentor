import { XMLParser } from 'fast-xml-parser';

export interface JobDetails {
  jobCd: string;
  jobNm: string;
  jobSum: string;
  execJob?: string;
  way: string;
  sal: string;
  jobProspect: string;
  jobAbil: string;
  knowldg: string;
  jobChr: string;
  jobIntrst: string;
  jobVals: string;
  searchUrl?: string;
  detailsUrl?: string;
}

export async function fetchJobDetails(keyword: string, jobCode?: string): Promise<JobDetails | null> {
  if (!keyword && !jobCode) return null;

  try {
    let jobCd = jobCode || '';
    let jobCdSeq = '1'; // Default to 1 if we use direct jobCode
    let matchedKeyword = keyword;
    let searchUrl = '';
    const parser = new XMLParser();

    // If we don't have a valid K-code, we need to search for it
    if (!jobCd.startsWith('K')) {
      // Generate fallback keywords
      // e.g., "기획.마케팅 사무원" -> ["기획.마케팅 사무원", "마케팅 사무원", "기획 사무원"]
      const keywordsToTry = [keyword];
      
      // If keyword has special characters like . or · or /, try splitting
      const splitRegex = /[.·/]/;
      if (splitRegex.test(keyword)) {
        const parts = keyword.split(splitRegex).map(p => p.trim());
        if (parts.length > 1) {
          // Try the last part (e.g. "마케팅 사무원")
          keywordsToTry.push(parts[parts.length - 1]);
          
          // If the last part has a space (e.g. "마케팅 사무원"), try combining the first part with the second word
          // e.g. "기획" + " 사무원" -> "기획 사무원"
          const lastPartWords = parts[parts.length - 1].split(' ');
          if (lastPartWords.length > 1) {
            keywordsToTry.push(`${parts[0]} ${lastPartWords.slice(1).join(' ')}`);
          }
        }
      }

      for (const kw of keywordsToTry) {
        const normalizedKeyword = kw.replace(/\s+/g, '');
        searchUrl = `/api/job-search?keyword=${encodeURIComponent(normalizedKeyword)}`;
        const searchRes = await fetch(searchUrl);
        const searchXml = await searchRes.text();
        const searchJson = parser.parse(searchXml);

        if (searchJson.dJobsList && searchJson.dJobsList.dJobList) {
          const list = Array.isArray(searchJson.dJobsList.dJobList) ? searchJson.dJobsList.dJobList : [searchJson.dJobsList.dJobList];
          if (list.length > 0) {
            // Try to find an exact match or partial match in the search results first
            const bestMatch = list.find((j: any) => j.dJobNm.replace(/\s+/g, '') === normalizedKeyword) || 
                              list.find((j: any) => j.dJobNm.replace(/\s+/g, '').includes(normalizedKeyword)) || 
                              list[0];
            jobCd = bestMatch.dJobCd;
            jobCdSeq = bestMatch.dJobCdSeq;
            matchedKeyword = kw;
            break; // Found a match, stop trying fallbacks
          }
        }
      }
    }

    if (!jobCd) {
      return {
        jobCd: '',
        jobNm: keyword,
        jobSum: '해당 직무에 대한 상세 정보를 찾을 수 없습니다.',
        way: '정보 없음',
        sal: '정보 없음',
        jobProspect: '정보 없음',
        jobAbil: '정보 없음',
        knowldg: '정보 없음',
        jobChr: '정보 없음',
        jobIntrst: '정보 없음',
        jobVals: '정보 없음',
        searchUrl,
      };
    }

    // 2. Get job details using jobCd
    const detailsUrl = `/api/job-details?jobCd=${jobCd}&jobCdSeq=${jobCdSeq}`;
    const dtlRes = await fetch(detailsUrl);
    const dtlXml = await dtlRes.text();
    const dtlJson = parser.parse(dtlXml);

    let info = dtlJson.jobSum;
    let execJob = '';

    try {
      const execJobUrl = `/api/job-details?jobCd=${jobCd}&jobCdSeq=${jobCdSeq}&dtlGb=2`;
      const execJobRes = await fetch(execJobUrl);
      const execJobXml = await execJobRes.text();
      const execJobJson = parser.parse(execJobXml);
      if (execJobJson.jobsDo && execJobJson.jobsDo.execJob) {
        execJob = execJobJson.jobsDo.execJob;
      }
    } catch (e) {
      console.error('Error fetching execJob:', e);
    }

    // 3. If the response doesn't have full details but has a related job list, fetch the most relevant related job
    if (info && !info.jobSum && info.relJobList) {
      const relList = Array.isArray(info.relJobList) ? info.relJobList : [info.relJobList];
      if (relList.length > 0) {
        const matchedNormalized = matchedKeyword.replace(/\s+/g, '');
        // Find the best matching related job
        const bestRelMatch = relList.find((j: any) => j.jobNm.replace(/\s+/g, '') === matchedNormalized) ||
                             relList.find((j: any) => j.jobNm.replace(/\s+/g, '').includes(matchedNormalized)) ||
                             relList.find((j: any) => matchedNormalized.includes(j.jobNm.replace(/\s+/g, ''))) ||
                             relList[0];
                             
        const realJobCd = bestRelMatch.jobCd;
        const realDtlRes = await fetch(`/api/job-details?jobCd=${realJobCd}`);
        const realDtlXml = await realDtlRes.text();
        const realDtlJson = parser.parse(realDtlXml);
        if (realDtlJson.jobSum) {
          info = realDtlJson.jobSum;
        }
      }
    }

    if (info) {
      return {
        jobCd: info.jobCd || jobCd,
        jobNm: info.jobSmclNm || info.jobMdclNm || info.jobLrclNm || keyword,
        jobSum: info.jobSum || '',
        execJob: execJob || '',
        way: info.way || '',
        sal: info.sal || '',
        jobProspect: info.jobProspect || '',
        jobAbil: info.jobAbil || '',
        knowldg: info.knowldg || '',
        jobChr: info.jobChr || '',
        jobIntrst: info.jobIntrst || '',
        jobVals: info.jobVals || '',
        searchUrl,
        detailsUrl,
      };
    }
  } catch (error) {
    console.error('Error fetching job details:', error);
  }

  return null;
}
