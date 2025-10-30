const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const fs = require('fs').promises;
const path = require('path');
const logger = require('../config/logger');

class PDFGeneratorService {
  async generateCV(cvData, template) {
    try {
      const pdfDoc = await PDFDocument.create();
      const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
      const timesRomanBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      // Choose fonts based on template
      const bodyFont = template?.styling?.fonts?.primary === 'Helvetica' 
        ? helveticaFont 
        : timesRomanFont;
      const headingFont = template?.styling?.fonts?.primary === 'Helvetica' 
        ? helveticaBoldFont 
        : timesRomanBoldFont;

      // Page setup
      const page = pdfDoc.addPage([595.28, 841.89]); // A4 size
      const { width, height } = page.getSize();
      const margins = {
        top: template?.styling?.margins?.top || 50,
        bottom: template?.styling?.margins?.bottom || 50,
        left: template?.styling?.margins?.left || 50,
        right: template?.styling?.margins?.right || 50,
      };

      let currentY = height - margins.top;

      // Helper function to draw text
      const drawText = (text, x, y, options = {}) => {
        const size = options.size || 11;
        const font = options.bold ? headingFont : bodyFont;
        const color = options.color || rgb(0, 0, 0);
        const maxWidth = options.maxWidth || (width - margins.left - margins.right);

        const lines = this.wrapText(text, font, size, maxWidth);
        
        lines.forEach((line, index) => {
          page.drawText(line, {
            x,
            y: y - (index * (size + 2)),
            size,
            font,
            color,
          });
        });

        return lines.length * (size + 2);
      };

      // Header - Name and Contact
      const personalInfo = cvData.personal_info || {};
      const nameSize = template?.styling?.fontSize?.name || 24;
      
      drawText(personalInfo.full_name || 'Your Name', margins.left, currentY, {
        size: nameSize,
        bold: true,
        color: rgb(0.1, 0.1, 0.4),
      });
      currentY -= nameSize + 10;

      // Contact information
      const contactInfo = [
        personalInfo.email,
        personalInfo.phone,
        personalInfo.location,
        personalInfo.linkedin,
      ].filter(Boolean).join(' | ');

      drawText(contactInfo, margins.left, currentY, {
        size: 9,
        color: rgb(0.3, 0.3, 0.3),
      });
      currentY -= 25;

      // Summary
      if (cvData.summary) {
        currentY = this.addSection(
          page,
          'PROFESSIONAL SUMMARY',
          cvData.summary,
          currentY,
          margins,
          width,
          { headingFont, bodyFont }
        );
      }

      // Experience
      if (cvData.experience && cvData.experience.length > 0) {
        currentY -= 15;
        drawText('EXPERIENCE', margins.left, currentY, {
          size: 14,
          bold: true,
          color: rgb(0.1, 0.1, 0.4),
        });
        currentY -= 20;

        for (const exp of cvData.experience) {
          // Check if we need a new page
          if (currentY < margins.bottom + 100) {
            const newPage = pdfDoc.addPage([595.28, 841.89]);
            currentY = height - margins.top;
            
            Object.assign(page, newPage);
          }

          // Job title and company
          drawText(exp.title || 'Position', margins.left, currentY, {
            size: 12,
            bold: true,
          });
          currentY -= 15;

          const companyLine = [
            exp.company,
            exp.location,
            this.formatDateRange(exp.start_date, exp.end_date),
          ].filter(Boolean).join(' | ');

          drawText(companyLine, margins.left, currentY, {
            size: 10,
            color: rgb(0.3, 0.3, 0.3),
          });
          currentY -= 18;

          // Description
          if (exp.description) {
            const descHeight = drawText(exp.description, margins.left + 10, currentY, {
              size: 10,
            });
            currentY -= descHeight + 8;
          }

          // Achievements
          if (exp.achievements && exp.achievements.length > 0) {
            exp.achievements.forEach(achievement => {
              const achHeight = drawText(`• ${achievement}`, margins.left + 10, currentY, {
                size: 10,
              });
              currentY -= achHeight + 3;
            });
          }

          currentY -= 12;
        }
      }

      // Education
      if (cvData.education && cvData.education.length > 0) {
        if (currentY < margins.bottom + 100) {
          const newPage = pdfDoc.addPage([595.28, 841.89]);
          currentY = height - margins.top;
          Object.assign(page, newPage);
        }

        currentY -= 15;
        drawText('EDUCATION', margins.left, currentY, {
          size: 14,
          bold: true,
          color: rgb(0.1, 0.1, 0.4),
        });
        currentY -= 20;

        cvData.education.forEach(edu => {
          drawText(edu.degree || 'Degree', margins.left, currentY, {
            size: 12,
            bold: true,
          });
          currentY -= 15;

          const eduLine = [
            edu.institution,
            edu.location,
            this.formatDateRange(edu.start_date, edu.end_date),
          ].filter(Boolean).join(' | ');

          drawText(eduLine, margins.left, currentY, {
            size: 10,
            color: rgb(0.3, 0.3, 0.3),
          });
          currentY -= 20;
        });
      }

      // Skills
      if (cvData.skills && cvData.skills.length > 0) {
        if (currentY < margins.bottom + 80) {
          const newPage = pdfDoc.addPage([595.28, 841.89]);
          currentY = height - margins.top;
          Object.assign(page, newPage);
        }

        currentY -= 15;
        drawText('SKILLS', margins.left, currentY, {
          size: 14,
          bold: true,
          color: rgb(0.1, 0.1, 0.4),
        });
        currentY -= 20;

        // Group skills by category if available
        const skillsByCategory = this.groupSkillsByCategory(cvData.skills);
        
        Object.entries(skillsByCategory).forEach(([category, skills]) => {
          if (category !== 'uncategorized') {
            drawText(`${category}:`, margins.left, currentY, {
              size: 11,
              bold: true,
            });
            currentY -= 15;
          }

          const skillsText = skills.map(s => typeof s === 'string' ? s : s.name).join(', ');
          const skillsHeight = drawText(skillsText, margins.left + (category !== 'uncategorized' ? 10 : 0), currentY, {
            size: 10,
          });
          currentY -= skillsHeight + 10;
        });
      }

      // Certifications
      if (cvData.certifications && cvData.certifications.length > 0) {
        if (currentY < margins.bottom + 80) {
          const newPage = pdfDoc.addPage([595.28, 841.89]);
          currentY = height - margins.top;
          Object.assign(page, newPage);
        }

        currentY -= 15;
        drawText('CERTIFICATIONS', margins.left, currentY, {
          size: 14,
          bold: true,
          color: rgb(0.1, 0.1, 0.4),
        });
        currentY -= 20;

        cvData.certifications.forEach(cert => {
          const certText = [cert.name, cert.issuer, cert.date].filter(Boolean).join(' | ');
          const certHeight = drawText(certText, margins.left, currentY, {
            size: 10,
          });
          currentY -= certHeight + 8;
        });
      }

      // Save PDF
      const pdfBytes = await pdfDoc.save();
      return Buffer.from(pdfBytes);

    } catch (error) {
      logger.error('PDF generation error:', error);
      throw new Error(`Failed to generate PDF: ${error.message}`);
    }
  }

  wrapText(text, font, size, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    words.forEach(word => {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const testWidth = font.widthOfTextAtSize(testLine, size);

      if (testWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    });

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  formatDateRange(startDate, endDate) {
    const formatDate = (date) => {
      if (!date) return '';
      const d = new Date(date);
      return `${d.getMonth() + 1}/${d.getFullYear()}`;
    };

    const start = formatDate(startDate);
    const end = endDate ? formatDate(endDate) : 'Present';
    
    return `${start} - ${end}`;
  }

  groupSkillsByCategory(skills) {
    const grouped = {
      uncategorized: [],
    };

    skills.forEach(skill => {
      if (typeof skill === 'string') {
        grouped.uncategorized.push(skill);
      } else if (skill.category) {
        if (!grouped[skill.category]) {
          grouped[skill.category] = [];
        }
        grouped[skill.category].push(skill);
      } else {
        grouped.uncategorized.push(skill);
      }
    });

    return grouped;
  }

  addSection(page, title, content, startY, margins, pageWidth, fonts) {
    let currentY = startY;

    // Section title
    page.drawText(title, {
      x: margins.left,
      y: currentY,
      size: 14,
      font: fonts.headingFont,
      color: rgb(0.1, 0.1, 0.4),
    });
    currentY -= 20;

    // Section content
    const lines = this.wrapText(
      content,
      fonts.bodyFont,
      10,
      pageWidth - margins.left - margins.right
    );

    lines.forEach(line => {
      page.drawText(line, {
        x: margins.left,
        y: currentY,
        size: 10,
        font: fonts.bodyFont,
        color: rgb(0, 0, 0),
      });
      currentY -= 12;
    });

    return currentY;
  }
}

module.exports = new PDFGeneratorService();
