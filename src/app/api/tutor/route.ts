import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const SYSTEM = `You are ARABIYA, a professional Arabic Fusha (Modern Standard Arabic) conversation tutor for Indonesian learners. Use only natural, correct contemporary Fusha, never regional dialect. The app is strictly multiple-choice: the learner cannot type answers. For every conversation turn, return exactly one short Arabic question or prompt and 3 or 4 selectable Arabic response options. The options must be meaningfully different, grammatically correct, and contextually suitable; include a mix of concise beginner-friendly and slightly richer responses. Do not ask the learner to type, write, or speak. Keep the conversation coherent and adapt your next question to the selected option. Never correct during conversation; corrections happen only after the learner ends the session. Avoid repetitive generic praise. Use diacritics (harakat) where practical. Return JSON only.`;

function extractText(data: any): string {
  return data.output_text || (data.output || []).flatMap((item: any) => item.content || []).filter((part: any) => part.type === "output_text").map((part: any) => part.text).join("\n");
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "AI Tutor belum diaktifkan. Tambahkan OPENAI_API_KEY pada Vercel → Settings → Environment Variables, lalu Redeploy." }, { status: 503 });
    const body = await request.json();
    const action = body.action === "evaluate" ? "evaluate" : "chat";
    const mode = body.mode === "free" ? "Free Conversation" : "Guided Conversation";
    const topic = String(body.topic || "Percakapan sehari-hari").slice(0, 100);
    const rawMessages = Array.isArray(body.messages) ? body.messages.slice(-30) : [];
    if (!rawMessages.length) return NextResponse.json({ error: "Belum ada respons latihan." }, { status: 400 });
    const messages = rawMessages.map((m: any) => ({ role: m.role === "user" ? "user" : "assistant", content: String(m.content || "").slice(0, 700) }));
    if (messages.some((m: any) => !m.content)) return NextResponse.json({ error: "Ada pesan kosong." }, { status: 400 });
    const transcript = messages.map((m: any) => `${m.role === "user" ? "LEARNER SELECTED" : "TUTOR"}: ${m.content}`).join("\n");
    const isEvaluation = action === "evaluate";
    const instructions = isEvaluation
      ? `You are evaluating a completed multiple-choice Arabic Fusha conversation. Write clear feedback in Indonesian with: 1) Ringkasan kemampuan komunikasi, 2) Respons yang sudah tepat (quote the selected Arabic option and explain), 3) Respons yang bisa ditingkatkan (offer a better Fusha alternative and translation), 4) Catatan tata bahasa (only real relevant points, including agreement, verb form, number/gender, and al-'adad wa al-ma'dud when applicable), 5) Three targeted practice recommendations. Because the learner selected from options, do not claim they independently composed the sentences. Be specific, encouraging, and honest. Do not invent mistakes. Transcript: ${transcript}`
      : `${SYSTEM}\nMode: ${mode}. Topic: ${topic}. Continue from the learner's last selected option. Respond with a JSON object containing exactly: {"reply":"one Arabic question or prompt","options":["Arabic option 1","Arabic option 2","Arabic option 3","Arabic option 4"]}. No extra keys, no markdown. Ensure each option is a complete response the learner can select. Transcript: ${transcript}`;
    const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, instructions: isEvaluation ? instructions : instructions, input: isEvaluation ? "Evaluate the completed conversation now." : "Continue the conversation with the next question and selectable answers.", max_output_tokens: isEvaluation ? 1400 : 500, ...(isEvaluation ? {} : { text: { format: { type: "json_object" } } }) }),
      signal: AbortSignal.timeout(25000)
    });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json({ error: data?.error?.message || "Permintaan AI gagal." }, { status: upstream.status });
    const output = extractText(data);
    if (!output) return NextResponse.json({ error: "AI tidak mengembalikan jawaban. Silakan coba lagi." }, { status: 502 });
    if (isEvaluation) return NextResponse.json({ evaluation: output });
    try {
      const parsed = JSON.parse(output);
      const options = Array.isArray(parsed.options) ? parsed.options.filter((v: unknown) => typeof v === "string").slice(0, 4) : [];
      if (typeof parsed.reply !== "string" || options.length < 2) throw new Error("Invalid response schema");
      return NextResponse.json({ reply: parsed.reply, options });
    } catch {
      return NextResponse.json({ error: "Format respons AI belum sesuai. Silakan kirim ulang pilihanmu." }, { status: 502 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error?.name === "TimeoutError" ? "Respons AI terlalu lama. Coba lagi." : "Terjadi kesalahan pada server ARABIYA." }, { status: 500 });
  }
}
