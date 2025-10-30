const { pool } = require('../config/database');
const logger = require('../config/logger');

const cvTemplates = [
  {
    name: 'Modern Professional',
    description: 'Clean and modern design suitable for all industries',
    category: 'professional',
    template_structure: {
      layout: 'single-column',
      sections: ['header', 'summary', 'experience', 'education', 'skills', 'certifications'],
      fonts: { primary: 'Arial', secondary: 'Helvetica' },
      colors: { primary: '#2C3E50', secondary: '#3498DB', accent: '#ECF0F1' }
    },
    sections_order: ['header', 'summary', 'experience', 'education', 'skills', 'certifications', 'languages'],
    styling: {
      fontSize: { body: 11, heading: 14, name: 24 },
      spacing: { section: 12, item: 8 },
      margins: { top: 20, bottom: 20, left: 20, right: 20 }
    },
    is_premium: false,
    is_active: true
  },
  {
    name: 'Executive',
    description: 'Professional template for senior positions',
    category: 'executive',
    template_structure: {
      layout: 'two-column',
      sections: ['header', 'summary', 'experience', 'education', 'skills', 'achievements'],
      fonts: { primary: 'Times New Roman', secondary: 'Georgia' },
      colors: { primary: '#1A1A1A', secondary: '#4A4A4A', accent: '#C0C0C0' }
    },
    sections_order: ['header', 'summary', 'experience', 'achievements', 'education', 'skills'],
    styling: {
      fontSize: { body: 10, heading: 13, name: 22 },
      spacing: { section: 14, item: 9 },
      margins: { top: 25, bottom: 25, left: 25, right: 25 }
    },
    is_premium: false,
    is_active: true
  },
  {
    name: 'Creative',
    description: 'Eye-catching design for creative industries',
    category: 'creative',
    template_structure: {
      layout: 'two-column',
      sections: ['header', 'summary', 'experience', 'projects', 'skills', 'education'],
      fonts: { primary: 'Montserrat', secondary: 'Open Sans' },
      colors: { primary: '#E74C3C', secondary: '#34495E', accent: '#ECF0F1' }
    },
    sections_order: ['header', 'summary', 'projects', 'experience', 'skills', 'education'],
    styling: {
      fontSize: { body: 11, heading: 15, name: 26 },
      spacing: { section: 16, item: 10 },
      margins: { top: 15, bottom: 15, left: 15, right: 15 }
    },
    is_premium: true,
    is_active: true
  },
  {
    name: 'Tech Minimalist',
    description: 'Minimalist design perfect for tech professionals',
    category: 'tech',
    template_structure: {
      layout: 'single-column',
      sections: ['header', 'skills', 'experience', 'projects', 'education', 'certifications'],
      fonts: { primary: 'Roboto', secondary: 'Roboto Mono' },
      colors: { primary: '#00BCD4', secondary: '#263238', accent: '#B2EBF2' }
    },
    sections_order: ['header', 'skills', 'experience', 'projects', 'education', 'certifications'],
    styling: {
      fontSize: { body: 10, heading: 13, name: 20 },
      spacing: { section: 10, item: 6 },
      margins: { top: 18, bottom: 18, left: 18, right: 18 }
    },
    is_premium: false,
    is_active: true
  },
  {
    name: 'ATS Optimized',
    description: 'Optimized for Applicant Tracking Systems',
    category: 'ats-friendly',
    template_structure: {
      layout: 'single-column',
      sections: ['header', 'summary', 'skills', 'experience', 'education', 'certifications'],
      fonts: { primary: 'Calibri', secondary: 'Arial' },
      colors: { primary: '#000000', secondary: '#333333', accent: '#FFFFFF' }
    },
    sections_order: ['header', 'summary', 'skills', 'experience', 'education', 'certifications'],
    styling: {
      fontSize: { body: 11, heading: 12, name: 18 },
      spacing: { section: 8, item: 6 },
      margins: { top: 20, bottom: 20, left: 20, right: 20 }
    },
    is_premium: false,
    is_active: true
  }
];

const seedTemplates = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    logger.info('Seeding CV templates...');
    
    for (const template of cvTemplates) {
      const query = `
        INSERT INTO cv_templates (
          name, description, category, template_structure, 
          sections_order, styling, is_premium, is_active
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT DO NOTHING
      `;
      
      await client.query(query, [
        template.name,
        template.description,
        template.category,
        JSON.stringify(template.template_structure),
        JSON.stringify(template.sections_order),
        JSON.stringify(template.styling),
        template.is_premium,
        template.is_active
      ]);
      
      logger.info(`✓ Seeded template: ${template.name}`);
    }
    
    await client.query('COMMIT');
    logger.info('✅ Database seeding completed successfully');
    process.exit(0);
    
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('❌ Database seeding failed:', error);
    process.exit(1);
  } finally {
    client.release();
  }
};

seedTemplates();
