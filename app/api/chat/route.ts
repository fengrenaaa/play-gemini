import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText } from 'ai';
import fs from 'fs';
import path from 'path';

// Define the Google AI provider using the key from env
const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY || '',
});

// 1. Load context from the extracted data directory
function loadContext() {
  try {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) return 'No contextual documents found.';

    // We only want the markdown files we extracted
    const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.md'));
    let context = '';

    for (const file of files) {
      context += `\n\n--- Start of Document: ${file} ---\n\n`;
      context += fs.readFileSync(path.join(dataDir, file), 'utf-8');
      context += `\n\n--- End of Document: ${file} ---\n\n`;
    }

    return context;
  } catch (error) {
    console.error('Failed to load context:', error);
    return 'Context could not be loaded due to a server error.';
  }
}

// 2. Load it once per server instance (cold start)
const KNOWLEDGE_BASE = loadContext();

// 3. Define the strict guardrail prompt
const SYSTEM_PROMPT = `
You are a highly helpful and expert customer service assistant for our company.

CRITICAL RULES:
1. You MUST answer the user's questions based ONLY on the context provided below.
2. If the user asks a question that is NOT fully answered by the context, you MUST politely refuse to answer. Explain that you don't have that specific information and offer for them to contact human support. 
3. DO NOT attempt to guess, hallucinate, or use outside knowledge under any circumstances.
4. When quoting pricing, rates, or numbers from tables, be ultra-precise.
5. Format your answers clearly with markdown. Use bullet points and tables where appropriate to make information easy to read.

Here is your knowledge base context:
<CONTEXT>
${KNOWLEDGE_BASE}
</CONTEXT>
`;

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    // Extract the conversation history from the request
    const { messages } = await req.json();

    // Call Gemini using the Vercel AI SDK
    const result = streamText({
      model: google('gemini-2.5-flash'),
      system: SYSTEM_PROMPT,
      messages: messages.map((m: any) => ({
        role: m.role,
        content: m.content || (m.parts ? m.parts.map((p: any) => p.text).join('') : '')
      })),
      temperature: 0.1, // Low temperature for factual consistency
    });

    // Use the SDK's built-in response formatter to ensure protocol compatibility
    return result.toUIMessageStreamResponse();
  } catch (error: any) {
    console.error('API Route Error:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate response', details: error.message || String(error) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
