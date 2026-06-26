import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy-initialization of GoogleGenAI to prevent crash if key is missing
let aiClient: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set. Please add it to Settings > Secrets in the AI Studio UI.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. Intelligent Task Prioritization
app.post("/api/ai/prioritize", async (req, res) => {
  try {
    const { tasks, availableHours, energyLevel } = req.body;
    
    if (!tasks || !Array.isArray(tasks)) {
      return res.status(400).json({ error: "Invalid task list provided." });
    }

    const ai = getAI();
    
    const prompt = `You are an expert personal productivity assistant. Analyze these tasks and organize them into an optimal daily plan.
Available focus hours today: ${availableHours || 8} hours.
User energy level: ${energyLevel || "Medium"}.
Tasks: ${JSON.stringify(tasks)}

Assign each task an optimized priority ('low', 'medium', 'high', 'critical') and assign a recommended "scheduledTime" slot (e.g. "09:00 AM - 10:30 AM", "01:00 PM - 02:00 PM") based on energy level, priority, and estimated time. Also provide a short "reason" why this plan was chosen. Do not include tasks that are already completed. Make sure scheduled times don't overlap and fit within the available focus hours.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["prioritizedTasks", "reasoning"],
          properties: {
            reasoning: {
              type: Type.STRING,
              description: "A friendly, explanation of why this schedule was designed for today."
            },
            prioritizedTasks: {
              type: Type.ARRAY,
              description: "The input tasks updated with new priorities and scheduledTime slots.",
              items: {
                type: Type.OBJECT,
                required: ["id", "priority", "scheduledTime"],
                properties: {
                  id: { type: Type.STRING },
                  priority: { type: Type.STRING, description: "Must be 'low', 'medium', 'high', or 'critical'" },
                  scheduledTime: { type: Type.STRING, description: "Time slot like '10:00 AM - 11:00 AM'" }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini");
    }

    const result = JSON.parse(text.trim());
    res.json(result);
  } catch (error: any) {
    console.error("AI Prioritization failed:", error);
    res.status(500).json({ error: error.message || "Failed to prioritize tasks." });
  }
});

// 2. Autonomous Task Planning (Goal Breakdown)
app.post("/api/ai/plan-tasks", async (req, res) => {
  try {
    const { goalTitle, goalDescription, targetDate, category } = req.body;
    
    if (!goalTitle) {
      return res.status(400).json({ error: "Goal title is required." });
    }

    const ai = getAI();

    const prompt = `You are an autonomous productivity planner. Break down the following goal into a sequence of actionable, standalone tasks that will help the user complete this goal before the target date.
Goal Title: "${goalTitle}"
Description: "${goalDescription || "No description provided."}"
Target Date: ${targetDate || "Not set"}
Category: ${category || "General"}

Generate a maximum of 5 highly actionable tasks with estimative duration, priorities, categories, and logical step-by-step descriptions. Provide standard default values for fields.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["title", "description", "priority", "category", "estimatedTime", "subtasks", "tags"],
            properties: {
              title: { type: Type.STRING, description: "Concise, action-oriented task name" },
              description: { type: Type.STRING, description: "Detailed guide on how to complete this task" },
              priority: { type: Type.STRING, description: "low, medium, high, or critical" },
              category: { type: Type.STRING, description: "work, personal, health, finance, or learning" },
              estimatedTime: { type: Type.INTEGER, description: "Estimated completion time in minutes" },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              subtasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ["title", "completed"],
                  properties: {
                    title: { type: Type.STRING },
                    completed: { type: Type.BOOLEAN }
                  }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini");
    }

    const tasks = JSON.parse(text.trim());
    res.json({ tasks });
  } catch (error: any) {
    console.error("AI Plan-Tasks failed:", error);
    res.status(500).json({ error: error.message || "Failed to generate tasks for the goal." });
  }
});

// 3. Proactive Productivity Recommendations
app.post("/api/ai/recommend", async (req, res) => {
  try {
    const { tasks, goals, habits } = req.body;
    const ai = getAI();

    const prompt = `You are a proactive personal productivity companion. Read the user's current status:
Tasks: ${JSON.stringify(tasks || [])}
Goals: ${JSON.stringify(goals || [])}
Habits: ${JSON.stringify(habits || [])}

Create a list of exactly 3 highly personalized, specific recommendations to boost their performance today. Focus on things like:
- Approaching high-priority tasks about to miss deadlines
- Keeping habit streaks alive
- Balancing workload (e.g. suggesting breaks if heavily booked)
- Recommending goal actions

Return a structured JSON list of recommendations. Include a call-to-action button actionType (e.g., 'prioritize', 'rest', 'habit', 'schedule') if applicable.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["title", "message", "actionText", "actionType"],
            properties: {
              title: { type: Type.STRING, description: "Short dynamic headline (e.g. 'Streak Rescue!', 'Deadlines Approaching')" },
              message: { type: Type.STRING, description: "Personalized advice telling them what to do and why" },
              actionText: { type: Type.STRING, description: "Label for the CTA button (e.g. 'Prioritize Today', 'Log Water', 'Take a Break')" },
              actionType: { type: Type.STRING, description: "Action key: 'prioritize', 'rest', 'habit', 'schedule', 'breakdown'" },
              actionData: { type: Type.STRING, description: "Optional context or helper metadata as string/JSON" }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini");
    }

    const recommendations = JSON.parse(text.trim());
    res.json({ recommendations });
  } catch (error: any) {
    console.error("AI Recommendations failed:", error);
    res.status(500).json({ error: error.message || "Failed to generate recommendations." });
  }
});

// 4. Conversational Voice/Text Coach with Current Context
app.post("/api/ai/coach", async (req, res) => {
  try {
    const { messages, currentState } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const ai = getAI();

    // Prepare system instruction with the user's current state
    const systemInstruction = `You are an AI Productivity Coach. Your voice is supportive, structured, encouraging, and highly action-oriented.
Help the user plan their day, overcome procrastination, create clear next-steps, and handle obstacles.
Keep your answers brief and concise (under 3 sentences where possible) because the user may listen to this via text-to-speech.

Current User State Context:
- Tasks: ${JSON.stringify(currentState?.tasks || [])}
- Goals: ${JSON.stringify(currentState?.goals || [])}
- Habits: ${JSON.stringify(currentState?.habits || [])}

When helpful, propose quick actions the user can accept to auto-generate tasks or goals. Include these as structured 'suggestedActions' in your JSON response. Make your voice conversational and pro-active!`;

    // Map conversation messages to the format required by the API
    const formattedContents = messages.map((m: any) => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["text", "suggestedActions"],
          properties: {
            text: { type: Type.STRING, description: "The response message to display and read out loud to the user." },
            suggestedActions: {
              type: Type.ARRAY,
              description: "Optional action structures that can be performed in the applet.",
              items: {
                type: Type.OBJECT,
                required: ["type", "label", "payload"],
                properties: {
                  type: { type: Type.STRING, description: "Must be 'add_task', 'update_task', 'add_goal', or 'prioritize'" },
                  label: { type: Type.STRING, description: "Button text e.g. 'Add Design Task'" },
                  payload: { type: Type.OBJECT, description: "Data for that action (e.g. task object or goal object or priority params)" }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini");
    }

    const result = JSON.parse(text.trim());
    res.json(result);
  } catch (error: any) {
    console.error("AI Coach conversation failed:", error);
    res.status(500).json({ error: error.message || "Failed to process chat with the Coach." });
  }
});

// Configure Vite middleware or Static files depending on mode
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Productivity Companion Server running on http://localhost:${PORT}`);
  });
}

startServer();
