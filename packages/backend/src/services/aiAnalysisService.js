const OpenAI = require('openai');
const logger = require('../config/logger');

class AIAnalysisService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.model = process.env.OPENAI_MODEL || 'gpt-4-turbo-preview';
  }

  async analyzeJobListing(jobData) {
    try {
      const prompt = `Analyze the following job listing and extract structured information:

Title: ${jobData.title}
Company: ${jobData.company}
Location: ${jobData.location}
Description: ${jobData.description}

Please extract and return a JSON object with the following structure:
{
  "summary": "Brief 2-3 sentence summary of the role",
  "requirements": ["list of requirements"],
  "responsibilities": ["list of responsibilities"],
  "skills_required": ["list of technical and soft skills"],
  "experience_level": "entry/junior/mid/senior/lead",
  "education_required": "education requirement",
  "keywords": ["important keywords for ATS"],
  "key_qualifications": ["top 5 must-have qualifications"],
  "nice_to_have": ["optional qualifications"],
  "benefits": ["mentioned benefits"],
  "company_culture_indicators": ["culture/value indicators"]
}

Return ONLY valid JSON, no additional text.`;

      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert HR analyst specializing in job listing analysis. Always respond with valid JSON only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      });

      const analysis = JSON.parse(completion.choices[0].message.content);
      
      logger.info('Job listing analyzed successfully', { 
        title: jobData.title,
        skillsCount: analysis.skills_required?.length 
      });

      return analysis;
    } catch (error) {
      logger.error('AI analysis error:', error);
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }

  async generateCVSuggestions(userCV, jobAnalysis) {
    try {
      const prompt = `You are a professional CV optimization expert. Given a user's CV and a job analysis, provide specific suggestions to optimize the CV for this job.

User CV:
${JSON.stringify(userCV, null, 2)}

Job Analysis:
${JSON.stringify(jobAnalysis, null, 2)}

Provide optimization suggestions in the following JSON format:
{
  "match_score": 0-100,
  "overall_assessment": "brief overall assessment",
  "strengths": ["matching strengths"],
  "gaps": ["missing skills or experiences"],
  "suggestions": {
    "summary": "suggested summary tailored for this role",
    "experience_highlights": ["which experiences to emphasize"],
    "skills_to_add": ["skills to add or emphasize"],
    "keywords_to_include": ["ATS keywords to include"],
    "sections_to_modify": [
      {
        "section": "section name",
        "suggestion": "specific modification suggestion"
      }
    ]
  },
  "recommended_changes": [
    {
      "priority": "high/medium/low",
      "change": "specific change to make",
      "reason": "why this change matters"
    }
  ]
}

Return ONLY valid JSON.`;

      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert CV optimizer. Provide specific, actionable suggestions. Always respond with valid JSON only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.4,
        max_tokens: 2500,
      });

      const suggestions = JSON.parse(completion.choices[0].message.content);
      
      logger.info('CV suggestions generated', { 
        matchScore: suggestions.match_score 
      });

      return suggestions;
    } catch (error) {
      logger.error('CV suggestion generation error:', error);
      throw new Error(`Failed to generate suggestions: ${error.message}`);
    }
  }

  async optimizeCV(userCV, jobAnalysis, suggestions) {
    try {
      const prompt = `You are an expert CV writer. Given a user's CV, job requirements, and optimization suggestions, create an optimized version of the CV.

User CV:
${JSON.stringify(userCV, null, 2)}

Job Requirements:
${JSON.stringify(jobAnalysis, null, 2)}

Optimization Suggestions:
${JSON.stringify(suggestions, null, 2)}

Create an optimized CV that:
1. Maintains all factual information from the original CV
2. Emphasizes relevant experience and skills
3. Uses keywords from the job posting
4. Tailors the summary/objective for this specific role
5. Reorders sections to highlight most relevant information
6. Uses strong action verbs
7. Quantifies achievements where possible

Return the optimized CV in the same JSON structure as the input CV, but with optimized content.
Include a new field "optimization_notes" explaining what was changed.

Return ONLY valid JSON.`;

      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert CV optimizer. Maintain factual accuracy while optimizing presentation. Always respond with valid JSON only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.5,
        max_tokens: 3000,
      });

      const optimizedCV = JSON.parse(completion.choices[0].message.content);
      
      logger.info('CV optimized successfully');

      return optimizedCV;
    } catch (error) {
      logger.error('CV optimization error:', error);
      throw new Error(`Failed to optimize CV: ${error.message}`);
    }
  }

  async calculateMatchScore(userCV, jobAnalysis) {
    try {
      // Extract skills from CV
      const cvSkills = new Set([
        ...(userCV.skills || []).map(s => s.toLowerCase()),
        // Extract skills from experience descriptions
        ...(userCV.experience || []).flatMap(exp => {
          const skills = exp.description?.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || [];
          return skills.map(s => s.toLowerCase());
        }),
      ]);

      // Required skills from job
      const requiredSkills = (jobAnalysis.skills_required || []).map(s => s.toLowerCase());
      const keyQualifications = (jobAnalysis.key_qualifications || []).map(q => q.toLowerCase());

      // Calculate matches
      const matchedSkills = requiredSkills.filter(skill => 
        Array.from(cvSkills).some(cvSkill => 
          cvSkill.includes(skill) || skill.includes(cvSkill)
        )
      );

      const skillMatch = requiredSkills.length > 0 
        ? (matchedSkills.length / requiredSkills.length) * 100 
        : 50;

      // Experience level match
      let experienceMatch = 50;
      const cvYearsOfExperience = this.calculateYearsOfExperience(userCV.experience || []);
      const requiredLevel = jobAnalysis.experience_level?.toLowerCase();

      if (requiredLevel) {
        if (requiredLevel.includes('entry') && cvYearsOfExperience >= 0) experienceMatch = 100;
        else if (requiredLevel.includes('junior') && cvYearsOfExperience >= 1) experienceMatch = 100;
        else if (requiredLevel.includes('mid') && cvYearsOfExperience >= 3) experienceMatch = 100;
        else if (requiredLevel.includes('senior') && cvYearsOfExperience >= 5) experienceMatch = 100;
        else if (requiredLevel.includes('lead') && cvYearsOfExperience >= 8) experienceMatch = 100;
        else experienceMatch = Math.max(30, 100 - (Math.abs(cvYearsOfExperience - this.getRequiredYears(requiredLevel)) * 10));
      }

      // Education match
      let educationMatch = 50;
      const cvEducation = userCV.education?.[0]?.degree?.toLowerCase() || '';
      const requiredEducation = jobAnalysis.education_required?.toLowerCase() || '';

      if (requiredEducation.includes('phd') && cvEducation.includes('phd')) educationMatch = 100;
      else if (requiredEducation.includes('master') && (cvEducation.includes('master') || cvEducation.includes('phd'))) educationMatch = 100;
      else if (requiredEducation.includes('bachelor') && (cvEducation.includes('bachelor') || cvEducation.includes('master') || cvEducation.includes('phd'))) educationMatch = 100;
      else if (!requiredEducation) educationMatch = 100;

      // Weighted average
      const matchScore = Math.round(
        (skillMatch * 0.5) + 
        (experienceMatch * 0.3) + 
        (educationMatch * 0.2)
      );

      return {
        overall: matchScore,
        breakdown: {
          skills: Math.round(skillMatch),
          experience: Math.round(experienceMatch),
          education: Math.round(educationMatch),
        },
        matched_skills: matchedSkills,
        missing_skills: requiredSkills.filter(s => !matchedSkills.includes(s)),
      };
    } catch (error) {
      logger.error('Match score calculation error:', error);
      return {
        overall: 0,
        breakdown: { skills: 0, experience: 0, education: 0 },
        matched_skills: [],
        missing_skills: [],
      };
    }
  }

  calculateYearsOfExperience(experience) {
    let totalMonths = 0;
    
    experience.forEach(exp => {
      const startDate = new Date(exp.start_date);
      const endDate = exp.end_date ? new Date(exp.end_date) : new Date();
      
      const months = (endDate.getFullYear() - startDate.getFullYear()) * 12 + 
                     (endDate.getMonth() - startDate.getMonth());
      totalMonths += months;
    });

    return Math.round((totalMonths / 12) * 10) / 10;
  }

  getRequiredYears(level) {
    const mapping = {
      entry: 0,
      junior: 1,
      mid: 3,
      senior: 5,
      lead: 8,
    };

    for (const [key, years] of Object.entries(mapping)) {
      if (level.includes(key)) return years;
    }

    return 3; // default
  }
}

module.exports = new AIAnalysisService();
