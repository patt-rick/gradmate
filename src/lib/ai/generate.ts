import Anthropic from "@anthropic-ai/sdk";
import { GenerateRequest, GenerateResponse } from "@/types";

const DISCLAIMER =
  "This is an AI-generated draft. Review and personalize before submitting.";

export async function generateDocument(
  request: GenerateRequest
): Promise<GenerateResponse> {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const { type, userProfile, programName, university, additionalInfo } = request;

  let prompt = "";

  if (type === "sop") {
    prompt = `Write a Statement of Purpose (SOP) for a graduate school application.

Student Profile:
- Field of Study: ${userProfile.fieldOfStudy}
- GPA: ${userProfile.gpa}/4.0
- Citizenship: ${userProfile.citizenship}
- Test Scores: ${JSON.stringify(userProfile.testScores)}
${programName ? `- Applying to: ${programName} at ${university}` : ""}
${additionalInfo ? `- Additional Info: ${additionalInfo}` : ""}

Write a compelling 600-800 word SOP that:
1. Opens with a strong hook about their academic/professional journey
2. Explains their academic background and achievements
3. Discusses relevant research or work experience
4. Explains why this specific program (if provided) or graduate studies in general
5. Outlines career goals after graduation
6. Closes with a strong statement of intent

Format: Flowing prose paragraphs. Professional academic tone.`;
  } else {
    prompt = `Create a professional academic CV/Resume for a graduate school application.

Student Profile:
- Field of Study: ${userProfile.fieldOfStudy}
- GPA: ${userProfile.gpa}/4.0
- Citizenship: ${userProfile.citizenship}
- Test Scores: ${JSON.stringify(userProfile.testScores)}
${additionalInfo ? `- Additional Info: ${additionalInfo}` : ""}

Create a comprehensive CV template with the following sections:
1. Personal Information (placeholder fields)
2. Education (with GPA noted)
3. Research Experience
4. Work Experience
5. Publications/Presentations (if applicable)
6. Awards & Honors
7. Skills & Certifications
8. Languages
9. References

Format: Clean, academic CV format. Use clear section headers. Include [PLACEHOLDER] for information the student needs to fill in.`;
  }

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0].type === "text" ? message.content[0].text : "";

  return { content, disclaimer: DISCLAIMER };
}
