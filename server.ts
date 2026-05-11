import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Force override environment variables from .env file
dotenv.config({ override: true });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/jobs", async (req, res) => {
    try {
      const { education, region, keyword } = req.query;
      
      let worknetUrl = `https://www.work24.go.kr/cm/openApi/call/wk/callOpenApiSvcInfo210L01.do?authKey=e5fb5cfd-bf6a-4fd1-87f2-f378fb594a2d&callTp=L&returnType=XML&startPage=1&display=10`;
      
      if (education) worknetUrl += `&education=${education}`;
      if (region) worknetUrl += `&region=${region}`;
      if (keyword) worknetUrl += `&keyword=${encodeURIComponent(keyword as string)}`;

      console.log("Fetching Worknet API:", worknetUrl);

      const response = await fetch(worknetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/xml, text/xml, */*; q=0.01',
          'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        },
        signal: AbortSignal.timeout(5000)
      });
      
      if (!response.ok) {
        throw new Error(`Worknet API responded with status: ${response.status}`);
      }
      
      const xmlText = await response.text();
      res.setHeader('Content-Type', 'application/xml');
      res.send(xmlText);
    } catch (error) {
      // Fallback mock data when Worknet API blocks the server IP
      const mockXml = `<?xml version="1.0" encoding="UTF-8"?>
<wantedRoot>
  <total>2</total>
  <startPage>1</startPage>
  <display>10</display>
  <wanted>
    <wantedAuthNo>K120612403280001</wantedAuthNo>
    <company>테스트 기업(주)</company>
    <title>[모의 데이터] ${req.query.keyword || '웹 개발자'} 채용</title>
    <salTpNm>연봉</salTpNm>
    <sal>3500만원 ~ 4000만원</sal>
    <region>서울 강남구</region>
    <minEdubg>대졸(4년)</minEdubg>
    <career>신입/경력</career>
    <closeDt>2026-12-31</closeDt>
    <wantedInfoUrl>https://www.work.go.kr</wantedInfoUrl>
  </wanted>
  <wanted>
    <wantedAuthNo>K120612403280002</wantedAuthNo>
    <company>(주)샘플 컴퍼니</company>
    <title>[모의 데이터] ${req.query.keyword || '소프트웨어 엔지니어'} 모집</title>
    <salTpNm>월급</salTpNm>
    <sal>300만원 이상</sal>
    <region>경기 성남시</region>
    <minEdubg>학력무관</minEdubg>
    <career>경력 3년 이상</career>
    <closeDt>채용시까지</closeDt>
    <wantedInfoUrl>https://www.work.go.kr</wantedInfoUrl>
  </wanted>
</wantedRoot>`;
      res.setHeader('Content-Type', 'application/xml');
      res.send(mockXml);
    }
  });

  app.get("/api/job-search", async (req, res) => {
    try {
      const { keyword } = req.query;
      const url = `https://www.work24.go.kr/cm/openApi/call/wk/callOpenApiSvcInfo212D50.do?authKey=389a90da-c9e9-4b43-96c9-64845e070a75&returnType=XML&target=dJobCd&srchType=K&keyword=${encodeURIComponent(keyword as string)}`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/xml, text/xml, */*; q=0.01',
          'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        },
        signal: AbortSignal.timeout(5000)
      });
      if (!response.ok) throw new Error(`Worknet API responded with status: ${response.status}`);
      const xmlText = await response.text();
      res.setHeader('Content-Type', 'application/xml');
      res.send(xmlText);
    } catch (error) {
      const mockXml = `<?xml version="1.0" encoding="UTF-8"?>
<jobCdList>
  <jobCd>
    <jobCd>133200</jobCd>
    <jobNm>웹 개발자</jobNm>
  </jobCd>
  <jobCd>
    <jobCd>133100</jobCd>
    <jobNm>시스템 소프트웨어 개발자</jobNm>
  </jobCd>
</jobCdList>`;
      res.setHeader('Content-Type', 'application/xml');
      res.send(mockXml);
    }
  });

  app.get("/api/job-details", async (req, res) => {
    try {
      const { jobCd, jobCdSeq, dtlGb } = req.query;
      const seqParam = jobCdSeq ? `&jobCdSeq=${jobCdSeq}` : '';
      const dtlGbParam = dtlGb ? `&dtlGb=${dtlGb}` : '&dtlGb=1';
      const url = `https://www.work24.go.kr/cm/openApi/call/wk/callOpenApiSvcInfo212D01.do?authKey=389a90da-c9e9-4b43-96c9-64845e070a75&returnType=XML&target=JOBDTL&jobGb=1&jobCd=${jobCd}${seqParam}${dtlGbParam}`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/xml, text/xml, */*; q=0.01',
          'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        },
        signal: AbortSignal.timeout(5000)
      });
      if (!response.ok) throw new Error(`Worknet API responded with status: ${response.status}`);
      const xmlText = await response.text();
      res.setHeader('Content-Type', 'application/xml');
      res.send(xmlText);
    } catch (error) {
      const mockXml = `<?xml version="1.0" encoding="UTF-8"?>
<jobDtl>
  <jobNm>웹 개발자</jobNm>
  <summary>웹사이트 및 웹 애플리케이션을 설계, 개발, 유지보수하는 직무입니다.</summary>
  <similarJobNm>프론트엔드 개발자, 백엔드 개발자, 풀스택 개발자</similarJobNm>
  <characteristics>최신 기술 동향을 파악하고 지속적으로 학습하는 자세가 필요합니다.</characteristics>
  <workEnv>주로 사무실에서 컴퓨터를 사용하여 근무하며, 프로젝트 일정에 따라 야근이 발생할 수 있습니다.</workEnv>
  <way>컴퓨터 공학 등 관련 전공 지식이 필요하며, 포트폴리오를 통한 실무 능력 증명이 중요합니다.</way>
  <aptitude>논리적 사고력, 문제 해결 능력, 꼼꼼함, 팀워크</aptitude>
  <eduTrain>대학교(4년제) 졸업 이상의 학력이 요구되는 경우가 많으나, 실력 위주의 채용도 증가하고 있습니다.</eduTrain>
  <cert>정보처리기사, SQLD, AWS Certified Developer 등</cert>
</jobDtl>`;
      res.setHeader('Content-Type', 'application/xml');
      res.send(mockXml);
    }
  });

  app.get("/api/job-details-extra", async (req, res) => {
    try {
      const { jobCd, dtlGb } = req.query;
      const url = `https://www.work24.go.kr/cm/openApi/call/wk/callOpenApiSvcInfo212D04.do?authKey=389a90da-c9e9-4b43-96c9-64845e070a75&returnType=XML&target=JOBDTL&jobGb=1&jobCd=${jobCd}&dtlGb=${dtlGb}`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/xml, text/xml, */*; q=0.01',
          'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        },
        signal: AbortSignal.timeout(5000)
      });
      if (!response.ok) throw new Error(`Worknet API responded with status: ${response.status}`);
      const xmlText = await response.text();
      res.setHeader('Content-Type', 'application/xml');
      res.send(xmlText);
    } catch (error) {
      console.error(error);
      res.status(500).send('<error>internal server error</error>');
    }
  });

  app.post("/api/gemini", async (req, res) => {
    try {
      const { model, contents, config } = req.body;
      const apiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" 
        ? process.env.GEMINI_API_KEY 
        : "AIzaSyDh-6yMLKrQznhR4537jmV5He47uEwEAT8";
      
      const ai = new GoogleGenAI({ apiKey });
      
      let currentModel = model;
      let attempt = 0;
      const maxRetries = 3;
      let delayMs = 2000;
      let lastError: any;

      while (attempt <= maxRetries) {
        try {
          const response = await ai.models.generateContent({
            model: currentModel,
            contents,
            config,
          });
          
          return res.json({ text: response.text });
        } catch (error: any) {
          lastError = error;
          const errorMsg = error.message || JSON.stringify(error);
          
          if (errorMsg.includes("503") || errorMsg.includes("429") || errorMsg.includes("UNAVAILABLE") || errorMsg.includes("high demand")) {
            if (attempt < maxRetries) {
              console.warn(`[Server] Gemini API overloaded (attempt ${attempt + 1}/${maxRetries}) on model ${currentModel}. Retrying in ${delayMs}ms...`);
              
              if (attempt >= 0 && currentModel === "gemini-2.5-flash") {
                currentModel = "gemini-2.5-pro";
              } else if (attempt >= 1 && currentModel === "gemini-2.5-pro") {
                currentModel = "gemini-2.0-flash";
              }
              
              await new Promise(resolve => setTimeout(resolve, delayMs));
              delayMs *= 2;
              attempt++;
              continue;
            }
          }
          
          // If it's not a retryable error or we've exhausted retries, throw it
          throw error;
        }
      }
      
      throw lastError;
    } catch (error: any) {
      // Only log non-503 errors as errors, log 503s as warnings if all retries failed
      const errorMsg = error.message || JSON.stringify(error);
      if (errorMsg.includes("503") || errorMsg.includes("429") || errorMsg.includes("UNAVAILABLE")) {
        console.warn("Gemini API Proxy Warning: All retries failed due to high demand.", errorMsg);
      } else {
        console.error("Gemini API Proxy Error:", error);
      }
      res.status(500).json({ error: errorMsg || "Internal Server Error" });
    }
  });

  // Runtime config endpoint to provide API keys to frontend without rebuild
  app.get("/api/config", (req, res) => {
    // List of potential keys to check
    const potentialKeys = [
      process.env.GEMINI_API_KEY,
      process.env.API_KEY,
      process.env.NEXT_PUBLIC_GEMINI_API_KEY
    ];

    console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY);
    console.log("API_KEY:", process.env.API_KEY);
    console.log("NEXT_PUBLIC_GEMINI_API_KEY:", process.env.NEXT_PUBLIC_GEMINI_API_KEY);

    const placeholders = ["MY_GEMINI_API_KEY", "YOUR_API_KEY_HERE", "undefined", "null"];
    
    // Find the first key that exists and is not a placeholder
    const geminiKey = potentialKeys.find(key => key && !placeholders.includes(key)) || "";
    const hasValue = geminiKey.length > 0;

    // List of keys related to API/GEMINI to help user verify naming
    const envKeys = Object.keys(process.env).filter(k => 
      k.includes("KEY") || k.includes("API") || k.includes("GEMINI")
    );

    // Check if any of the keys are placeholders for better diagnostics
    const foundPlaceholder = potentialKeys.some(key => key && placeholders.includes(key));

    // Log masked key info for server-side debugging
    if (hasValue) {
      console.log(`[Config] Valid Gemini API Key found. Prefix: ${geminiKey.substring(0, 4)}..., Length: ${geminiKey.length}`);
    } else {
      console.log(`[Config] No valid Gemini API Key found. Found placeholder: ${foundPlaceholder}`);
    }

    res.json({
      geminiApiKey: hasValue ? geminiKey : "",
      availableKeys: envKeys,
      diagnostics: {
        keyFound: hasValue,
        hasPlaceholder: foundPlaceholder,
        length: geminiKey.length,
        rawKeys: {
          GEMINI_API_KEY: process.env.GEMINI_API_KEY,
          API_KEY: process.env.API_KEY,
          NEXT_PUBLIC_GEMINI_API_KEY: process.env.NEXT_PUBLIC_GEMINI_API_KEY
        }
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
