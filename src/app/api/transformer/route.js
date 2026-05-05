export async function POST(req) {
  try {
    const { input, mode, tone, target } = await req.json();

    if (!input?.trim()) {
      return Response.json({ error: "Text is required" }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return Response.json({ error: "Missing API key" }, { status: 500 });
    }

    // 🧠 Prompt builder
    let instruction = "You are a helpful AI assistant. Be clear and concise.";

    if (mode === "summarize") {
      instruction += " Summarize into 5 bullet points.";
    } else if (mode === "rewrite") {
      instruction += ` Rewrite in ${tone || "simple"} tone.`;
    } else if (mode === "translate") {
      instruction += ` Translate to ${target || "English"}.`;
    }

    // ✅ Groq API (llama-3.1-8b-instant)
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant", // ✅ active free model
        max_tokens: 1024,
        messages: [
          { role: "system", content: instruction },
          { role: "user", content: `Text:\n${input}` },
        ],
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Groq API Error:", data);
      return Response.json(
        { error: data.error?.message || "API failed" },
        { status: 500 }
      );
    }

    const output = data?.choices?.[0]?.message?.content || "";

    return Response.json({ output });

  } catch (err) {
    console.error("🔥 SERVER ERROR:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}