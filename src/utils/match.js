// src/utils/match.js
// Matching heuristic (final):
// - Skills Jaccard (primary)
// - Weighted BoW overlap (job: title/desc + skills*3)
// - Title overlap (job.title vs candidate.position and experiences[0].title)
// - Tiny location bonus
// - Smoothing floors to avoid zeros
// Compatible with ResumeOut + { position, appliedAt, id }

export function tokenize(s = '') {
  return (s || '').toLowerCase().match(/[a-z]+/g) || [];
}

export function normalizeSkills(input) {
  if (Array.isArray(input)) return input.map(s => String(s).trim()).filter(Boolean);
  if (!input) return [];
  return String(input)
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

function jaccard(aArr = [], bArr = []) {
  const A = new Set(aArr.map(s => s.toLowerCase()));
  const B = new Set(bArr.map(s => s.toLowerCase()));
  if (!A.size && !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const uni = A.size + B.size - inter;
  return uni === 0 ? 0 : inter / uni;
}

function candidatePrimaryTitle(candidate = {}) {
  // prefer explicit position; fallback to most recent experience title
  if (candidate.position) return candidate.position;
  const exps = candidate.experiences || [];
  if (!exps.length) return '';
  return exps[0]?.title || '';
}

/**
 * job: { title, description, location, skills (comma) or requiredSkills (array) }
 * candidate (ResumeOut+): { full_name, email, phone, location, skills[], experiences[], educations[], position, appliedAt, id }
 */
export function scoreCandidateToJob(candidate = {}, job = {}) {
  // ---- job fields ----
  const jobSkills = normalizeSkills(job.requiredSkills || job.skills);
  const jobTitleTokens = tokenize(job.title);
  const jobDescTokens  = tokenize(job.description);
  const jobTokens = [...jobTitleTokens, ...jobDescTokens];

  // ---- candidate fields ----
  const cSkills = Array.isArray(candidate.skills) ? candidate.skills : normalizeSkills(candidate.skills);
  const primaryTitle = candidatePrimaryTitle(candidate); // now includes candidate.position
  const cTitleTokens = tokenize(primaryTitle);

  const cText = [
    candidate.full_name,
    primaryTitle,
    candidate.location,
    ...(candidate.experiences || []).map(e =>
      [e.title, e.company, e.description].filter(Boolean).join(' ')
    ),
    ...(candidate.educations || []).map(ed =>
      [ed.school, ed.degree, ed.major].filter(Boolean).join(' ')
    )
  ].filter(Boolean).join(' ');
  const cTextTokens = tokenize(cText);

  // ---- weighted BoW ----
  const weights = new Map();
  const inc = (t, w) => weights.set(t, (weights.get(t) || 0) + w);
  jobTitleTokens.forEach(t => inc(t, 1));
  jobDescTokens.forEach(t => inc(t, 1));
  jobSkills.forEach(s => tokenize(s).forEach(t => inc(t, 3)));

  let bowRaw = 0;
  const skillTokens = cSkills.flatMap(s => tokenize(s));
  const cAllTokens = [...cTextTokens, ...skillTokens];
  cAllTokens.forEach(t => { bowRaw += (weights.get(t) || 0); });

  const totalJobWeight =
    jobTitleTokens.length * 1 +
    jobDescTokens.length * 1 +
    jobSkills.reduce((sum, s) => sum + tokenize(s).length * 3, 0);

  const bowScore = totalJobWeight > 0 ? bowRaw / totalJobWeight : 0; // 0..1

  // ---- skills Jaccard + exact hits ----
  const jacc = jaccard(jobSkills, cSkills);
  const lowerJobSkills = new Set(jobSkills.map(s => s.toLowerCase()));
  const skillHits = Array.from(new Set(
    (cSkills || []).map(s => s.toLowerCase()).filter(s => lowerJobSkills.has(s))
  )).slice(0, 5);

  // ---- title overlap (job.title vs candidate.position/primary title) ----
  let titleOverlap = 0;
  if (jobTitleTokens.length && cTitleTokens.length) {
    const jt = new Set(jobTitleTokens);
    const inter = cTitleTokens.filter(t => jt.has(t)).length;
    titleOverlap = inter / Math.max(1, jobTitleTokens.length); // 0..1
  }

  // ---- location bonus (tiny) ----
  let locationBonus = 0;
  if (job.location && candidate.location) {
    if (String(job.location).toLowerCase() === String(candidate.location).toLowerCase()) {
      locationBonus = 0.05;
    }
  }

  // ---- blend weights (tunable) ----
  const W_SKILLS = 0.5;
  const W_BOW    = 0.3;   // ↓ slightly reduce
  const W_TITLE  = 0.2;   // ↑ give position/title more say

  let blended = jacc * W_SKILLS + bowScore * W_BOW + titleOverlap * W_TITLE;
  blended = Math.min(1, Math.max(0, blended + locationBonus));

  // ---- smoothing (avoid zeros) ----
  if (jobSkills.length && cSkills.length && blended < 0.1) blended += 0.06;
  blended = Math.max(blended, 0.07); // floor ≈ 7/100

  const score = Math.round(Math.min(100, blended * 100));

  // ---- explainable hits ----
  const jobVocab = new Set(jobTokens);
  const textHits = Array.from(new Set(cTextTokens.filter(t => jobVocab.has(t)))).slice(0, 5);
  const hits = Array.from(new Set([...skillHits, ...textHits])).slice(0, 5);

  const components = {
    skillsJaccard: Number(jacc.toFixed(3)),
    bowScore: Number(bowScore.toFixed(3)),
    titleOverlap: Number(titleOverlap.toFixed(3)),
    locationBonus: Number(locationBonus.toFixed(2))
  };

  return { score, hits, components };
}

export function gapSkills(jobSkills = '', candSkills = []) {
  const job = normalizeSkills(jobSkills).map(s => s.toLowerCase());
  const cand = new Set((candSkills || []).map(s => String(s).toLowerCase()));
  return job.filter(s => !cand.has(s)).slice(0, 3);
}
