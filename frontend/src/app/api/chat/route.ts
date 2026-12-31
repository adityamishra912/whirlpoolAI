import { NextRequest, NextResponse } from "next/server";
import { Client } from "@gradio/client";

export async function POST(request: NextRequest) {
  try {
    const { prompt, modelId } = await request.json();
    if (typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json({ error: "A valid prompt is required." }, { status: 400 });
    }
    // The currently deployed Space serves this model only. Add an explicit
    // server-side route before enabling any additional model in Firestore.
    if (modelId && modelId !== "Qwen/Qwen3.5-2B") {
      return NextResponse.json({ error: "This model does not have an inference endpoint configured yet." }, { status: 400 });
    }
    const token = process.env.HF_TOKEN;
    const spaceId = process.env.HF_SPACE_ID;
    if (!token || !token.startsWith("hf_") || !spaceId) {
      return NextResponse.json({ error: "Hugging Face is not configured on the server." }, { status: 503 });
    }
    const client = await Client.connect(spaceId, { token: token as `hf_${string}` });
    const result = await client.predict<string[]>("/predict", { prompt });
    const response = result.data[0];
    if (typeof response !== "string") throw new Error("Invalid response received from the model.");
    return NextResponse.json({ response });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: "Unable to generate a response." }, { status: 500 });
  }
}
