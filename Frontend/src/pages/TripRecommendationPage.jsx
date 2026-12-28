import { useState } from "react";

export default function TripRecommendationPage({ session }) {
    const [loading, setLoading] = useState(false);
    const [recommendation, setRecommendation] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        const fields = new FormData(event.currentTarget);
        const destination = fields.get("destination").trim();

        setRecommendation("");
        setError("");

        if (!destination) {
            setError("הזן יעד לטיול.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/trips/recommendation", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.token}`
                },
                body: JSON.stringify({ destination })
            });

            const data = await response.json();

            if (response.ok) {
                setRecommendation(data.recommendation);
            } else {
                setError(data.message || "לא הצלחנו לקבל המלצה.");
            }
        } catch {
            setError("לא הצלחנו להתחבר לשרת.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main lang="he" dir="rtl">
            <h1>המלצת טיול</h1>

            <form className="auth-form" onSubmit={handleSubmit}>
                <label htmlFor="destination">לאן תרצה לטייל?</label>
                <input
                    id="destination"
                    name="destination"
                    placeholder="למשל, ירושלים"
                    maxLength={100}
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? "ממתין להמלצה..." : "קבל המלצה"}
                </button>
            </form>

            {error && <p role="alert">{error}</p>}
            {recommendation && (
                <p role="status" style={{ whiteSpace: "pre-wrap" }}>{recommendation}</p>
            )}
        </main>
    );
}