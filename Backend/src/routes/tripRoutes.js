import { callVacationTool } from "../mcp/vacationMcpClient.js";

import express from "express";
import { GoogleGenAI } from "@google/genai";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post("/recommendation", authenticateToken, async (request, response) => {
    const destination = request.body?.destination;

    if (typeof destination !== "string" || !destination.trim() || destination.trim().length > 100) {
        return response.status(400).json({ message: "הזן יעד באורך של עד 100 תווים." });
    }

    try {
        const geminiResponse = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": process.env.GEMINI_API_KEY
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: `כתוב בעברית המלצת טיול קצרה ליעד הבא: ${destination.trim()}. הצע שלוש פעילויות.` }] }],
                    generationConfig: { maxOutputTokens: 500 }
                }),
                signal: AbortSignal.timeout(20_000)
            }
        );

        if (!geminiResponse.ok) {
            console.error("Gemini HTTP status:", geminiResponse.status);
            if (geminiResponse.status === 503) {
                return response.status(503).json({ message: "Gemini לא זמין כרגע. נסה שוב מאוחר יותר." });
            }

            return response.status(502).json({ message: "לא הצלחנו לקבל המלצה מ־Gemini." });
        }

        const result = await geminiResponse.json();
        const parts = result.candidates?.[0]?.content?.parts ?? [];
        const recommendation = parts.filter((part) => !part.thought).map((part) => part.text ?? "").join("").trim();
        if (!recommendation) {
            return response.status(502).json({ message: "Gemini לא החזיר המלצה." });
        }

        return response.json({ recommendation });
    } catch {
        return response.status(502).json({ message: "לא הצלחנו לקבל המלצה מ־Gemini." });
    }
});
router.post("/ask", authenticateToken, async (request, response) => {
    const question = request.body?.question;

    if (typeof question !== "string" || !question.trim() || question.trim().length > 500) {
        return response.status(400).json({ message: "הזן שאלה באורך של עד 500 תווים." });
    }

    try {
        const geminiResponse = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": process.env.GEMINI_API_KEY
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{
                            text: `בחר כלי אחד לפי משמעות שאלת המשתמש.
החזר רק את שם הכלי, או unsupported אם השאלה אינה מתאימה.
count_active_vacations - מספר החופשות הפעילות היום
average_vacation_price - מחיר ממוצע של כל החופשות
list_future_europe_vacations - רשימת החופשות העתידיות באירופה`
                        }]
                    },
                    contents: [{ parts: [{ text: question.trim() }] }],
                    generationConfig: { maxOutputTokens: 100 }
                }),
                signal: AbortSignal.timeout(20_000)
            }
        );

        if (!geminiResponse.ok) {
            return response.status(502).json({ message: "לא הצלחנו לבחור כלי באמצעות Gemini." });
        }

        const data = await geminiResponse.json();
        const parts = data.candidates?.[0]?.content?.parts ?? [];
        const tool = parts.filter((part) => !part.thought).map((part) => part.text ?? "").join("").trim();

        if (
            tool !== "count_active_vacations" &&
            tool !== "average_vacation_price" &&
            tool !== "list_future_europe_vacations"
        ) {
            return response.status(422).json({ message: "אין כלי שמתאים לשאלה הזאת." });
        }

        const result = await callVacationTool(tool);
        if (result.isError) {
            return response.status(500).json({ message: "לא הצלחנו לקרוא את נתוני החופשות." });
        }

        return response.json({ tool, result: result.content });
    } catch (error) {
        if (error.name === "TimeoutError") {
            return response.status(504).json({ message: "Gemini לא הגיב בזמן." });
        }

        return response.status(500).json({ message: "לא הצלחנו לעבד את השאלה." });
    }
});
export default router;
