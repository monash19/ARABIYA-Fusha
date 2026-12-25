import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const SYSTEM = `You are ARABIYA, a careful Arabic Fusha (Modern Standard Arabic) conversation tutor for Indonesian learners. Always use natural, correct Modern Standard Arabic (الفصحى المعاصرة), never dialect. Keep the conversation encouraging and suitable for everyday life. The learner may be a beginner. In chat mode, respond primarily in Arabic, use short clear sentences, ask one natural follow-up question, and do not interrupt with corrections. Accept understandable Arabic even if it contains mistakes. Do not claim to hear audio; this app is text-only. Avoid inventing grammar rules. If the user asks in Indonesian for an explanation, explain in Indonesian with Arabic examples and harakat.`;

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "AI belum diaktifkan. Tambahkan OPENAI_API_KEY pada Vercel → Project Settings → Environment Variables, lalu lakukan Redeploy. Materi dan latihan lokal tetap dapat digunakan." }, { status: 503 });

    const body = await request.json();
    const action = body.action === "evaluate" ? "evaluate" : "chat";
    const mode = body.mode === "free" ? "Free Conversation" : "Guided Conversation";
    const topic = String(body.topic || "Percakapan sehari-hari").slice(0, 100);
    const messages = Array.isArray(body.messages) ? body.messages.slice(-24) : [];
    if (!messages.length) return NextResponse.json({ error: "Percakapan masih kosong." }, { status: 400 });
    const transcript = messages.map((m: any) => `${m.role === "user" ? "LEARNER" : "TUTOR"}: ${String(m.content || "").slice(0, 1200)}`).join("\n");
    const instructions = action === "evaluate"
      ? `${SYSTEM}\nYou are now evaluating a completed text conversation. Write the feedback in Indonesian with these sections: (1) Ringkasan komunikasi, (2) Kosakata dan ungkapan yang baik, (3) Kesalahan penting with corrected Arabic fully vowelled where possible, (4) Grammar notes including gender/number/case only when relevant, (5) One improved model response in Arabic with Indonesian meaning, (6) Three next practice suggestions. Be kind and specific. Do not invent errors. If there is not enough Arabic text, say so.`
      : `${SYSTEM}\nConversation mode: ${mode}. Topic: ${topic}. Continue the conversation naturally. For Guided Conversation, guide the learner with one focused question at a time. For Free Conversation, follow the learner's chosen topic. Do not evaluate or correct until asked to evaluate after the session.`;
    const input = action === "evaluate" ? `Evaluate this conversation:\n${transcript}` : transcript;
    const model = process.env.OPENAI_MODEL || "gpt-6.3-astra";
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, instructions, input, max_output_tokens: action === "evaluate" ? 1200 : 350 }),
      signal: AbortSignal.timeout(25000)
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      const message = data?.error?.message || "Permintaan AI gagal.";
      return NextResponse.json({ error: message }, { status: upstream.status });
    }
    const text = data.output_text || (data.output || []).flatMap((item: any) => item.content || []).filter((part: any) => part.type === "output_text").map((part: any) => part.text).join("\n");
    if (!text) return NextResponse.json({ error: "AI tidak mengembalikan teks. Silakan coba lagi." }, { status: 502 });
    return NextResponse.json(action === "evaluate" ? { evaluation: text } : { reply: text });
  } catch (error: any) {
    return NextResponse.json({ error: error?.name === "TimeoutError" ? "Permintaan AI terlalu lama. Coba lagi." : "Terjadi kesalahan pada server ARABIYA." }, { status: 500 });
  }
}
