import { NextResponse } from "next/server";
import OpenAI from "openai";

type Result = {
  type: "coding" | "technical" | "behavioral";
  answer: string;
  key_points: string[];
  code: string | null;
  complexity: { time: string; space: string };
  explanation: string;
};

const fallback = (question: string): Result => {
  const q = question.toLowerCase();
  const coding = /write|implement|code|function|algorithm|array|leetcode|sql query|class /.test(q);
  const behavioral = /tell me about yourself|strength|weakness|conflict|failure|challenge|leadership|why do you want/.test(q);
  if (coding) return {
    type: "coding",
    answer: "Start by clarifying inputs and edge cases, choose the simplest suitable data structure, then implement and validate with an example.",
    key_points: ["Clarify requirements", "Choose the data structure", "State the invariant", "Test edge cases"],
    code: "def solve(items):\n    # Replace with the problem-specific implementation\n    return items",
    complexity: { time: "Depends on the algorithm", space: "Depends on the algorithm" },
    explanation: "Walk through the algorithm on one example and finish with time and space complexity."
  };
  if (behavioral) return {
    type: "behavioral",
    answer: "Use a specific example and structure it as Situation, Task, Action and Result. Focus on what you personally did and finish with what you learned.",
    key_points: ["Specific example", "Your actions", "Measurable result", "Lesson learned"],
    code: null,
    complexity: { time: "N/A", space: "N/A" },
    explanation: ""
  };
  return {
    type: "technical",
    answer: "Give a direct definition, explain how it works, provide a practical example, and mention the main trade-off or limitation.",
    key_points: ["Definition", "How it works", "Example", "Trade-off"],
    code: null,
    complexity: { time: "N/A", space: "N/A" },
    explanation: ""
  };
};

export async function POST(req: Request) {
  const body = await req.json();
  const question = String(body.question ?? "").trim();
  if (!question) return NextResponse.json({ error: "Question is required" }, { status: 400 });

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(fallback(question));
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const model = process.env.OPENAI_MODEL || "gpt-5.6";
    const response = await client.responses.create({
      model,
      input: [
        {
          role: "system",
          content: `You are an interview assistant. Return ONLY valid JSON matching this schema:
{
 "type":"coding|technical|behavioral",
 "answer":"concise interview-ready answer",
 "key_points":["..."],
 "code":"string or null",
 "complexity":{"time":"...","space":"..."},
 "explanation":"brief explanation"
}
For coding questions, provide correct runnable code in the requested language and accurate complexity. For behavioral questions, write a natural first-person answer but do not invent personal facts; use a customizable template when facts are unknown. Keep answers concise.`,
        },
        {
          role: "user",
          content: `Question: ${question}\nPreferred language: ${body.language || "python"}`
        }
      ]
    });

    const text = response.output_text;
    const parsed = JSON.parse(text) as Result;
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json(fallback(question));
  }
}