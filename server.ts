import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-4-hydrogen';

function getAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is missing. Please configure it in the Secrets panel.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '25mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // 1. General AI Study Assistant & Context-Aware Floating Chat
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { messages, context } = req.body as {
        messages: Array<{ role: 'user' | 'assistant'; content: string }>;
        context?: {
          page?: string;
          studentName?: string;
          semester?: string;
          subjects?: string[];
        };
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      const ai = getAIClient();
      const systemInstruction = `You are Study Made Easy AI, an expert academic tutor and college companion for ${context?.studentName || 'a university Computer Science student'} (${context?.semester || 'Semester 5'}).
Current screen context: ${context?.page || 'AI Study Assistant'}.
Active subjects: ${(context?.subjects || ['Data Structures (CS-301)', 'Operating Systems (CS-302)', 'Database Management Systems (CS-303)', 'Computer Networks (CS-304)']).join(', ')}.
Give clear, structured, academically rigorous explanations. Use clean formatting with bullet points, formulas, or concise code snippets when helpful. Never invent fake citations.`;

      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text;
      if (!reply) {
        res.status(502).json({ error: 'AI returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate AI response.';
      res.status(500).json({ error: message });
    }
  });

  // 2. Structured Doubt Solver
  app.post('/api/ai/doubt', async (req: Request, res: Response) => {
    try {
      const { subject, chapter, difficulty, question, imageBase64, imageMimeType } = req.body as {
        subject: string;
        chapter: string;
        difficulty: string;
        question: string;
        imageBase64?: string;
        imageMimeType?: string;
      };

      if (!question?.trim()) {
        res.status(400).json({ error: 'Please enter your doubt or question.' });
        return;
      }

      const ai = getAIClient();
      const parts: Array<{ text?: string; inlineData?: { data: string; mimeType: string } }> = [];

      if (imageBase64 && imageMimeType) {
        parts.push({
          inlineData: {
            data: imageBase64,
            mimeType: imageMimeType,
          },
        });
      }

      parts.push({
        text: `Solve this college-level academic doubt clearly and thoroughly.
Subject: ${subject || 'Computer Science'}
Chapter / Topic: ${chapter || 'General'}
Requested Explanation Level: ${difficulty || 'Intermediate'}
Question: ${question}`,
      });

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [{ role: 'user', parts }],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              stepByStep: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              keyFormulaOrRule: { type: Type.STRING },
              codeExample: { type: Type.STRING },
              diagramConcept: { type: Type.STRING },
              relatedTopics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['title', 'summary', 'stepByStep', 'keyFormulaOrRule', 'diagramConcept', 'relatedTopics'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to solve doubt.';
      res.status(500).json({ error: message });
    }
  });

  // 3. Adaptive Practice Question Generator
  app.post('/api/ai/generate-questions', async (req: Request, res: Response) => {
    try {
      const { subject, chapter, difficulty, questionType, count, examPattern } = req.body as {
        subject: string;
        chapter: string;
        difficulty: string;
        questionType: string;
        count: number;
        examPattern: string;
      };

      const safeCount = Math.min(Math.max(Number(count) || 5, 3), 12);
      const ai = getAIClient();

      const prompt = `Generate ${safeCount} high-quality college-level practice questions.
Subject: ${subject || 'Data Structures & Algorithms'}
Chapter / Topic: ${chapter || 'Core Concepts'}
Difficulty: ${difficulty || 'Medium'}
Question Type: ${questionType || 'Multiple Choice (MCQ)'}
Exam Pattern: ${examPattern || 'University Semester Exam'}

Rules:
- Every question MUST have exactly 4 distinct answer options (strings without "A.", "B." prefixes).
- correctIndex MUST be an integer 0, 1, 2, or 3 corresponding to the exact right option.
- Provide a short helpful hint and a thorough explanation for why the correct option is right.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              setTitle: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    prompt: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    hint: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                    topicTag: { type: Type.STRING },
                  },
                  required: ['id', 'prompt', 'options', 'correctIndex', 'hint', 'explanation', 'difficulty', 'topicTag'],
                },
              },
            },
            required: ['setTitle', 'questions'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate practice questions.';
      res.status(500).json({ error: message });
    }
  });

  // 4. Notes & PDF AI Analyzer (Summary, Key Points, Formulas, Flashcards, Quiz)
  app.post('/api/ai/analyze-notes', async (req: Request, res: Response) => {
    try {
      const { fileName, subject, textContent, fileBase64, mimeType } = req.body as {
        fileName: string;
        subject?: string;
        textContent?: string;
        fileBase64?: string;
        mimeType?: string;
      };

      if (!textContent?.trim() && !fileBase64) {
        res.status(400).json({ error: 'Please provide lecture notes text or upload a PDF/text file.' });
        return;
      }

      const ai = getAIClient();
      const parts: Array<{ text?: string; inlineData?: { data: string; mimeType: string } }> = [];

      if (fileBase64 && mimeType) {
        parts.push({
          inlineData: {
            data: fileBase64,
            mimeType,
          },
        });
      }

      parts.push({
        text: `Analyze this college lecture document and generate structured study materials.
Document Name: ${fileName || 'Lecture Notes'}
Subject Context: ${subject || 'Computer Science'}
${textContent ? `\nDocument Content:\n${textContent.slice(0, 40000)}` : ''}

Generate:
1. A clean executive summary (2-3 paragraphs) and 4 concise high-yield overview bullets.
2. 6 key points with topic tags and crisp academic definitions.
3. 4 important formulas, theorems, or complexity/protocol rules with explanations.
4. 6 interactive flashcards (front question/term and back concise answer).
5. 5 multiple-choice quiz questions (4 options each, correctIndex 0-3, and explanation).`,
      });

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [{ role: 'user', parts }],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              subject: { type: Type.STRING },
              readTimeMinutes: { type: Type.INTEGER },
              executiveSummary: { type: Type.STRING },
              summaryHighlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              keyPoints: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    tag: { type: Type.STRING },
                    heading: { type: Type.STRING },
                    detail: { type: Type.STRING },
                  },
                  required: ['tag', 'heading', 'detail'],
                },
              },
              formulas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    expression: { type: Type.STRING },
                    notes: { type: Type.STRING },
                  },
                  required: ['name', 'expression', 'notes'],
                },
              },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                    tag: { type: Type.STRING },
                  },
                  required: ['front', 'back', 'tag'],
                },
              },
              quiz: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['prompt', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: [
              'title',
              'subject',
              'readTimeMinutes',
              'executiveSummary',
              'summaryHighlights',
              'keyPoints',
              'formulas',
              'flashcards',
              'quiz',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to analyze document.';
      res.status(500).json({ error: message });
    }
  });

  // Vite middleware for dev, static dist for prod
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Study Made Easy AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
