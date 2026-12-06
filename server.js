import express from "express";
import multer from "multer";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "2mb" }));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Memory storage for uploaded medical reports (PDF, PNG, JPG, TXT) up to 10 MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/webp",
      "text/plain"
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Unsupported file format. Please upload PDF, JPG, PNG, or TXT."));
  }
});

// Curated Pune Hospital Directory
const PUNE_HOSPITALS = [
  {
    id: "ruby-hall",
    name: "Ruby Hall Clinic",
    location: "Sassoon Road (Central Pune) & Hinjewadi (West Pune)",
    area: "Central Pune",
    accreditation: "NABH & NABL Accredited",
    type: "Private Tertiary Care",
    specialties: ["Cardiology", "Oncology", "Nephrology", "Neurology", "Organ Transplant", "Critical Care", "Hematology"],
    highlights: "Over 50 years of tertiary care; advanced Cath Labs, oncology unit, organ transplant & critical care."
  },
  {
    id: "deenanath",
    name: "Deenanath Mangeshkar Hospital & Research Center",
    location: "Erandwane, Pune",
    area: "Central Pune",
    accreditation: "Charitable Trust Hospital",
    type: "Charitable / Cost-Effective Tertiary",
    specialties: ["Oncology", "Cardiology", "Gastroenterology", "Neurology", "Urology", "General Medicine", "Robotic Surgery"],
    highlights: "Renowned ~800-bed non-profit hospital offering robotic surgery, advanced diagnostics & affordable specialist care."
  },
  {
    id: "sahyadri-deccan",
    name: "Sahyadri Super Speciality Hospital",
    location: "Deccan Gymkhana, Hadapsar, Nagar Road & Kothrud",
    area: "Central Pune",
    accreditation: "NABH Accredited",
    type: "Private Super-Speciality",
    specialties: ["Neurology", "Oncology", "Cardiology", "Nephrology", "Gastroenterology", "Orthopedics", "Liver Transplant"],
    highlights: "Major Maharashtra chain; known for neurosurgery, TOMO radiotherapy cancer care, cardiac surgery & transplants."
  },
  {
    id: "sancheti",
    name: "Sancheti Hospital",
    location: "Shivajinagar, Pune",
    area: "Central Pune",
    accreditation: "NABH Accredited",
    type: "Dedicated Specialty",
    specialties: ["Orthopedics", "Spine Surgery", "Joint Replacement", "Sports Medicine", "Trauma"],
    highlights: "Premier dedicated center for bone, joint replacement, spine disorders, and sports injury rehabilitation."
  },
  {
    id: "jehangir",
    name: "Jehangir Hospital",
    location: "Sassoon Road (Near Pune Railway Station)",
    area: "Central Pune",
    accreditation: "NABH Accredited",
    type: "Private Tertiary Care",
    specialties: ["Cardiology", "Obstetrics & Gynecology", "Gastroenterology", "Orthopedics", "General Medicine", "Endocrinology"],
    highlights: "Trusted multi-specialty hospital with strong cardiac, maternity, GI, and preventive health departments."
  },
  {
    id: "apollo-swargate",
    name: "Apollo Hospitals Pune",
    location: "Swargate, Pune",
    area: "Central Pune",
    accreditation: "Quaternary Care SMART Hospital",
    type: "Private Quaternary Care",
    specialties: ["Cardiology", "Neurology", "Critical Care", "Gastroenterology", "Pulmonology"],
    highlights: "400-bed SMART hospital featuring modern Cath Labs, 3D echocardiography, cardiac MRI & robotic surgery."
  },
  {
    id: "galaxy-care",
    name: "Galaxy Care Hospital",
    location: "Karve Road / Erandwane, Pune",
    area: "Central Pune",
    accreditation: "NABH Accredited",
    type: "Specialized Surgical & Oncology",
    specialties: ["Oncology", "Surgical Oncology", "Obstetrics & Gynecology", "Laparoscopic Surgery"],
    highlights: "Known for advanced minimally invasive & robotic cancer surgeries and gynecological oncology."
  },
  {
    id: "kem-pune",
    name: "KEM Hospital Pune",
    location: "Rasta Peth, Pune",
    area: "Central Pune",
    accreditation: "Charitable Trust Teaching Hospital",
    type: "Charitable / Cost-Effective Tertiary",
    specialties: ["Endocrinology", "Diabetology", "Nephrology", "Obstetrics & Gynecology", "Neurology", "General Medicine"],
    highlights: "550+ bed charitable trust hospital celebrated for diabetology, dialysis/nephrology & high-risk obstetrics."
  },
  {
    id: "manipal-baner",
    name: "Manipal Hospital, Baner",
    location: "Baner, Pune",
    area: "West Pune",
    accreditation: "NABH Accredited",
    type: "Private Multi-Speciality",
    specialties: ["Cardiology", "Neurology", "Oncology", "Nephrology", "Orthopedics", "Gastroenterology"],
    highlights: "Modern West Pune tertiary care hub serving Baner, Balewadi, Wakad & Hinjewadi with 24/7 emergency."
  },
  {
    id: "aims-aundh",
    name: "AIMS Multispeciality Hospital",
    location: "Parihar Chowk, Aundh, Pune",
    area: "West Pune",
    accreditation: "NABH Accredited",
    type: "Private Multi-Speciality",
    specialties: ["Cardiology", "Urology", "Orthopedics", "Obstetrics & Gynecology", "Neurology", "General Medicine"],
    highlights: "Patient-centric NABH hospital in Aundh with 24/7 ICU, urology, cardiology, and orthopedic care."
  },
  {
    id: "noble-hadapsar",
    name: "Noble Hospitals & Research Centre",
    location: "Magarpatta Road, Hadapsar, Pune",
    area: "East Pune",
    accreditation: "JCI & NABH Accredited",
    type: "Private Quaternary Care",
    specialties: ["Cardiology", "Oncology", "Critical Care", "Endocrinology", "Orthopedics", "General Medicine"],
    highlights: "JCI-accredited East Pune hospital offering cardiac sciences, breast & cancer care, and metabolic/diabetes clinics."
  },
  {
    id: "aditya-birla",
    name: "Aditya Birla Memorial Hospital",
    location: "Thergaon, Chinchwad (PCMC)",
    area: "PCMC",
    accreditation: "NABH & NABL Accredited",
    type: "Private Quaternary Care",
    specialties: ["Oncology", "Cardiology", "Neurology", "Gastroenterology", "Orthopedics", "Nephrology"],
    highlights: "Large PCMC multi-specialty center serving Pimpri-Chinchwad with comprehensive oncology and cardiac care."
  }
];

function matchHospitals(recommendedSpecialties = [], preferredArea = "All") {
  const normalizedSpecs = recommendedSpecialties.map((s) => s.toLowerCase());

  const scored = PUNE_HOSPITALS.map((hospital) => {
    let score = 0;
    const matchedSpecialties = [];

    for (const hSpec of hospital.specialties) {
      for (const reqSpec of normalizedSpecs) {
        if (
          hSpec.toLowerCase().includes(reqSpec) ||
          reqSpec.includes(hSpec.toLowerCase())
        ) {
          score += 10;
          if (!matchedSpecialties.includes(hSpec)) matchedSpecialties.push(hSpec);
        }
      }
    }

    if (preferredArea !== "All" && hospital.area === preferredArea) {
      score += 5;
    }

    return {
      ...hospital,
      matchScore: score,
      matchedSpecialties
    };
  });

  return scored
    .filter((h) => h.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 4);
}

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    reportTitle: { type: Type.STRING, description: "Short title describing the report type, e.g. Lipid Profile & HbA1c" },
    plainEnglishSummary: { type: Type.STRING, description: "Clear 3-4 sentence patient-friendly summary of the report findings." },
    urgencyLevel: { type: Type.STRING, enum: ["Routine", "Prompt Consultation", "Urgent / Emergency"] },
    urgencyReason: { type: Type.STRING, description: "Why this urgency level was assigned." },
    primarySpecialty: { type: Type.STRING, description: "Primary medical department needed (e.g., Cardiology, Endocrinology, Orthopedics, Oncology, Nephrology, Gastroenterology, Neurology, Hematology, General Medicine)." },
    secondarySpecialties: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Additional relevant departments if applicable."
    },
    biomarkers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          observedValue: { type: Type.STRING },
          referenceRange: { type: Type.STRING },
          status: { type: Type.STRING, enum: ["Normal", "Borderline", "Abnormal", "Critical"] },
          explanation: { type: Type.STRING }
        },
        required: ["name", "observedValue", "status", "explanation"]
      }
    },
    questionsForDoctor: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 practical questions the patient can ask the specialist."
    }
  },
  required: ["reportTitle", "plainEnglishSummary", "urgencyLevel", "primarySpecialty", "biomarkers", "questionsForDoctor"]
};

app.post("/api/analyze", upload.single("reportFile"), async (req, res) => {
  try {
    const reportText = (req.body.reportText || "").trim();
    const preferredArea = req.body.preferredArea || "All";

    if (!req.file && !reportText) {
      return res.status(400).json({ error: "Please upload a report file or paste report text." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(501).json({
        error: "GEMINI_API_KEY not configured on server. Switch to Offline Demo Engine in the UI or configure .env."
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const systemInstruction = `You are a careful clinical health report summarization assistant.
Analyze the provided lab report, imaging summary, or clinical document.
1. Summarize findings accurately in simple, reassuring, non-alarmist language.
2. Extract key test parameters/observations, their values, reference ranges (if present), and status.
3. Recommend the most appropriate medical specialty (choose standard specialties like Cardiology, Endocrinology, Diabetology, Orthopedics, Spine Surgery, Oncology, Nephrology, Gastroenterology, Neurology, Urology, Pulmonology, Obstetrics & Gynecology, Hematology, or General Medicine).
4. NEVER prescribe medications or give a definitive diagnosis; remind the user to consult a qualified physician.`;

    const contents = [];

    if (req.file) {
      if (req.file.mimetype === "text/plain") {
        contents.push(`Health Report Text:\n${req.file.buffer.toString("utf-8")}`);
      } else {
        contents.push({
          inlineData: {
            data: req.file.buffer.toString("base64"),
            mimeType: req.file.mimetype
          }
        });
      }
    }

    if (reportText) {
      contents.push(`Additional pasted report content:\n${reportText}`);
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.2
      }
    });

    const parsed = JSON.parse(response.text);
    const specialtiesToMatch = [
      parsed.primarySpecialty,
      ...(parsed.secondarySpecialties || [])
    ];

    const recommendedHospitals = matchHospitals(specialtiesToMatch, preferredArea);

    res.json({
      source: "gemini-ai",
      analysis: parsed,
      recommendedHospitals
    });
  } catch (err) {
    console.error("Analysis Error:", err);
    res.status(500).json({ error: err.message || "Failed to analyze health report." });
  }
});

app.get("/api/hospitals", (_req, res) => {
  res.json(PUNE_HOSPITALS);
});

app.listen(PORT, () => {
  console.log(`PuneCare Health Report Analyzer running at http://localhost:${PORT}`);
});