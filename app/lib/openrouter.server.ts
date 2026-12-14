import { OpenRouter } from "@openrouter/sdk";
import { log } from "console";

const client = new OpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function reviewResumeWithOpenRouter(
  pdf: File,
  prompt: string,
): Promise<Feedback> {
  const fileData = `data:application/pdf;base64,${Buffer.from(
    await pdf.arrayBuffer(),
  ).toString("base64")}`;

  const response = await client.responses.send({
    responsesRequest: {
      models: [
        "nvidia/nemotron-3-ultra-550b-a55b:free",
        "meta/muse-ember-1.1:free",
      ],
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: prompt },
            {
              type: "input_file",
              filename: pdf.name,
              fileData,
            },
          ],
        },
      ],
      stream: false,
    },
  });

  // Extract the output text, parse its JSON, and validate it as Feedback.
  console.log("OpenRouter response:", JSON.stringify(response));
}

