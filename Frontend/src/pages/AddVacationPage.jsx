import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AddVacationPage({ session }) {

    const [dateError, setDateError] = useState("");
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();

        const fields = new FormData(event.currentTarget);
        const startDate = fields.get("start_date");
        const endDate = fields.get("end_date");

        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        const today = `${now.getFullYear()}-${month}-${day}`;

        if (startDate < today) {
            setDateError("תאריך ההתחלה לא יכול להיות בעבר.");
            return;
        }

        if (endDate < startDate) {
            setDateError("תאריך הסיום לא יכול להיות לפני תאריך ההתחלה.");
            return;
        }

        setDateError("");
        try {
            const response = await fetch("/api/vacations", {
                method: "POST",
                headers: { Authorization: `Bearer ${session.token}` },
                body: fields
            });

            if (!response.ok) {
                setDateError("לא הצלחנו לשמור את החופשה. בדוק את הפרטים ואת קובץ התמונה.");
                return;
            }

            navigate("/vacations");
        } catch {
            setDateError("לא הצלחנו להתחבר לשרת.");
        }
    }

    return (
        <main lang="he" dir="rtl">
            <h1>הוספת חופשה</h1>
            <form className="auth-form" onSubmit={handleSubmit}>
                <label htmlFor="destination">יעד</label>
                <input id="destination" name="destination" type="text" required />

                <label htmlFor="description">תיאור</label>
                <textarea id="description" name="description" rows={4} required />

                <label htmlFor="start-date">תאריך התחלה</label>
                <input id="start-date" name="start_date" type="date" required />

                <label htmlFor="end-date">תאריך סיום</label>
                <input id="end-date" name="end_date" type="date" required />

                <label htmlFor="price">מחיר</label>
                <input id="price" name="price" type="number" min={0} max={10000} step={0.01} required />

                <label htmlFor="image">תמונת החופשה</label>
                <input id="image" name="image" type="file" accept="image/*" required />

                {dateError && <p role="alert">{dateError}</p>}
                <button type="submit">הוסף חופשה</button>
            </form>
        </main>
    );
}