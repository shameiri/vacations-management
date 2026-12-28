import { useState } from "react";

export default function VacationQuestionsPage({ session }) {
    const [answer, setAnswer] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        const fields = new FormData(event.currentTarget);
        const question = fields.get("question").trim();

        setAnswer("");
        setError("");

        if (!question) {
            setError("הזן שאלה על החופשות.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/trips/ask", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.token}`
                },
                body: JSON.stringify({ question })
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "לא הצלחנו לקבל תשובה.");
                return;
            }

            const text = data.result.find((item) => item.type === "text")?.text;

            if (data.tool === "count_active_vacations") {
                setAnswer(`מספר החופשות הפעילות היום: ${text}`);
            } else if (data.tool === "average_vacation_price") {
                setAnswer(Number.isFinite(Number(text))
                    ? `מחיר ממוצע: ${text} ₪`
                    : text);
            } else {
                const vacations = JSON.parse(text);
                setAnswer(vacations.length
                    ? vacations.map(({ destination, start_date, end_date }) => (
                        `${destination}: ${start_date} עד ${end_date}`
                    )).join("\n")
                    : "אין חופשות עתידיות באירופה.");
            }
        } catch {
            setError("לא הצלחנו לטעון את התשובה.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main lang="he" dir="rtl">
            <h1>שאלות על החופשות</h1>

            <form className="auth-form" onSubmit={handleSubmit}>
                <label htmlFor="vacation-question">מה תרצה לדעת?</label>
                <textarea
                    id="vacation-question"
                    name="question"
                    placeholder="למשל, כמה חופשות פעילות היום?"
                    maxLength={500}
                    rows={3}
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? "ממתין לתשובה..." : "שלח שאלה"}
                </button>
            </form>

            {error && <p role="alert">{error}</p>}
            {answer && <p role="status" style={{ whiteSpace: "pre-wrap" }}>{answer}</p>}
        </main>
    );
}
