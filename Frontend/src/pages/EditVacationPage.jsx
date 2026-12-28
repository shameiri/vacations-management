import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

export default function EditVacationPage({ session }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [vacation, setVacation] = useState(null);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const token = session.token;

    useEffect(() => {
        const controller = new AbortController();
        setVacation(null);
        setError("");

        async function loadVacation() {
            try {
                const response = await fetch(`/api/vacations/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                    signal: controller.signal
                });

                if (!response.ok) throw new Error("Could not load vacation");

                const data = await response.json();
                if (!controller.signal.aborted) setVacation(data);
            } catch {
                if (!controller.signal.aborted) {
                    setError("לא הצלחנו לטעון את החופשה.");
                }
            }
        }

        loadVacation();
        return () => controller.abort();
    }, [id, token]);

    async function handleSubmit(event) {
        event.preventDefault();
        if (saving) return;

        const fields = new FormData(event.currentTarget);
        if (fields.get("end_date") < fields.get("start_date")) {
            setError("תאריך הסיום לא יכול להיות לפני תאריך ההתחלה.");
            return;
        }

        if (!fields.get("image")?.name) fields.delete("image");

        setError("");
        setSaving(true);
        try {
            const response = await fetch(`/api/vacations/${id}`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` },
                body: fields
            });

            if (!response.ok) {
                setError("לא הצלחנו לשמור את השינויים.");
                return;
            }

            navigate("/vacations");
        } catch {
            setError("לא הצלחנו להתחבר לשרת.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <main lang="he" dir="rtl">
            <h1>עריכת חופשה</h1>
            {error && <p role="alert">{error}</p>}
            {!vacation && !error && <p role="status">טוען את פרטי החופשה...</p>}
            {vacation && (
                <form key={vacation.id} className="auth-form" onSubmit={handleSubmit}>
                    <label htmlFor="destination">יעד</label>
                    <input id="destination" name="destination" defaultValue={vacation.destination} required />
                    <label htmlFor="description">תיאור</label>
                    <textarea
                        id="description"
                        name="description"
                        rows={4}
                        defaultValue={vacation.description}
                        required
                    />
                    <label htmlFor="start-date">תאריך התחלה</label>
                    <input
                        id="start-date"
                        name="start_date"
                        type="date"
                        defaultValue={vacation.start_date}
                        required
                    />

                    <label htmlFor="end-date">תאריך סיום</label>
                    <input
                        id="end-date"
                        name="end_date"
                        type="date"
                        defaultValue={vacation.end_date}
                        required
                    />

                    <label htmlFor="price">מחיר</label>
                    <input id="price" name="price" type="number" min={0} max={10000} step={0.01} defaultValue={vacation.price} required />

                    <p>תמונה קיימת</p>
                    <img
                        className="vacation-image"
                        src={`/uploads/${vacation.image_filename}`}
                        alt={`תמונת החופשה ביעד ${vacation.destination}`}
                    />

                    <label htmlFor="image">תמונה חלופית (אופציונלי)</label>
                    <input id="image" name="image" type="file" accept=".jpg,.jpeg,image/jpeg" />

                    <button type="submit" disabled={saving}>{saving ? "שומר..." : "שמור שינויים"}</button>
                    <Link to="/vacations">ביטול</Link>
                </form>
            )}
        </main>
    );
}
