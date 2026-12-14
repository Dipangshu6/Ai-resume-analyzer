import type { ActionArgs } from "@remix-run/node";
import { prepareInstructions } from "~/Constants/index";
import { reviewResumeWithOpenRouter } from "~/lib/openrouter.server";

export const action = async ({ request }: ActionArgs) => {
  const form = await request.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "Pdf not received" }, { status: 400 });
  }

  const prompt = await prepareInstructions({
    jobTitle: form.get('jobTitle') ?? '',
    jobDescription: form.get('jobDescription') ?? '',
  });

  try {
    const feedback = await reviewResumeWithOpenRouter(file, prompt);
    return Response.json({ feedback });
  } catch (error) {
    return Response.json({ error: "Analysis failed" }, { status: 502 });
  }
};


