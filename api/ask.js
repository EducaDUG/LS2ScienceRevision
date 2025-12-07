export default async function handler(req, res) {
  // 1. Setup - Allow your specific Vercel URL to access this
  const allowedOrigins = [
    "https://ls-2-science-revision.vercel.app", // Your actual URL
    "http://localhost:3000"                     // For testing on your computer
  ];

  const origin = req.headers.origin || "";
  
  // CORS configuration (Security headers)
  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle the "pre-flight" check browser does automatically
  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  // Only allow POST requests (sending data)
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // 2. Get the message from the front-end
    const { message } = req.body || {};
    if (!message) {
      return res.status(400).json({ error: "Missing message" });
    }

    // 3. Get the API Key securely from Vercel Settings
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Backend Config Error: No GEMINI_API_KEY found." });
    }

    // 4. Call Google Gemini
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const geminiResponse = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: message }] }],
      }),
    });

    const data = await geminiResponse.json();

    // 5. Send the answer back to your website
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response from AI.";
    return res.status(200).json({ reply: text });

  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "Server error processing request" });
  }
}
