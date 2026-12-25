export default function handler(_req, res) {
  const fullSha = process.env.VERCEL_GIT_COMMIT_SHA || 'unknown';
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    status: 'ok',
    roll_no: process.env.UNIVERSITY_ROLL_NO || '25B01010842',
    problem: 'Problem 2: CloudWise (service-model and cost advisor)',
    commit: fullSha === 'unknown' ? fullSha : fullSha.slice(0, 7),
  });
}
