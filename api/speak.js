const LANGUAGES = new Set(['hi-IN','te-IN','ta-IN','en-IN']);
module.exports = async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'POST') {res.setHeader('Allow','POST');return res.status(405).send('Method not allowed.');}
  const key=process.env.SARVAM_API_KEY;
  if (!key) return res.status(500).send('SARVAM_API_KEY is not configured.');
  try {
    const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
    const {text,target_language_code,speaker}=body||{};
    if(typeof text!=='string'||!text.trim())return res.status(400).send('Non-empty text is required.');
    if(text.length>2500)return res.status(400).send('Readback text exceeds 2,500 characters.');
    if(!LANGUAGES.has(target_language_code))return res.status(400).send('Unsupported target language.');
    if(typeof speaker!=='string'||!speaker.trim())return res.status(400).send('An explicit speaker is required.');
    const upstream=await fetch('https://api.sarvam.ai/text-to-speech',{
      method:'POST',headers:{'api-subscription-key':key,'Content-Type':'application/json'},
      body:JSON.stringify({text:text.trim(),language_code:target_language_code,model:'bulbul:v3',speaker:speaker.trim(),pace:1.0}),
      signal:AbortSignal.timeout(60000)
    });
    const raw=await upstream.text();
    if(!upstream.ok)return res.status(upstream.status).type('text/plain').send(raw);
    let data;
    try{data=JSON.parse(raw)}catch{return res.status(502).type('text/plain').send(raw)}
    if(!Array.isArray(data.audios)||!data.audios.length||typeof data.audios[0]!=='string')return res.status(502).type('text/plain').send(raw);
    return res.status(200).json({audios:data.audios});
  }catch(err){return res.status(500).send(err.message)}
};
