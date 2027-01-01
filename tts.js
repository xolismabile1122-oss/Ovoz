const VOICES = {
  davronbek: "agoC45V78njTIxYzwmSb",
  asilbek:   "fytsqG6MLzC2aCSw7MLa",
  sarhad:    "rwtcHtZgYU6HN2zLNBlf",
  mirjalol:  "cfWx14ZbaEUT4BjIA5tH",
  mirzaev:   "RaNVfTYq3HYeFPLng6XN",
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("POST kerak");
  const { text, voice, stability } = req.body || {};
  if (!text || text.length > 1500) return res.status(400).send("Matn juda uzun");
  const voiceId = VOICES[voice] || VOICES.davronbek;

  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      model_id: "eleven_v4",
      voice_settings: {
        stability: [0, 0.5, 1].includes(stability) ? stability : 0.5,
        similarity_boost: 0.85,
      },
    }),
  });
  if (!r.ok) return res.status(r.status).send(await r.text());
  const buf = Buffer.from(await r.arrayBuffer());
  res.setHeader("Content-Type", "audio/mpeg");
  res.send(buf);
}
