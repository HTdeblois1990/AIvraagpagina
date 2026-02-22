import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: Request) {
  try {
    const { vraag } = await req.json();

    if (!vraag) {
      return NextResponse.json({ answer: response.choices[0].message.content });
      );
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY!,
    });

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: "Je bent een behulpzame assistent." },
        { role: "user", content: vraag },
      ],
    });

    return NextResponse.json({
      antwoord: completion.choices[0].message.content,
    });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Interne serverfout" },
      { status: 500 }
    );
  }
}