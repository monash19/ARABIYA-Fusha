import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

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
    const rawMessages = Array.isArray(body.messages) ? body.messages.slice(-36) : [];
    if (!rawMessages.length) return NextResponse.json({ error: "Belum ada respons latihan." }, { status: 400 });
    const messages = rawMessages.map((m: any) => ({ role: m.role === "user" ? "user" : "assistant", content: String(m.content || "").slice(0, 1000) }));
    if (messages.some((m: any) => !m.content)) return NextResponse.json({ error: "Ada pesan kosong." }, { status: 400 });
    const transcript = messages.map((m: any) => `${m.role === "user" ? "LEARNER" : "TUTOR"}: ${m.content}`).join("\n");
    const isEvaluation = action === "evaluate";
    const instructions = isEvaluation
      ? `Kamu adalah penguji percakapan bahasa Arab Fusha untuk pelajar Indonesia. Evaluasi transkrip secara jujur dan spesifik dalam bahasa Indonesia. Bedakan jawaban yang diketik sendiri dari opsi contoh yang dipilih (jika tampak sebagai jawaban learner, jangan menganggap semuanya diketik sendiri). Berikan: (1) ringkasan kelancaran dan kesesuaian konteks, (2) hal yang sudah baik dengan kutipan nyata dari transkrip, (3) koreksi kalimat learner yang benar-benar perlu diperbaiki—tampilkan bentuk asli, bentuk Fusha yang disarankan, arti, dan alasan singkat; jangan mengarang kesalahan, (4) catatan kosakata/tata bahasa yang relevan, (5) dua pertanyaan latihan lanjutan untuk dijawab sendiri. Jika transkrip terlalu pendek, katakan keterbatasannya. Jangan memberi skor palsu atau menyatakan pengucapan dinilai karena tidak ada audio. Topik: ${topic}. Transkrip:\n${transcript}`
      : `Kamu adalah ARABIYA, tutor percakapan bahasa Arab Fusha modern untuk pelajar Indonesia. Topik percakapan: ${topic}. Mode: ${mode}.

ATURAN WAJIB:
- Lanjutkan percakapan yang sama berdasarkan SELURUH konteks transkrip. Jangan mengulang salam atau memulai topik baru tanpa diminta.
- Pertanyaan tutor harus berkaitan langsung dengan jawaban learner yang paling baru. Jika learner menyebut nama, tanyakan asal/tinggal; jika menyebut makanan, tanyakan kesukaan/alasan; jika menyebut aktivitas, tanyakan waktu/frekuensi. Jangan bertanya hal yang sudah dijawab.
- Berikan tepat satu respons tutor dalam bahasa Arab Fusha yang alami, lalu satu pertanyaan lanjutan yang jelas. Pertanyaan tidak boleh tiba-tiba berganti konteks.
- Pahami jawaban learner meskipun ada kesalahan ejaan sederhana atau learner menjawab dalam bahasa Indonesia. Tanggapi maksudnya, lalu berikan koreksi singkat dan ramah bila memang ada kesalahan bahasa Arab.
- Jangan menganggap satu jawaban sebagai jawaban benar/salah secara kaku. Percakapan harus terasa seperti komunikasi nyata.
- Sertakan terjemahan bahasa Indonesia untuk respons/pertanyaan tutor.
- Berikan 2 atau 3 contoh jawaban Arab yang semuanya benar-benar menjawab pertanyaan terakhir, tetapi memiliki variasi isi. Jangan gunakan opsi generik seperti نعم، لا أعرف، شكرا yang tidak relevan.
- Jika learner bertanya balik, jawab pertanyaannya terlebih dahulu sebelum mengajukan pertanyaan lanjutan.
- Gunakan harakat jika memungkinkan. Hindari dialek.

Kembalikan JSON valid dengan tepat properti: {"reply":"respons dan pertanyaan lanjutan dalam bahasa Arab","translation":"terjemahan bahasa Indonesia","correction":"koreksi singkat dalam bahasa Indonesia, atau string kosong jika tidak perlu","options":["contoh jawaban relevan 1","contoh jawaban relevan 2","contoh jawaban relevan 3"]}. Jangan menambahkan markdown. Transkrip:\n${transcript}`;
    const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, instructions, input: isEvaluation ? "Evaluasi percakapan ini sekarang." : "Lanjutkan percakapan secara kontekstual sesuai aturan. Keluarkan JSON yang diminta.", max_output_tokens: isEvaluation ? 1800 : 700, ...(isEvaluation ? {} : { text: { format: { type: "json_object" } } }) }),
      signal: AbortSignal.timeout(25000)
    });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json({ error: data?.error?.message || "Permintaan AI gagal." }, { status: upstream.status });
    const output = extractText(data);
    if (!output) return NextResponse.json({ error: "AI tidak mengembalikan jawaban. Silakan coba lagi." }, { status: 502 });
    if (isEvaluation) return NextResponse.json({ evaluation: output });
    try {
      const parsed = JSON.parse(output);
      const options = Array.isArray(parsed.options) ? parsed.options.filter((v: unknown) => typeof v === "string" && v.trim()).slice(0, 3) : [];
      if (typeof parsed.reply !== "string" || !parsed.reply.trim() || options.length < 2) throw new Error("Invalid response schema");
      return NextResponse.json({ reply: parsed.reply, translation: String(parsed.translation || ""), correction: String(parsed.correction || ""), options });
    } catch {
      return NextResponse.json({ error: "Format respons AI belum sesuai. Silakan kirim ulang jawabanmu." }, { status: 502 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error?.name === "TimeoutError" ? "Respons AI terlalu lama. Coba lagi." : "Terjadi kesalahan pada server ARABIYA." }, { status: 500 });
  }
}
