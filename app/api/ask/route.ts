import OpenAI from "openai";
import { NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { question } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { error: "Ongeldige vraag" },
        { status: 400 }
      );
    }

    const response = await client.responses.create({
      model: "gpt-4o",
      instructions:
        "Beantwoord de vraag in het Nederlands, duidelijk en beknopt.",
      input: question,
    });

    const answer =
      (response as any).output_text ?? "Geen antwoord ontvangen";

    return NextResponse.json({
      answer,
      sources: [],
    });
  } catch (e: any) {
    console.error("API crash:", e);
    return NextResponse.json(
      { error: "Serverfout", details: String(e?.message ?? e) },
      { status: 500 }
    );
  }
}