import { eq, and, desc } from 'drizzle-orm';
import { db, schema } from '../db/client';
import DbHelpers from '../db/helpers';
import { cacheHelper } from '../config/redis';
import logger from '../config/logger';
import { AppError } from '../middleware/errorHandler';
import aiAnalysisService from '../services/aiAnalysisService';
import pdfGeneratorService from '../services/pdfGeneratorService';
import * as path from 'path';
import { promises as fs } from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { Request, Response, AuthRequest, CVData, CVTemplate, OptimizeCVRequest } from '../types';

class CVController {
  async getMyCV(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      let userCV = await dbHelpers.getUserCv(userId);

      if (!userCV) {
        // Create empty CV if doesn't exist
        const newCV = await db
          .insert(schema.userCv)
          .values({ userId })
          .returning();
        res.json({
          success: true,
          data: newCV[0],
        });
        return;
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

  async updateMyCV(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;
    const cvData = req.body as CVData;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      const updates: Partial<CVData> = {};
      if (cvData.personalInfo) updates.personalInfo = cvData.personalInfo;
      if (cvData.summary) updates.summary = cvData.summary;
      if (cvData.experience) updates.experience = cvData.experience;
      if (cvData.education) updates.education = cvData.education;
      if (cvData.skills) updates.skills = cvData.skills;
      if (cvData.languages) updates.languages = cvData.languages;
      if (cvData.certifications) updates.certifications = cvData.certifications;
      if (cvData.projects) updates.projects = cvData.projects;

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

  async generateCV(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;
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

      const jobAnalysis = jobListing.analysisResult as any;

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

  async getCVVersions(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;
    const { page = 1, limit = 20 } = req.query;

    try {
      const pageNum = parseInt(String(page)) || 1;
      const limitNum = Math.min(parseInt(String(limit)) || 20, 100);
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

  async getCVVersionById(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;
    const userId = req.user!.id;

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

  async exportCV(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;
    const userId = req.user!.id;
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
        const pdfBuffer = await pdfGeneratorService.generateCV(cvData as CVData, {});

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

  async getTemplates(req: Request, res: Response): Promise<void> {
    try {
      // Frontend için template listesi döndür
      const templates: CVTemplate[] = [
        {
          id: 'modern',
          name: 'Modern',
          description: 'Temiz ve modern tasarım. Summary üstte, dengeli boşluklar.',
          isActive: true,
          preview: null,
        },
        {
          id: 'classic',
          name: 'Classic',
          description: 'Geleneksel profesyonel tasarım. Experience önce, summary sonda.',
          isActive: true,
          preview: null,
        },
        {
          id: 'minimal',
          name: 'Minimal',
          description: 'Kompakt ve sade tasarım. Az boşluk, maksimum içerik.',
          isActive: true,
          preview: null,
        },
      ];

      res.json({
        success: true,
        data: templates,
      });
    } catch (error) {
      logger.error('Get templates error:', error);
      throw error;
    }
  }

  async uploadAndParsePDF(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user!.id;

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

  async generatePDFFromData(req: AuthRequest, res: Response): Promise<void> {
    try {
      logger.info('Generate PDF request received', { body: req.body });

      // CV data ve template ID al
      const { cvData, templateId } = req.body;

      if (!cvData) {
        logger.warn('No CV data provided');
        res.status(400).json({
          success: false,
          message: 'cvData is required in request body',
        });
        return;
      }

      logger.info('Generating PDF from CV data', { templateId: templateId || 'modern' });

      // Template ID ile PDF oluştur
      const pdfBuffer = await pdfGeneratorService.generateCV(cvData, {
        templateId: templateId || 'modern',
      });

      // Dosyayı uploads dizinine kaydet
      const userId = req.user?.id || 'anonymous';
      const filename = `cv_${userId}_${Date.now()}.pdf`;
      const filepath = path.join(__dirname, '../../uploads', filename);

      await fs.mkdir(path.dirname(filepath), { recursive: true });
      await fs.writeFile(filepath, pdfBuffer);

      logger.info('PDF generated successfully', {
        userId,
        filename,
        fileSize: pdfBuffer.length,
        templateId: templateId || 'modern',
      });

      // JSON response döndür
      res.json({
        success: true,
        message: 'PDF başarıyla oluşturuldu',
        data: {
          filename,
          fileSize: pdfBuffer.length,
          filePath: `/uploads/${filename}`,
          downloadUrl: `http://localhost:${process.env.PORT || 3001}/uploads/${filename}`,
          userId,
          templateId: templateId || 'modern',
        },
      });
    } catch (error) {
      logger.error('Generate PDF from data error:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });

      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'PDF oluşturulamadı',
      });
    }
  }

  async optimizeCVForJob(req: AuthRequest, res: Response): Promise<void> {
    try {
      logger.info('Optimize CV for job request received');

      const { cvData, jobDescription, templateId } = req.body as OptimizeCVRequest;

      if (!cvData) {
        res.status(400).json({
          success: false,
          message: 'cvData is required',
        });
        return;
      }

      if (!jobDescription) {
        res.status(400).json({
          success: false,
          message: 'jobDescription is required',
        });
        return;
      }

      logger.info('Optimizing CV for job posting');

      // AI ile CV'yi optimize et
      const optimizationResult = await aiAnalysisService.optimizeCVForJob(cvData, jobDescription);

      // Optimize edilmiş CV'yi hazırla
      const optimizedCV: CVData = {
        ...cvData,
        experience: optimizationResult.optimizedExperience.map(exp => ({
          company: exp.company,
          position: exp.title,
          location: exp.location,
          startDate: exp.startDate,
          endDate: exp.endDate,
          achievements: exp.achievements,
        })),
      };

      // PDF oluştur
      const pdfBuffer = await pdfGeneratorService.generateCV(optimizedCV, {
        templateId: templateId || 'modern',
      });

      // Dosyayı kaydet
      const userId = req.user?.id || 'anonymous';
      const filename = `cv_optimized_${userId}_${Date.now()}.pdf`;
      const filepath = path.join(__dirname, '../../uploads', filename);

      await fs.mkdir(path.dirname(filepath), { recursive: true });
      await fs.writeFile(filepath, pdfBuffer);

      logger.info('Optimized PDF generated successfully', {
        userId,
        filename,
        optimizationSummary: optimizationResult.optimizationSummary,
      });

      res.json({
        success: true,
        message: 'CV başarıyla optimize edildi ve PDF oluşturuldu',
        data: {
          optimizedCV,
          optimizationSummary: optimizationResult.optimizationSummary,
          pdf: {
            filename,
            fileSize: pdfBuffer.length,
            filePath: `/uploads/${filename}`,
            downloadUrl: `http://localhost:${process.env.PORT || 3001}/uploads/${filename}`,
          },
        },
      });

    } catch (error) {
      logger.error('Optimize CV for job error:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });

      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'CV optimize edilemedi',
      });
    }
  }
}

export default new CVController();

