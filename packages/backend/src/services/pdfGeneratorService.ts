import PDFDocument from 'pdfkit';
import * as path from 'path';
import logger from '../config/logger';
import { CVData, PDFGenerationOptions } from '../types';

interface StyleConfig {
  fonts: {
    regular: string;
    bold: string;
  };
  colors: {
    primary: string;
    secondary: string;
    tertiary: string;
    text: string;
    muted: string;
    accent: string;
    border: string;
  };
  sizes: {
    name: number;
    sectionTitle: number;
    jobTitle: number;
    subtitle: number;
    normal: number;
    small: number;
  };
}

interface Margins {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

class PDFGeneratorService {
  private styles: StyleConfig;

  constructor() {
    // Stil yapılandırması
    this.styles = {
      fonts: {
        regular: 'Roboto',
        bold: 'Roboto-Bold',
      },
      colors: {
        primary: '#1a1a1a',
        secondary: '#4b5563',
        tertiary: '#6b7280',
        text: '#374151',
        muted: '#666',
        accent: '#2563eb',
        border: '#e5e7eb',
      },
      sizes: {
        name: 28,
        sectionTitle: 14,
        jobTitle: 12,
        subtitle: 11,
        normal: 10,
        small: 9,
      },
    };
  }

  async generateCV(cvData: CVData, options: PDFGenerationOptions = {}): Promise<Buffer> {
    const templateId = options.templateId || 'modern';
    
    return new Promise((resolve, reject) => {
      try {
        const buffers: Buffer[] = [];
        const doc = new PDFDocument({
          size: 'A4',
          margin: 50,
          bufferPages: true,
        });

        // Türkçe karakter desteği için Roboto fontunu kaydet
        const fontPath = path.join(__dirname, '../../assets/fonts');
        doc.registerFont(this.styles.fonts.regular, path.join(fontPath, 'Roboto-Regular.ttf'));
        doc.registerFont(this.styles.fonts.bold, path.join(fontPath, 'Roboto-Bold.ttf'));

        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => {
          resolve(Buffer.concat(buffers));
        });

        // Template seçimi
        switch (templateId) {
          case 'modern':
            this.generateModernTemplate(doc, cvData);
            break;
          case 'classic':
            this.generateClassicTemplate(doc, cvData);
            break;
          case 'minimal':
            this.generateMinimalTemplate(doc, cvData);
            break;
          default:
            this.generateModernTemplate(doc, cvData);
        }

        doc.end();
      } catch (error) {
        logger.error('PDF generation error:', error);
        reject(new Error(`Failed to generate PDF: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    });
  }

  // Helper metodlar
  private addHeading(doc: typeof PDFDocument.prototype, text: string, x: number, y: number, options: PDFKit.Mixins.TextOptions = {}): typeof PDFDocument.prototype {
    return doc
      .fontSize(this.styles.sizes.sectionTitle)
      .font(this.styles.fonts.bold)
      .fillColor(this.styles.colors.primary)
      .text(text, x, y, options);
  }

  private addText(doc: typeof PDFDocument.prototype, text: string, x: number, y: number, options: PDFKit.Mixins.TextOptions = {}): typeof PDFDocument.prototype {
    return doc
      .fontSize(this.styles.sizes.normal)
      .font(this.styles.fonts.regular)
      .fillColor(this.styles.colors.text)
      .text(text, x, y, options);
  }

  private addBoldText(doc: typeof PDFDocument.prototype, text: string, x: number, y: number, options: PDFKit.Mixins.TextOptions = {}): typeof PDFDocument.prototype {
    return doc
      .fontSize(this.styles.sizes.normal)
      .font(this.styles.fonts.bold)
      .fillColor(this.styles.colors.secondary)
      .text(text, x, y, options);
  }

  private addSmallText(doc: typeof PDFDocument.prototype, text: string, x: number, y: number, options: PDFKit.Mixins.TextOptions = {}): typeof PDFDocument.prototype {
    return doc
      .fontSize(this.styles.sizes.small)
      .font(this.styles.fonts.regular)
      .fillColor(this.styles.colors.tertiary)
      .text(text, x, y, options);
  }

  private addBulletPoint(doc: typeof PDFDocument.prototype, text: string, x: number, y: number, width: number): typeof PDFDocument.prototype {
    doc.fontSize(this.styles.sizes.normal)
      .font(this.styles.fonts.regular)
      .fillColor(this.styles.colors.text)
      .text('•', x, y);
    
    return doc.text(text, x + 15, y, {
      width: width - 15,
      align: 'left',
      lineGap: 1,
    });
  }

  private generateModernTemplate(doc: typeof PDFDocument.prototype, cvData: CVData): void {
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const margins: Margins = {
      top: 50,
      bottom: 50,
      left: 50,
      right: 50,
    };

    let currentY = margins.top;

    // Header - Name and Contact
    const personalInfo = cvData.personalInfo || {};
    const fullName = personalInfo.full_name || 'Your Name';

    // İsim - Büyük ve bold
    doc.fontSize(this.styles.sizes.name)
      .font(this.styles.fonts.bold)
      .fillColor(this.styles.colors.primary)
      .text(fullName.toUpperCase(), margins.left, currentY, {
        width: pageWidth - margins.left - margins.right,
        align: 'center',
      });
    currentY = doc.y + 5;

    // İletişim Bilgileri
    const contactParts: string[] = [];
    if (personalInfo.email) contactParts.push(personalInfo.email);
    if (personalInfo.phone) contactParts.push(personalInfo.phone);
    if (personalInfo.location) contactParts.push(personalInfo.location);

    if (contactParts.length > 0) {
      this.addSmallText(doc, contactParts.join(' • '), margins.left, currentY, {
        width: pageWidth - margins.left - margins.right,
        align: 'center',
      });
      currentY = doc.y + 5;
    }

    // Linkler
    const linkParts: string[] = [];
    if (personalInfo.linkedin) linkParts.push(personalInfo.linkedin);
    if (personalInfo.github) linkParts.push(personalInfo.github);
    if (personalInfo.website) linkParts.push(personalInfo.website);

    if (linkParts.length > 0) {
      doc.fontSize(this.styles.sizes.small)
        .font(this.styles.fonts.regular)
        .fillColor(this.styles.colors.accent)
        .text(linkParts.join(' • '), margins.left, currentY, {
          width: pageWidth - margins.left - margins.right,
          align: 'center',
        });
      currentY = doc.y + 15;
    } else {
      currentY = doc.y + 10;
    }

    // Ayırıcı çizgi
    doc.strokeColor(this.styles.colors.border)
      .lineWidth(1)
      .moveTo(margins.left, currentY)
      .lineTo(pageWidth - margins.right, currentY)
      .stroke();
    currentY += 15;

    // Summary
    if (cvData.summary) {
      this.addHeading(doc, 'ÖZET', margins.left, currentY);
      currentY = doc.y + 8;

      this.addText(doc, cvData.summary, margins.left, currentY, {
        width: pageWidth - margins.left - margins.right,
        align: 'justify',
        lineGap: 2,
      });
      currentY = doc.y + 15;
    }

    // Experience
    if (cvData.experience && cvData.experience.length > 0) {
      this.addHeading(doc, 'DENEYIM', margins.left, currentY);
      currentY = doc.y + 10;

      for (const exp of cvData.experience) {
        if (currentY > pageHeight - margins.bottom - 120) {
          doc.addPage();
          currentY = margins.top;
        }

        doc.fontSize(this.styles.sizes.jobTitle)
          .font(this.styles.fonts.bold)
          .fillColor(this.styles.colors.primary)
          .text(exp.position || 'Pozisyon', margins.left, currentY);
        currentY = doc.y + 5;

        const companyLine = [exp.company, exp.location].filter(Boolean).join(', ');
        this.addBoldText(doc, companyLine, margins.left, currentY);
        currentY = doc.y + 3;

        const dateRange = this.formatDateRange(exp.startDate, exp.endDate);
        this.addSmallText(doc, dateRange, margins.left, currentY);
        currentY = doc.y + 8;

        const bullets = exp.achievements || [];
        const displayBullets = bullets.slice(0, 3);

        displayBullets.forEach((bullet) => {
          this.addBulletPoint(doc, bullet, margins.left + 5, currentY, pageWidth - margins.left - margins.right - 5);
          currentY = doc.y + 5;
        });

        currentY += 10;
      }
    }

    // Education
    if (cvData.education && cvData.education.length > 0) {
      if (currentY > pageHeight - margins.bottom - 100) {
        doc.addPage();
        currentY = margins.top;
      }

      this.addHeading(doc, 'EĞİTİM', margins.left, currentY);
      currentY = doc.y + 10;

      for (const edu of cvData.education) {
        doc.fontSize(this.styles.sizes.jobTitle)
          .font(this.styles.fonts.bold)
          .fillColor(this.styles.colors.primary)
          .text(edu.degree || edu.field || 'Eğitim', margins.left, currentY);
        currentY = doc.y + 5;

        this.addBoldText(doc, edu.institution || '', margins.left, currentY);
        currentY = doc.y + 3;

        const eduDetails: string[] = [];
        if (edu.field) eduDetails.push(edu.field);
        const dateRange = this.formatDateRange(edu.startDate, edu.endDate);
        eduDetails.push(dateRange);

        this.addSmallText(doc, eduDetails.join(' • '), margins.left, currentY);
        currentY = doc.y + 5;

        if (edu.description) {
          this.addText(doc, edu.description, margins.left, currentY, {
            width: pageWidth - margins.left - margins.right,
            align: 'left',
            lineGap: 1,
          });
          currentY = doc.y + 5;
        }

        currentY += 8;
      }
    }

    // Skills - 2 sütunlu grid layout
    if (cvData.skills && cvData.skills.length > 0) {
      if (currentY > pageHeight - margins.bottom - 80) {
        doc.addPage();
        currentY = margins.top;
      }

      this.addHeading(doc, 'YETKİNLİKLER', margins.left, currentY);
      currentY = doc.y + 10;

      const skillsList = cvData.skills
        .map(s => typeof s === 'string' ? s : (s.name || ''))
        .filter(Boolean);

      const columnWidth = (pageWidth - margins.left - margins.right - 30) / 2;
      const leftColumnX = margins.left;
      const rightColumnX = margins.left + columnWidth + 30;
      
      for (let i = 0; i < skillsList.length; i += 2) {
        const leftSkill = skillsList[i];
        const rightSkill = skillsList[i + 1];

        doc.fontSize(this.styles.sizes.normal)
          .font(this.styles.fonts.regular)
          .fillColor(this.styles.colors.text)
          .text(leftSkill, leftColumnX, currentY, {
            width: columnWidth,
            align: 'left',
          });

        if (rightSkill) {
          doc.text(rightSkill, rightColumnX, currentY, {
            width: columnWidth,
            align: 'left',
          });
        }

        currentY += 18;
      }

      currentY += 5;
    }
  }

  private generateClassicTemplate(doc: typeof PDFDocument.prototype, cvData: CVData): void {
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const margins: Margins = {
      top: 60,
      bottom: 60,
      left: 60,
      right: 60,
    };

    let currentY = margins.top;

    const personalInfo = cvData.personalInfo || {};
    const fullName = personalInfo.full_name || 'Your Name';

    doc.fontSize(this.styles.sizes.name)
      .font(this.styles.fonts.bold)
      .fillColor(this.styles.colors.primary)
      .text(fullName.toUpperCase(), margins.left, currentY);
    currentY = doc.y + 8;

    // Contact & Links
    const contactParts: string[] = [];
    if (personalInfo.email) contactParts.push(personalInfo.email);
    if (personalInfo.phone) contactParts.push(personalInfo.phone);
    if (personalInfo.location) contactParts.push(personalInfo.location);

    if (contactParts.length > 0) {
      this.addSmallText(doc, contactParts.join(' • '), margins.left, currentY);
      currentY = doc.y + 5;
    }

    const linkParts: string[] = [];
    if (personalInfo.linkedin) linkParts.push(personalInfo.linkedin);
    if (personalInfo.github) linkParts.push(personalInfo.github);

    if (linkParts.length > 0) {
      doc.fontSize(this.styles.sizes.small)
        .font(this.styles.fonts.regular)
        .fillColor(this.styles.colors.accent)
        .text(linkParts.join(' • '), margins.left, currentY);
      currentY = doc.y + 20;
    } else {
      currentY += 15;
    }

    // Experience
    if (cvData.experience && cvData.experience.length > 0) {
      this.addHeading(doc, 'PROFESSIONAL EXPERIENCE', margins.left, currentY);
      currentY = doc.y + 12;

      for (const exp of cvData.experience) {
        if (currentY > pageHeight - margins.bottom - 120) {
          doc.addPage();
          currentY = margins.top;
        }

        doc.fontSize(this.styles.sizes.jobTitle)
          .font(this.styles.fonts.bold)
          .fillColor(this.styles.colors.primary)
          .text(exp.position || 'Position', margins.left, currentY);
        currentY = doc.y + 6;

        const companyLine = [exp.company, exp.location].filter(Boolean).join(', ');
        this.addBoldText(doc, companyLine, margins.left, currentY);
        currentY = doc.y + 4;

        const dateRange = this.formatDateRange(exp.startDate, exp.endDate);
        this.addSmallText(doc, dateRange, margins.left, currentY);
        currentY = doc.y + 10;

        const bullets = exp.achievements || [];
        bullets.slice(0, 3).forEach((bullet) => {
          this.addBulletPoint(doc, bullet, margins.left + 5, currentY, pageWidth - margins.left - margins.right - 5);
          currentY = doc.y + 6;
        });

        currentY += 15;
      }
    }

    // Summary SONDA
    if (cvData.summary) {
      if (currentY > pageHeight - margins.bottom - 100) {
        doc.addPage();
        currentY = margins.top;
      }

      this.addHeading(doc, 'PROFESSIONAL SUMMARY', margins.left, currentY);
      currentY = doc.y + 10;

      this.addText(doc, cvData.summary, margins.left, currentY, {
        width: pageWidth - margins.left - margins.right,
        align: 'justify',
        lineGap: 3,
      });
    }
  }

  private generateMinimalTemplate(doc: typeof PDFDocument.prototype, cvData: CVData): void {
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const margins: Margins = {
      top: 40,
      bottom: 40,
      left: 50,
      right: 50,
    };

    let currentY = margins.top;

    const personalInfo = cvData.personalInfo || {};
    const fullName = personalInfo.full_name || 'Your Name';

    doc.fontSize(24)
      .font(this.styles.fonts.bold)
      .fillColor(this.styles.colors.primary)
      .text(fullName, margins.left, currentY);
    currentY = doc.y + 5;

    const allInfo: string[] = [];
    if (personalInfo.email) allInfo.push(personalInfo.email);
    if (personalInfo.phone) allInfo.push(personalInfo.phone);
    if (personalInfo.location) allInfo.push(personalInfo.location);
    if (personalInfo.linkedin) allInfo.push(personalInfo.linkedin);

    if (allInfo.length > 0) {
      doc.fontSize(8)
        .font(this.styles.fonts.regular)
        .fillColor(this.styles.colors.tertiary)
        .text(allInfo.join(' | '), margins.left, currentY);
      currentY = doc.y + 12;
    }

    // Experience - Kompakt
    if (cvData.experience && cvData.experience.length > 0) {
      doc.fontSize(12)
        .font(this.styles.fonts.bold)
        .fillColor(this.styles.colors.primary)
        .text('EXPERIENCE', margins.left, currentY);
      currentY = doc.y + 8;

      for (const exp of cvData.experience) {
        if (currentY > pageHeight - margins.bottom - 100) {
          doc.addPage();
          currentY = margins.top;
        }

        doc.fontSize(11)
          .font(this.styles.fonts.bold)
          .fillColor(this.styles.colors.primary)
          .text(exp.position || '', margins.left, currentY);
        
        const companyDate = `${exp.company} | ${this.formatDateRange(exp.startDate, exp.endDate)}`;
        doc.fontSize(9)
          .font(this.styles.fonts.regular)
          .fillColor(this.styles.colors.secondary)
          .text(companyDate, pageWidth - margins.right, currentY, { align: 'right' });
        
        currentY = doc.y + 6;

        const bullets = exp.achievements || [];
        bullets.slice(0, 3).forEach((bullet) => {
          doc.fontSize(9)
            .font(this.styles.fonts.regular)
            .fillColor(this.styles.colors.text)
            .text('• ' + bullet, margins.left + 5, currentY, {
              width: pageWidth - margins.left - margins.right - 5,
              lineGap: 0,
            });
          currentY = doc.y + 4;
        });

        currentY += 8;
      }
    }
  }

  private formatDateRange(startDate?: string, endDate?: string | null): string {
    const formatDate = (date?: string | null): string => {
      if (!date) return '';
      const d = new Date(date);
      return `${d.getMonth() + 1}/${d.getFullYear()}`;
    };

    const start = formatDate(startDate);
    const end = endDate ? formatDate(endDate) : 'Present';

    return `${start} - ${end}`;
  }
}

export default new PDFGeneratorService();

