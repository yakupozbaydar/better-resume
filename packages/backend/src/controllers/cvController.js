const { eq } = require('drizzle-orm');
const { db, schema } = require('../db/client');
const DbHelpers = require('../db/helpers');
const { cacheHelper } = require('../config/redis');
const logger = require('../config/logger');
const { AppError } = require('../middleware/errorHandler');
const aiAnalysisService = require('../services/aiAnalysisService');
const pdfGeneratorService = require('../services/pdfGeneratorService');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

class CVController {
  async getMyCV(req, res) {
    const userId = req.user.id;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      let userCV = await dbHelpers.getUserCv(userId);

      if (!userCV) {
        // Create empty CV if doesn't exist
        userCV = await db
          .insert(schema.userCv)
          .values({ userId })
          .returning();
        return res.json({
          success: true,
          data: userCV[0],
        });
      }

      res.json({
        success: true,
        data: userCV,
      });
    } catch (error) {
      logger.error('Get CV error:', error);
      throw error;
    }
  }

  async updateMyCV(req, res) {
    const userId = req.user.id;
    const cvData = req.body;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      const updates = {};
      if (cvData.personalInfo) updates.personalInfo = cvData.personalInfo;
      if (cvData.summary) updates.summary = cvData.summary;
      if (cvData.experience) updates.experience = cvData.experience;
      if (cvData.education) updates.education = cvData.education;
      if (cvData.skills) updates.skills = cvData.skills;
      if (cvData.languages) updates.languages = cvData.languages;
      if (cvData.certifications) updates.certifications = cvData.certifications;
      if (cvData.projects) updates.projects = cvData.projects;
      if (cvData.awards) updates.awards = cvData.awards;
      if (cvData.publications) updates.publications = cvData.publications;
      if (cvData.volunteering) updates.volunteering = cvData.volunteering;
      if (cvData.hobbies) updates.hobbies = cvData.hobbies;
      if (cvData.references) updates.references = cvData.references;

      const updatedCV = await dbHelpers.upsertUserCv(userId, updates);

      logger.info('CV updated', { userId });

      res.json({
        success: true,
        message: 'CV updated successfully',
        data: updatedCV,
      });
    } catch (error) {
      logger.error('Update CV error:', error);
      throw error;
    }
  }

  async generateCV(req, res) {
    const userId = req.user.id;
    const { jobListingId, templateId } = req.body;

    try {
      // Get user's base CV
      const cvResult = await query(
        'SELECT * FROM user_cv WHERE user_id = $1',
        [userId]
      );

      if (cvResult.rows.length === 0) {
        throw new AppError('Please create your base CV first', 400);
      }

      const userCV = cvResult.rows[0];

      // Get job listing and analysis
      const jobResult = await query(
        `SELECT * FROM job_listings 
         WHERE id = $1 AND user_id = $2 AND is_analyzed = true`,
        [jobListingId, userId]
      );

      if (jobResult.rows.length === 0) {
        throw new AppError('Job listing not found or not analyzed yet', 404);
      }

      const jobListing = jobResult.rows[0];
      const jobAnalysis = jobListing.analysis_result;

      // Generate suggestions
      const suggestions = await aiAnalysisService.generateCVSuggestions(
        userCV,
        jobAnalysis
      );

      // Optimize CV
      const optimizedCV = await aiAnalysisService.optimizeCV(
        userCV,
        jobAnalysis,
        suggestions
      );

      // Calculate match score
      const matchScore = await aiAnalysisService.calculateMatchScore(
        userCV,
        jobAnalysis
      );

      // Get template
      let template = null;
      if (templateId) {
        const templateResult = await query(
          'SELECT * FROM cv_templates WHERE id = $1 AND is_active = true',
          [templateId]
        );
        template = templateResult.rows[0];
      }

      // Save CV version
      const cvVersionResult = await query(
        `INSERT INTO cv_versions (
          user_id, job_listing_id, template_id, title,
          cv_data, match_score, modifications, 
          missing_skills, matching_skills, suggestions
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *`,
        [
          userId,
          jobListingId,
          templateId,
          `CV for ${jobListing.title} at ${jobListing.company}`,
          JSON.stringify(optimizedCV),
          matchScore.overall,
          JSON.stringify(suggestions.recommended_changes || []),
          JSON.stringify(matchScore.missing_skills || []),
          JSON.stringify(matchScore.matched_skills || []),
          JSON.stringify(suggestions),
        ]
      );

      logger.info('CV generated', { 
        cvVersionId: cvVersionResult.rows[0].id, 
        userId,
        matchScore: matchScore.overall 
      });

      res.status(201).json({
        success: true,
        message: 'CV generated successfully',
        data: {
          cvVersion: cvVersionResult.rows[0],
          matchScore,
          suggestions: suggestions.recommended_changes,
        },
      });
    } catch (error) {
      logger.error('Generate CV error:', error);
      throw error;
    }
  }

  async getCVVersions(req, res) {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;

    try {
      const offset = (page - 1) * limit;

      const countResult = await query(
        'SELECT COUNT(*) FROM cv_versions WHERE user_id = $1',
        [userId]
      );
      const totalCount = parseInt(countResult.rows[0].count);

      const result = await query(
        `SELECT 
          cv.id, cv.title, cv.match_score, cv.is_finalized, cv.created_at,
          jl.title as job_title, jl.company
         FROM cv_versions cv
         LEFT JOIN job_listings jl ON cv.job_listing_id = jl.id
         WHERE cv.user_id = $1
         ORDER BY cv.created_at DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      );

      res.json({
        success: true,
        data: {
          cvVersions: result.rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit),
          },
        },
      });
    } catch (error) {
      logger.error('Get CV versions error:', error);
      throw error;
    }
  }

  async getCVVersionById(req, res) {
    const { id } = req.params;
    const userId = req.user.id;

    try {
      const result = await query(
        `SELECT cv.*, jl.title as job_title, jl.company
         FROM cv_versions cv
         LEFT JOIN job_listings jl ON cv.job_listing_id = jl.id
         WHERE cv.id = $1 AND cv.user_id = $2`,
        [id, userId]
      );

      if (result.rows.length === 0) {
        throw new AppError('CV version not found', 404);
      }

      res.json({
        success: true,
        data: result.rows[0],
      });
    } catch (error) {
      logger.error('Get CV version error:', error);
      throw error;
    }
  }

  async exportCV(req, res) {
    const { id } = req.params;
    const userId = req.user.id;
    const { format = 'pdf' } = req.query;

    try {
      // Get CV version
      const cvResult = await query(
        `SELECT cv.*, t.template_structure, t.styling
         FROM cv_versions cv
         LEFT JOIN cv_templates t ON cv.template_id = t.id
         WHERE cv.id = $1 AND cv.user_id = $2`,
        [id, userId]
      );

      if (cvResult.rows.length === 0) {
        throw new AppError('CV version not found', 404);
      }

      const cvVersion = cvResult.rows[0];
      const cvData = cvVersion.cv_data;
      const template = {
        template_structure: cvVersion.template_structure,
        styling: cvVersion.styling,
      };

      if (format === 'pdf') {
        // Generate PDF
        const pdfBuffer = await pdfGeneratorService.generateCV(cvData, template);

        // Save file
        const filename = `cv_${id}_${Date.now()}.pdf`;
        const filepath = path.join(__dirname, '../../uploads', filename);
        
        await fs.mkdir(path.dirname(filepath), { recursive: true });
        await fs.writeFile(filepath, pdfBuffer);

        // Update CV version with file URL
        await query(
          `UPDATE cv_versions 
           SET file_url = $1, file_type = 'pdf', file_size = $2
           WHERE id = $3`,
          [`/uploads/${filename}`, pdfBuffer.length, id]
        );

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(pdfBuffer);
      } else {
        throw new AppError('Unsupported format', 400);
      }
    } catch (error) {
      logger.error('Export CV error:', error);
      throw error;
    }
  }

  async getTemplates(req, res) {
    const dbHelpers = new DbHelpers(db, schema);

    try {
      const templates = await dbHelpers.getCvTemplates();

      res.json({
        success: true,
        data: templates,
      });
    } catch (error) {
      logger.error('Get templates error:', error);
      throw error;
    }
  }

  async uploadAndParsePDF(req, res) {
    const userId = req.user.id;

    try {
      if (!req.file) {
        throw new AppError('No file uploaded', 400);
      }

      // Dynamically import pdfParserService
      const pdfParserService = require('../services/pdfParserService');

      // Parse the PDF
      const parsedCV = await pdfParserService.parseCV(req.file.buffer);

      // Get a summary of the CV
      const summary = await pdfParserService.summarizeCV(req.file.buffer);

      // Store the parsed CV data in the database
      const dbHelpers = new DbHelpers(db, schema);
      const updates = {
        personalInfo: parsedCV.personalInfo || {},
        experience: parsedCV.experience || [],
        education: parsedCV.education || [],
        skills: parsedCV.skills || [],
        languages: parsedCV.languages || [],
        certifications: parsedCV.certifications || [],
        projects: parsedCV.projects || [],
        summary: summary,
      };

      const updatedCV = await dbHelpers.upsertUserCv(userId, updates);

      logger.info('CV uploaded and parsed from PDF', { userId, fileName: req.file.originalname });

      res.json({
        success: true,
        message: 'CV uploaded and parsed successfully',
        data: {
          parsedCV: updatedCV,
          summary: summary,
        },
      });
    } catch (error) {
      logger.error('Upload and parse PDF error:', error);
      throw error;
    }
  }
}

module.exports = new CVController();
