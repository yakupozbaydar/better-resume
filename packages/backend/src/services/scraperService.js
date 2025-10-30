const puppeteer = require('puppeteer');
const cheerio = require('cheerio');
const axios = require('axios');
const logger = require('../config/logger');

class ScraperService {
  constructor() {
    this.timeout = parseInt(process.env.SCRAPER_TIMEOUT) || 30000;
    this.headless = process.env.PUPPETEER_HEADLESS !== 'false';
  }

  async detectPlatform(url) {
    const platformPatterns = {
      linkedin: /linkedin\.com\/jobs/i,
      kariyer: /kariyer\.net/i,
      indeed: /indeed\.com/i,
      glassdoor: /glassdoor\.com/i,
      monster: /monster\.com/i,
    };

    for (const [platform, pattern] of Object.entries(platformPatterns)) {
      if (pattern.test(url)) {
        return platform;
      }
    }

    return 'generic';
  }

  async scrapeJobListing(url) {
    const platform = await this.detectPlatform(url);
    
    logger.info(`Scraping job from platform: ${platform}`, { url });

    try {
      switch (platform) {
        case 'linkedin':
          return await this.scrapeLinkedIn(url);
        case 'kariyer':
          return await this.scrapeKariyerNet(url);
        case 'indeed':
          return await this.scrapeIndeed(url);
        default:
          return await this.scrapeGeneric(url);
      }
    } catch (error) {
      logger.error('Scraping error:', { platform, url, error: error.message });
      throw new Error(`Failed to scrape job listing: ${error.message}`);
    }
  }

  async scrapeLinkedIn(url) {
    const browser = await puppeteer.launch({
      headless: this.headless,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      );
      
      await page.goto(url, { 
        waitUntil: 'networkidle2',
        timeout: this.timeout 
      });

      // Wait for main content
      await page.waitForSelector('.job-details', { timeout: 10000 });

      const jobData = await page.evaluate(() => {
        const getText = (selector) => {
          const element = document.querySelector(selector);
          return element ? element.textContent.trim() : '';
        };

        const getAll = (selector) => {
          return Array.from(document.querySelectorAll(selector)).map(el => 
            el.textContent.trim()
          );
        };

        return {
          title: getText('.job-details-jobs-unified-top-card__job-title'),
          company: getText('.job-details-jobs-unified-top-card__company-name'),
          location: getText('.job-details-jobs-unified-top-card__bullet'),
          jobType: getText('.job-details-jobs-unified-top-card__job-insight'),
          description: getText('.jobs-description__content'),
          postedDate: getText('.job-details-jobs-unified-top-card__posted-date'),
        };
      });

      return {
        ...jobData,
        platform: 'linkedin',
        sourceUrl: url,
      };
    } finally {
      await browser.close();
    }
  }

  async scrapeKariyerNet(url) {
    const browser = await puppeteer.launch({
      headless: this.headless,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      );
      
      await page.goto(url, { 
        waitUntil: 'networkidle2',
        timeout: this.timeout 
      });

      await page.waitForSelector('.detail-title', { timeout: 10000 });

      const jobData = await page.evaluate(() => {
        const getText = (selector) => {
          const element = document.querySelector(selector);
          return element ? element.textContent.trim() : '';
        };

        return {
          title: getText('.detail-title'),
          company: getText('.detail-company'),
          location: getText('.detail-location'),
          jobType: getText('.detail-job-type'),
          workModel: getText('.detail-work-model'),
          description: getText('.detail-description'),
          requirements: getText('.detail-requirements'),
          benefits: getText('.detail-benefits'),
        };
      });

      return {
        ...jobData,
        platform: 'kariyer.net',
        sourceUrl: url,
      };
    } finally {
      await browser.close();
    }
  }

  async scrapeIndeed(url) {
    const browser = await puppeteer.launch({
      headless: this.headless,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      );
      
      await page.goto(url, { 
        waitUntil: 'networkidle2',
        timeout: this.timeout 
      });

      await page.waitForSelector('.jobsearch-JobInfoHeader-title', { timeout: 10000 });

      const jobData = await page.evaluate(() => {
        const getText = (selector) => {
          const element = document.querySelector(selector);
          return element ? element.textContent.trim() : '';
        };

        return {
          title: getText('.jobsearch-JobInfoHeader-title'),
          company: getText('.jobsearch-InlineCompanyRating-companyHeader'),
          location: getText('.jobsearch-JobInfoHeader-subtitle'),
          description: getText('#jobDescriptionText'),
          salary: getText('.jobsearch-JobMetadataHeader-item'),
        };
      });

      return {
        ...jobData,
        platform: 'indeed',
        sourceUrl: url,
      };
    } finally {
      await browser.close();
    }
  }

  async scrapeGeneric(url) {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: this.timeout,
      });

      const $ = cheerio.load(response.data);
      
      // Try to extract common patterns
      const title = $('h1').first().text().trim() ||
                   $('[class*="title"]').first().text().trim() ||
                   $('[class*="job-title"]').first().text().trim();

      const company = $('[class*="company"]').first().text().trim();
      const location = $('[class*="location"]').first().text().trim();
      
      // Get all paragraphs as description
      const description = $('p').map((i, el) => $(el).text().trim())
                                .get()
                                .filter(text => text.length > 50)
                                .join('\n\n');

      return {
        title,
        company,
        location,
        description,
        platform: 'generic',
        sourceUrl: url,
      };
    } catch (error) {
      throw new Error(`Generic scraping failed: ${error.message}`);
    }
  }

  // Helper method to extract salary information
  extractSalary(text) {
    const salaryPatterns = [
      /(\d+(?:[.,]\d+)?)\s*(?:₺|TL|TRY)\s*-\s*(\d+(?:[.,]\d+)?)\s*(?:₺|TL|TRY)/i,
      /(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)\s*(?:₺|TL|TRY)/i,
      /\$(\d+(?:[.,]\d+)?)\s*-\s*\$?(\d+(?:[.,]\d+)?)/i,
    ];

    for (const pattern of salaryPatterns) {
      const match = text.match(pattern);
      if (match) {
        return {
          min: parseFloat(match[1].replace(',', '')),
          max: parseFloat(match[2].replace(',', '')),
          currency: text.includes('$') ? 'USD' : 'TRY',
        };
      }
    }

    return null;
  }

  // Helper to detect job type
  detectJobType(text) {
    const types = {
      'full-time': /full[- ]time|tam[- ]zamanlı/i,
      'part-time': /part[- ]time|yarı[- ]zamanlı/i,
      'contract': /contract|sözleşmeli|kontrat/i,
      'internship': /intern|staj/i,
      'freelance': /freelance|serbest/i,
    };

    for (const [type, pattern] of Object.entries(types)) {
      if (pattern.test(text)) {
        return type;
      }
    }

    return 'full-time';
  }

  // Helper to detect work model
  detectWorkModel(text) {
    const models = {
      'remote': /remote|uzaktan|work from home/i,
      'hybrid': /hybrid|hibrit/i,
      'on-site': /on[- ]site|ofis|office/i,
    };

    for (const [model, pattern] of Object.entries(models)) {
      if (pattern.test(text)) {
        return model;
      }
    }

    return 'on-site';
  }
}

module.exports = new ScraperService();
