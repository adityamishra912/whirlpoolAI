
import { NextRequest, NextResponse } from "next/server";
import { Client } from "@gradio/client";

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "A valid prompt is required." },
        { status: 400 }
      );
    }

    const token = process.env.HF_TOKEN;
    const spaceId = process.env.HF_SPACE_ID;

    if (!token || !token.startsWith("hf_") || !spaceId) {
      throw new Error("Invalid Hugging Face configuration.");
    }

    const client = await Client.connect(spaceId, {
      token: token as `hf_${string}`,
    });

    const result = await client.predict<string[]>(
      "/predict",
      { prompt }
    );

    console.log("Gradio response:", result.data);

    const response = result.data[0];

    if (typeof response !== "string") {
      throw new Error("Invalid response received from Qwen.");
    }

    return NextResponse.json({ response });

  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "Unable to generate a response." },
      { status: 500 }
    );
  }
}
