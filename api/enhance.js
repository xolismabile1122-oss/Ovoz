export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("POST kerak");
  const { text } = req.body || {};
  if (!text) return res.status(400).send("Matn yo'q");
  if (text.includes("[")) return res.json({ text }); // qo'lda belgi bor

  const prompt = `You add ElevenLabs audio tags to Uzbek text for expressive narration.
Rules:
- NEVER change, add, or remove any word of the original text. Keep punctuation.
- Insert ONLY these gentle tags: [thoughtful] [calm] [inspiring] [short pause]. No other tags allowed.
- NEVER use [whisper] [annoyed] [sighs] [excited] [sad] or any tag that changes the voice identity.
- Maximum one tag per sentence, and skip some sentences entirely. Less is more.
- Choose tags by the meaning and emotion of each sentence, like a voice director.
- Add [short pause] after "..." and before dramatic turns.
- The narrator voice must stay the same person throughout; tags only guide mood and pauses.
- Return ONLY the tagged text, nothing else.

Text:
${text}`;

  try {
    const r = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      { method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7 } }) });
    if (!r.ok) return res.json({ text }); // xato bo'lsa asl matn
    const d = await r.json();
    const out = d.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    res.json({ text: out || text });
  } catch { res.json({ text }); }
}
