// src/utils/jd.js
// Provide a helper to generate job descriptions (JD) in English only

/**
 * Generate a JD text in English
 * @param {string} title - Job title
 * @param {string} skills - Comma-separated skills string
 * @returns {string} JD text
 */
export function generateJD(title = 'Untitled Position', skills = '') {
  const skillsText = skills?.trim() ? skills : 'relevant tech stack';

  return `【Job Title】${title}
【Responsibilities】
1. Own design and development of ${title} related modules;
2. Collaborate with Product/Design/QA to ensure quality and delivery efficiency;
3. Continuously optimize performance and user experience;

【Requirements】
1. Familiar with: ${skillsText};
2. Strong communication, collaboration and problem-solving skills;
3. Hands-on project experience is preferred.`;
}
