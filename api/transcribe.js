// Vercel Node.js function. No external multipart parser or build step.
// Forward the original multipart upload to Sarvam without exposing the key.
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).send('Method not allowed.'); }
  const key = process.env.SARVAM_API_KEY;
  if (!key) return res.status(500).send('SARVAM_API_KEY is not configured.');
  const type = req.headers['content-type'] || '';
  if (!type.toLowerCase().includes('multipart/form-data') || !type.includes('boundary=')) return res.status(400).send('Expected multipart/form-data with boundary.');
  try {
    // Vercel can pre-populate req.body depending on the runtime. Handle either case.
    let body;
    if (Buffer.isBuffer(req.body)) body = req.body;
    else if (typeof req.body === 'string') body = Buffer.from(req.body);
    else {
      const parts = []; let size = 0;
      for await (const part of req) {
        const chunk = Buffer.isBuffer(part) ? part : Buffer.from(part);
        size += chunk.length;
        if (size > 4 * 1024 * 1024) return res.status(413).send('Audio upload exceeds the allowed size.');
        parts.push(chunk);
      }
      body = Buffer.concat(parts);
    }
    if (!body.length) return res.status(400).send('Audio upload is empty.');
    if (body.length > 4 * 1024 * 1024) return res.status(413).send('Audio upload exceeds the allowed size.');
    const upstream = await fetch('https://api.sarvam.ai/speech-to-text', {
      method: 'POST', headers: { 'api-subscription-key': key, 'Content-Type': type },
      body, signal: AbortSignal.timeout(60000)
    });
    const raw = await upstream.text();
    if (!upstream.ok) return res.status(upstream.status).type('text/plain').send(raw);
    let data;
    try { data = JSON.parse(raw); } catch { return res.status(502).type('text/plain').send(raw); }
    if (typeof data.transcript !== 'string') return res.status(502).type('text/plain').send(raw);
    return res.status(200).json(data);
  } catch (err) { return res.status(500).send(err.message); }
};
module.exports.config = { api: { bodyParser: false } };
