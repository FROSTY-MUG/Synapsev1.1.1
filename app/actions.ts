"use server";

import Groq from "groq-sdk";

export async function getAIInsights(contextData: any) {
  const apiKey = process.env.GROQ_API_KEY;
  
  if (!apiKey) {
    return {
      error: "GROQ_API_KEY is not set. Please configure it in your environment variables.",
    };
  }

  try {
    const groq = new Groq({ apiKey });

    const prompt = `
      You are an expert Financial Planning & Analysis (FP&A) AI assistant.
      Analyze the following financial data and provide 3-4 key insights, potential risks, and strategic recommendations.
      Keep it concise, professional, and actionable. Format as markdown.
      
      Data Context:
      ${JSON.stringify(contextData, null, 2)}
    `;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a senior FP&A analyst providing insights to the CFO.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      model: "llama3-8b-8192", // Using a fast, standard model available on Groq
      temperature: 0.5,
      max_tokens: 1024,
    });

    return {
      content: chatCompletion.choices[0]?.message?.content || "No insights generated.",
    };
  } catch (error: any) {
    console.error("Groq API Error:", error);
    return {
      error: error.message || "Failed to generate AI insights.",
    };
  }
}
