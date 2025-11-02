const pdfParse = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../config/logger');

class PDFParserService {
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('Either GEMINI_API_KEY or OPENAI_API_KEY must be set');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = 'gemini-pro';
  }

  async extractPDFText(pdfBuffer) {
    try {
      const data = await pdfParse(pdfBuffer);
      return data.text;
    } catch (error) {
      logger.error('PDF text extraction error:', error);
      throw new Error(`Failed to extract text from PDF: ${error.message}`);
    }
  }

  async parseCV(pdfBuffer) {
    try {
      // Extract text from PDF
      const pdfText = await this.extractPDFText(pdfBuffer);

      // Use Gemini to parse the CV and extract structured information
      const prompt = `You are an expert CV parser. Given the raw text from a CV, extract and structure the information into a JSON object.

Raw CV Text:
${pdfText}

Please extract and return a JSON object with the following structure:
{
  "personalInfo": {
    "fullName": "person's full name",
    "email": "email address if present",
    "phone": "phone number if present",
    "location": "location/address if present",
    "website": "portfolio/website URL if present",
    "summary": "professional summary if present"
  },
  "experience": [
    {
      "title": "job title",
      "company": "company name",
      "location": "location",
      "startDate": "YYYY-MM-DD format",
      "endDate": "YYYY-MM-DD format or null if current",
      "description": "job description/responsibilities",
      "isCurrent": true/false
    }
  ],
  "education": [
    {
      "school": "school/university name",
      "degree": "degree type (e.g., Bachelor, Master, PhD)",
      "field": "field of study",
      "startDate": "YYYY-MM-DD format",
      "endDate": "YYYY-MM-DD format",
      "location": "location"
    }
  ],
  "skills": [
    "skill1",
    "skill2"
  ],
  "languages": [
    {
      "name": "language name",
      "proficiency": "beginner/intermediate/advanced/fluent"
    }
  ],
  "certifications": [
    {
      "name": "certification name",
      "issuer": "issuing organization",
      "date": "YYYY-MM-DD format"
    }
  ],
  "projects": [
    {
      "name": "project name",
      "description": "project description",
      "technologies": ["tech1", "tech2"],
      "link": "project URL if available"
    }
  ]
}

Return ONLY valid JSON. Extract as much information as possible from the CV text.
If a field is not found or not applicable, use null or empty array as appropriate.`;

      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.generateContent({
        contents: [{
          role: 'user',
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4000,
        }
      });

      const response = result.response;
      const text = response.text();

      // Clean up the response - extract JSON if wrapped in markdown
      let jsonText = text.trim();
      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.slice(7);
      }
      if (jsonText.startsWith('```')) {
        jsonText = jsonText.slice(3);
      }
      if (jsonText.endsWith('```')) {
        jsonText = jsonText.slice(0, -3);
      }

      const parsedCV = JSON.parse(jsonText.trim());

      logger.info('CV parsed successfully from PDF');

      return parsedCV;
    } catch (error) {
      logger.error('CV parsing error:', error);
      throw new Error(`Failed to parse CV: ${error.message}`);
    }
  }

  async summarizeCV(pdfBuffer) {
    try {
      // Extract text from PDF
      const pdfText = await this.extractPDFText(pdfBuffer);

      // Use Gemini to summarize the CV
      const prompt = `You are an expert CV analyst. Given raw CV text, provide a concise summary highlighting:
1. Main professional role/career path
2. Key skills
3. Experience level
4. Education background
5. Notable achievements

Raw CV Text:
${pdfText}

Provide a professional summary in 2-3 paragraphs.`;

      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.generateContent({
        contents: [{
          role: 'user',
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1000,
        }
      });

      const response = result.response;
      const summary = response.text();

      logger.info('CV summarized successfully');

      return summary;
    } catch (error) {
      logger.error('CV summarization error:', error);
      throw new Error(`Failed to summarize CV: ${error.message}`);
    }
  }
}

module.exports = new PDFParserService();
