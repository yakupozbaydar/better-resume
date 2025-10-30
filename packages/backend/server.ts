// test change
// test-2
// test-3
// test-4
// test-5
// test-6
// test-7
// test-8
// test-9
import express from "express";
import cors from "cors";
import admin from "firebase-admin";
import { v4 as uuidv4 } from "uuid";
// Import only what we need directly from shared
import { GenerationRequest } from "../shared/src/schemas";
import { GenerationStatus, LogoGenerationResponse } from "@hexa-ai/shared/src/schemas";

// Loglama yardımcı fonksiyonları
const logRequest = (req: express.Request) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  console.log('Request Body:', JSON.stringify(req.body, null, 2));
  console.log('Query Params:', JSON.stringify(req.query, null, 2));
};

const logResponse = (res: express.Response, data: any) => {
  console.log(`[${new Date().toISOString()}] Response:`, JSON.stringify(data, null, 2));
};

const logError = (error: any, context: string) => {
  console.error(`[${new Date().toISOString()}] Error in ${context}:`, error);
  if (error.stack) {
    console.error('Stack trace:', error.stack);
  }
};

const serviceAccountBase64Encoded = `ewogICJ0eXBlIjogInNlcnZpY2VfYWNjb3VudCIsCiAgInByb2plY3RfaWQiOiAiaGV4YS1haS03MjBiMiIsCiAgInByaXZhdGVfa2V5X2lkIjogIjk1M2VlYWVjYmNkOTVjOTE1ZWM1MzliYjZiYWZjZWMwYWE0NWI1MjEiLAogICJwcml2YXRlX2tleSI6ICItLS0tLUJFR0lOIFBSSVZBVEUgS0VZLS0tLS1cbk1JSUV2Z0lCQURBTkJna3Foa2lHOXcwQkFRRUZBQVNDQktnd2dnU2tBZ0VBQW9JQkFRRGoxWGR4SVVORGlBcUpcbnFFeHJ2Q3NJNlh6ZzNmcnp1aE5JNFduQVZjMTZ1UlBlcThYZ0s5T1d4aUI2L0tpMkYvMFpsR1ZjdHdpalJGWC9cbjZqRzFwckNNZ2l1c3NwZDZOYzJ6Y3QxTm5meFo3eFF5TEVRcjlHMkdPQlkwc2tSS2FQNEI2Rmd1aU16WWVtRjZcbkhNQTM3VlRoOHhMNGV5ck14UW1OTXhlTE9xRWtKSjR4RU1IZklSK08yY2JzVm5WaytpZmc4OEdHWWs2aTF1dWhcbk9zeFhxSENUUTBSOVpkL20zcnpJNXVIOFl4S0plYmtRaGdZejcwTFJBTUx2d0R3OG5IeklHbkFUbnNyckhwRDZcbkQyYlhiZ3QwRi94ZkNHTVh2THNxU1h4QW1URTl6UlpqRDFndlhId0Z6N2VNenVJYU42VnJLQThmZG1rS0ttVzZcbkJSYnllcU9EQWdNQkFBRUNnZ0VBSWRtUVltMkh1ZHZYZlBaVlRGaHJxR3BRVkhTR21YbVc3ZWdYdHl6SVY2aHhcbnpFNkhHclJJUG9sM1ArNlQvbUg0QjdubGlXM2tTYVdZaFdvOU1uanVtQ0dxN1lDblF0QUZuTmkvQ280amRSVXhcblVmY0R0ZWdkOGFnWm5JQ3o1cjVNcHVubldCcVpITHlxQ09PR3A0aUthUHVkWU8ranYwS3pGWmgyc2dmbTh5QjVcbjE1QWQ3S3RrbUZ6RzYzWmZ4cTVmYlJxeDE3OVh3K2xhQlFJZ0hHRCtEWmY5KzFSU0hEVW5tU1BhaEJ5MldRaE5cbldQOTBndkJJSDJZdm9lWk4vODRiYkp5Q2JkTmxSS2JGRHF2dE5Pd3E2bHQyZlA3WUFIZXdjTndJbERjODNHR2VcbmJrU1JsRTYwMG9xdCtaVGtKMEQwbnp3QlY4Q3VMQnp2SExHdUtSTkpnUUtCZ1FENVVvRktYQ3JrYVFabmFQNXJcbnB5N2F1cHQrcVB5MGhZbmlqOTZOUVRWRUh6RkYxamVGaUZvTnpQSnhNRmZGdnc2blpFd1E1Ly9xdFloV1U2SERcblEwNEtIUjM0VFpESnBqbzlrWE1IU3hyTW1kbnM4VHhFaCtNeFQyelMxQUQyZUZ0YjQ1QlpEVTJ0OERhUHdSSlhcbk9KU2J2Kzk4a1prTVA1d0hMUkpPWUxPUFF3S0JnUURwNzUvcG1JbnQ5bUxXbExCRUZLaEFoSEJSdS9NQ3BJUE5cblp5di9tMW05Q29KRlBMZ09YM3Z1L3dUaHZ2OWd1ZkZVWGNjaFJacW9ZaSt6aEFMcitFYzg3NERsbkU3My9Lc1NcbkZzck9vakNZL2YwbWxHSnRnY3E5SXBsUlhoWXA1dlFJc1J1cjVjT1U2NUpBNWJkS2l0aUxUcHNmdnVYTjB0eUhcbko0VjNwcGEyd1FLQmdRRFROK3RpZEx5OXJxQUhRWEt3L3Z4NXZ6ZDJVWEZzK2VpN2NNakpBR0pBNlBBVVN3dlVcbmE1Um5OcVo1Nzh1Y01tVVd1S2ljZGY5Zjl4U2VsZEZvRy8va0g1REJSKzBPZUczRXRSRXZMNWh2bHpPQlFVbWVcbmdVU2ZCTHViekpGWVBOU2cveVBOM2JCZVdDL1JEMjhiUjByV3UvOEdtRTZCaXU0RFFsTE01YTJaQXdLQmdBT0hcbnZ6VUtQVUtmRGp6SXY2UTNYNWFocVFSQ3Z0Y1NYbjdTQ01MeHVEZjNHYUlyMldjMkg2dXFvNHM0azZnRkJsUk1cbm1mMnhqRFR3VG1INkl3VW1tUVNkWktlU1pVcXV3SElrYitrUVg0VmZoOXQyTDhvUlJGcjRVN0g3cG4vNVlVTmtcblVOT1dRdzVUUThEQTlyUWtSa0pMN0dGZFF5Q0pCeFR2RHIrUWZ3UEJBb0dCQUxFN3k4QUNwWmhrYWhCMDFOdjdcbm5QY0JoanJsSVVLOGhsSjUzMGEvSWFjQmlHdkhkbm94SWhHS2JhRkxmOWNWdmhPYmhZK21Yd2dsaFdJRVZBQ2dcbmhHUStGb0hyVmRkN0c4YVJ1aWt2S3FqZWRQQXU4ZzB6dkw5NkM3RzRPWmh1NkN2ZzYycVlTMjBVNUtkZGJDc1NcbjZ0STlMcFFKZ005bXcvTnpvU25saUlaUVxuLS0tLS1FTkQgUFJJVkFURSBLRVktLS0tLVxuIiwKICAiY2xpZW50X2VtYWlsIjogImZpcmViYXNlLWFkbWluc2RrLWZic3ZjQGhleGEtYWktNzIwYjIuaWFtLmdzZXJ2aWNlYWNjb3VudC5jb20iLAogICJjbGllbnRfaWQiOiAiMTE3NTg4MjUwNzY1MTcxNTQ3NjY3IiwKICAiYXV0aF91cmkiOiAiaHR0cHM6Ly9hY2NvdW50cy5nb29nbGUuY29tL28vb2F1dGgyL2F1dGgiLAogICJ0b2tlbl91cmkiOiAiaHR0cHM6Ly9vYXV0aDIuZ29vZ2xlYXBpcy5jb20vdG9rZW4iLAogICJhdXRoX3Byb3ZpZGVyX3g1MDlfY2VydF91cmwiOiAiaHR0cHM6Ly93d3cuZ29vZ2xlYXBpcy5jb20vb2F1dGgyL3YxL2NlcnRzIiwKICAiY2xpZW50X3g1MDlfY2VydF91cmwiOiAiaHR0cHM6Ly93d3cuZ29vZ2xlYXBpcy5jb20vcm9ib3QvdjEvbWV0YWRhdGEveDUwOS9maXJlYmFzZS1hZG1pbnNkay1mYnN2YyU0MGhleGEtYWktNzIwYjIuaWFtLmdzZXJ2aWNlYWNjb3VudC5jb20iLAogICJ1bml2ZXJzZV9kb21haW4iOiAiZ29vZ2xlYXBpcy5jb20iCn0=`

const serviceAccount = JSON.parse(Buffer.from(serviceAccountBase64Encoded, 'base64').toString('utf8'));

// Firebase başlatma
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount)
});

const db = admin.firestore();
const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  logRequest(req);
  next();
});

// Custom function to validate and fix the request
function validateAndFixRequest(req: any): GenerationRequest {
  if (!req || typeof req !== 'object') {
    throw new Error('Invalid request data');
  }
  
  if (!req.prompt || typeof req.prompt !== 'string') {
    throw new Error('Prompt is required and must be a string');
  }
  
  // Ensure style is always a string
  return {
    prompt: req.prompt,
    style: req.style || 'none' // Default to 'none' if undefined
  };
}

/**
 * Logo üretim isteği başlatma
 */
app.post("/generate_logo", async (req, res) => {
  try {
    // Use custom validation function
    const validatedRequest = validateAndFixRequest(req.body);
    
    const { prompt, style } = validatedRequest;
    
    const generationId = uuidv4();
    console.log(`[${new Date().toISOString()}] Starting new generation with ID: ${generationId}`);
    
    // Firestore'a kaydet
    const firestoreData = {
      prompt,
      style,
      status: "processing",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      input: {
        prompt,
        style
      }
    };
    
    console.log(`[${new Date().toISOString()}] Saving to Firestore:`, JSON.stringify(firestoreData, null, 2));
    
    await db.collection("logoGenerations").doc(generationId).set(firestoreData);
    
    // Simülasyonu başlat
    simulateLogoGeneration(generationId).catch(error => {
      logError(error, 'simulateLogoGeneration');
    });
    
    const response: LogoGenerationResponse = {
      generationId,
      status: "success",
    };
    
    logResponse(res, response);
    res.status(200).json(response);
  } catch (error) {
    logError(error, 'generate_logo');
    res.status(500).json({
      status: "error",
      message: "Logo üretimi sırasında bir hata oluştu",
    });
  }
});

/**
 * Logo üretim durumunu sorgulama
 */
app.get("/get_generation_status", async (req, res) => {
  try {
    const { generationId } = req.query;
    
    if (!generationId || typeof generationId !== 'string') {
      logError(new Error('Invalid generationId'), 'get_generation_status');
      return res.status(400).json({
        status: "error",
        message: "generationId parametresi gereklidir",
      });
    }
    
    console.log(`[${new Date().toISOString()}] Checking status for generation: ${generationId}`);
    
    // Firestore'dan generation kaydını al
    const generationDoc = await db.collection("logoGenerations").doc(generationId).get();
    
    if (!generationDoc.exists) {
      console.log(`[${new Date().toISOString()}] Generation not found: ${generationId}`);
      return res.status(404).json({
        status: "error",
        message: "Logo üretimi bulunamadı",
      });
    }
    
    const generationData = generationDoc.data();
    
    if (!generationData) {
      logError(new Error('No data found in document'), 'get_generation_status');
      return res.status(500).json({
        status: "error",
        message: "Veri bulunamadı",
      });
    }
    
    console.log(`[${new Date().toISOString()}] Generation data:`, JSON.stringify(generationData, null, 2));
    
    if (generationData.status === "done" && generationData.result) {
      // İşlem tamamlandı
      const response: GenerationStatus = {
        status: "done",
        result: {
          imageUrl: `https://picsum.photos/seed/${generationId}/300/300`,
          completedAt: new Date().toISOString(),
          input: generationData.input
        },
        input: generationData.input
      };
      logResponse(res, response);
      return res.status(200).json(response);
    } else {
      // İşlem devam ediyor
      const response: GenerationStatus = {
        status: "processing",
        input: generationData.input
      };
      logResponse(res, response);
      return res.status(200).json(response);
    }
  } catch (error) {
    logError(error, 'get_generation_status');
    res.status(500).json({
      status: "error",
      message: "Durum sorgusu sırasında bir hata oluştu",
    });
  }
});

/**
 * Logo üretim durumunu güncelleme
 */
app.post("/update_generation_status", async (req, res) => {
  try {
    const { generationId, status, result } = req.body;
    
    if (!generationId || typeof generationId !== 'string') {
      logError(new Error('Invalid generationId'), 'update_generation_status');
      return res.status(400).json({
        status: "error",
        message: "generationId parametresi gereklidir",
      });
    }
    
    console.log(`[${new Date().toISOString()}] Updating status for generation: ${generationId}`);
    
    // Firestore'dan generation kaydını al
    const generationDoc = await db.collection("logoGenerations").doc(generationId).get();
    
    if (!generationDoc.exists) {
      console.log(`[${new Date().toISOString()}] Generation not found: ${generationId}`);
      return res.status(404).json({
        status: "error",
        message: "Logo üretimi bulunamadı",
      });
    }
    
    // Durumu güncelle
    const updateData: any = {
      status,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    if (status === "done" && result) {
      updateData.result = {
        ...result,
        completedAt: new Date().toISOString()
      };
    }
    
    console.log(`[${new Date().toISOString()}] Updating Firestore with:`, JSON.stringify(updateData, null, 2));
    
    await db.collection("logoGenerations").doc(generationId).update(updateData);
    
    const response = {
      status: "success",
      message: "Logo üretim durumu güncellendi"
    };
    
    logResponse(res, response);
    res.status(200).json(response);
  } catch (error) {
    logError(error, 'update_generation_status');
    res.status(500).json({
      status: "error",
      message: "Durum güncellenirken bir hata oluştu",
    });
  }
});

app.get("/generate_random_prompt", async (req, res) => {
  const prompt = await generateRandomPrompt();
  res.status(200).json({ prompt });
});

const generateRandomPrompt = async () => {
  const prompts = [
    "Generate a logo for a company that makes organic skincare products",
    "Create a logo for a company that makes sustainable fashion",
    "Design a logo for a company that makes eco-friendly home decor",
    "Generate a logo for a company that makes organic skincare products",
    "Create a logo for a company that makes sustainable fashion",
    "Design a logo for a company that makes eco-friendly home decor",
    "Generate a logo for a company that makes organic skincare products",
    "Generate a sign for a company that makes organic skincare products",
    "Generate a sign for a business man named John Doe",
    "Generate a sign for a business woman named Jane Smith",
  ];

  return prompts[Math.floor(Math.random() * prompts.length)];
};

// Simüle edilmiş logo üretim işlemi
const simulateLogoGeneration = async (generationId: string) => {
  try {
    console.log(`[${new Date().toISOString()}] Starting simulation for generation: ${generationId}`);
    
    // 30-60 saniye arası rastgele bekle
    const waitTime = Math.floor(Math.random() * (60000 - 30000) + 30000);
    await new Promise(resolve => setTimeout(resolve, waitTime));
    
    // Durumu güncelle
    const updateData = {
      status: "done",
      result: {
        imageUrl: `https://picsum.photos/seed/${generationId}/300/300`,
        completedAt: new Date().toISOString()
      }
    };
    
    console.log(`[${new Date().toISOString()}] Simulating completion with:`, JSON.stringify(updateData, null, 2));
    
    await db.collection("logoGenerations").doc(generationId).update({
      ...updateData,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    console.log(`[${new Date().toISOString()}] Simulation completed for generation: ${generationId}`);
  } catch (error) {
    logError(error, 'simulateLogoGeneration');
    
    // Hata durumunda status'u güncelle
    await db.collection("logoGenerations").doc(generationId).update({
      status: "error",
      error: error instanceof Error ? error.message : "Bilinmeyen hata",
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
  }
};

// Sunucuyu başlat
app.listen(PORT, () => {
  console.log(`[${new Date().toISOString()}] Server running on port ${PORT}`);
}).on('error', (err) => {
  logError(err, 'server_startup');
}); 