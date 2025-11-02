const { eq, and, desc } = require('drizzle-orm');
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
    const dbHelpers = new DbHelpers(db, schema);

    try {
      // Get user's base CV
      const userCV = await dbHelpers.getUserCv(userId);

      if (!userCV) {
        throw new AppError('Please create your base CV first', 400);
      }

      // Get job listing and analysis
      const jobListing = await dbHelpers.getJobListing(jobListingId);

      if (!jobListing || !jobListing.isAnalyzed) {
        throw new AppError('Job listing not found or not analyzed yet', 404);
      }

      if (jobListing.userId !== userId) {
        throw new AppError('Unauthorized: Job listing does not belong to you', 403);
      }

      const jobAnalysis = jobListing.analysisResult;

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

      // Get template if provided
      let template = null;
      if (templateId) {
        const templates = await db
          .select()
          .from(schema.cvTemplates)
          .where(
            and(
              eq(schema.cvTemplates.id, templateId),
              eq(schema.cvTemplates.isActive, true)
            )
          )
          .limit(1);
        template = templates[0] || null;
      }

      // Save CV version
      const cvVersionData = {
        userId,
        jobListingId,
        templateId: templateId || null,
        title: `CV for ${jobListing.title} at ${jobListing.company}`,
        cvData: optimizedCV,
        matchScore: matchScore.overall || 0,
        modifications: suggestions.recommended_changes || [],
        missingSkills: matchScore.missing_skills || [],
        matchingSkills: matchScore.matched_skills || [],
        suggestions: suggestions,
      };

      const cvVersion = await dbHelpers.createCvVersion(cvVersionData);

      logger.info('CV generated', {
        cvVersionId: cvVersion.id,
        userId,
        matchScore: matchScore.overall
      });

      res.status(201).json({
        success: true,
        message: 'CV generated successfully',
        data: {
          cvVersion,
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
      const pageNum = parseInt(page) || 1;
      const limitNum = Math.min(parseInt(limit) || 20, 100);
      const offset = (pageNum - 1) * limitNum;

      // Get total count
      const countResults = await db
        .select()
        .from(schema.cvVersions)
        .where(eq(schema.cvVersions.userId, userId));
      const totalCount = countResults.length;

      // Get paginated CV versions with job listing info
      const cvVersions = await db
        .select()
        .from(schema.cvVersions)
        .where(eq(schema.cvVersions.userId, userId))
        .orderBy(desc(schema.cvVersions.createdAt))
        .limit(limitNum)
        .offset(offset);

      res.json({
        success: true,
        data: {
          cvVersions,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total: totalCount,
            totalPages: Math.ceil(totalCount / limitNum),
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
      const cvVersions = await db
        .select()
        .from(schema.cvVersions)
        .where(
          and(
            eq(schema.cvVersions.id, id),
            eq(schema.cvVersions.userId, userId)
          )
        )
        .limit(1);

      if (cvVersions.length === 0) {
        throw new AppError('CV version not found', 404);
      }

      res.json({
        success: true,
        data: cvVersions[0],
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
    const dbHelpers = new DbHelpers(db, schema);

    try {
      // Get CV version
      const cvVersions = await db
        .select()
        .from(schema.cvVersions)
        .where(
          and(
            eq(schema.cvVersions.id, id),
            eq(schema.cvVersions.userId, userId)
          )
        )
        .limit(1);

      if (cvVersions.length === 0) {
        throw new AppError('CV version not found', 404);
      }

      const cvVersion = cvVersions[0];
      const cvData = cvVersion.cvData;

      if (format === 'pdf') {
        // Generate PDF
        const pdfBuffer = await pdfGeneratorService.generateCV(cvData, {});

        // Save file
        const filename = `cv_${id}_${Date.now()}.pdf`;
        const filepath = path.join(__dirname, '../../uploads', filename);

        await fs.mkdir(path.dirname(filepath), { recursive: true });
        await fs.writeFile(filepath, pdfBuffer);

        // Update CV version with file URL
        await db
          .update(schema.cvVersions)
          .set({
            fileUrl: `/uploads/${filename}`,
            fileType: 'pdf',
            fileSize: pdfBuffer.length,
          })
          .where(eq(schema.cvVersions.id, id));

        logger.info('CV exported as PDF', {
          cvVersionId: id,
          userId,
          filename,
        });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(pdfBuffer);
      } else if (format === 'docx') {
        throw new AppError('DOCX format not yet implemented', 400);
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

  async generatePDFFromData(req, res) {
    const userId = req.user.id;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      // Get user's current CV data
      let userCV = await dbHelpers.getUserCv(userId);

      if (!userCV) {
        throw new AppError('No CV data found. Please create your CV first', 400);
      }

      // If body contains CV data, use it (for custom/one-time generation)
      if (req.body.cvData) {
        userCV = {
          ...userCV,
          ...req.body.cvData,
        };
      }

      // Get template if specified
      let template = {};
      if (req.body.templateId) {
        const templates = await db
          .select()
          .from(schema.cvTemplates)
          .where(
            and(
              eq(schema.cvTemplates.id, req.body.templateId),
              eq(schema.cvTemplates.isActive, true)
            )
          )
          .limit(1);

        if (templates.length > 0) {
          template = templates[0];
        }
      }

      // Generate PDF
      const pdfBuffer = await pdfGeneratorService.generateCV(userCV, template);

      // Save file to uploads directory
      const filename = `cv_${userId}_${Date.now()}.pdf`;
      const filepath = path.join(__dirname, '../../uploads', filename);

      await fs.mkdir(path.dirname(filepath), { recursive: true });
      await fs.writeFile(filepath, pdfBuffer);

      logger.info('PDF generated from CV data', {
        userId,
        filename,
        fileSize: pdfBuffer.length,
      });

      // Send PDF as response
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(pdfBuffer);
    } catch (error) {
      logger.error('Generate PDF from data error:', error);
      throw error;
    }
  }
}

module.exports = new CVController();
