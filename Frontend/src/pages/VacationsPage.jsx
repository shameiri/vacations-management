import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function VacationsPage({ session, onLogout }) {
  const [vacations, setVacations] = useState([]);
  const [vacationMessage, setVacationMessage] = useState("");
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");
  const [total, setTotal] = useState(0);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!session) return;

    async function loadVacations() {
      setVacationMessage("טוען חופשות...");

      try {
        const response = await fetch(`/api/vacations?filter=${filter}&page=${page}`, {
          headers: { Authorization: `Bearer ${session.token}` }
        });

        if (!response.ok) {
          throw new Error("Vacation request failed");
        }

        const data = await response.json();
        setVacations(data.vacations);
        setTotal(data.total);
        setVacationMessage("");
      } catch {
        setVacationMessage("לא הצלחנו לטעון את החופשות");
      }
    }

    loadVacations();
  }, [session, page, filter, reload]);


  async function deleteVacation(vacation) {
    const approved = window.confirm(`למחוק את החופשה "${vacation.destination}"?`);
    if (!approved) return;

    try {
      const response = await fetch(`/api/vacations/${vacation.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.token}` }
      });

      if (!response.ok) {
        setVacationMessage("לא הצלחנו למחוק את החופשה.");
        return;
      }

      setPage(1);
      setReload((current) => current + 1);
    } catch {
      setVacationMessage("לא הצלחנו להתחבר לשרת.");
    }
  }
  async function toggleLike(vacation) {
    const wasLiked = Boolean(vacation.is_liked);
    setVacationMessage("");

    try {
      const response = await fetch(
        `/api/vacations/${vacation.id}/like`,
        {
          method: wasLiked ? "DELETE" : "POST",
          headers: { Authorization: `Bearer ${session.token}` }
        }
      );

      if (!response.ok) {
        setVacationMessage("עדכון הלייק נכשל");
        return;
      }

      setVacations((current) =>
        current.map((item) =>
          item.id === vacation.id
            ? {
              ...item,
              is_liked: wasLiked ? 0 : 1,
              like_count: item.like_count + (wasLiked ? -1 : 1)
            }
            : item
        )
      );
    } catch {
      setVacationMessage("לא הצלחנו להתחבר לשרת");
    }
  }
  return (
    <main lang="he" dir="rtl">
      <h1>שלום, {session.user.firstName} {session.user.lastName}</h1>
      <div className="vacation-toolbar">
      {session.user.role === "admin" && (
        <Link className="action-link action-primary" to="/vacations/new">הוסף חופשה</Link>
      )}

      <button
        type="button"
        onClick={onLogout}
      >
        התנתק
      </button>
      </div>
      <p role="status">{vacationMessage || `נטענו ${vacations.length} חופשות`}</p>
      <div className="vacation-filter">
      <label htmlFor="vacation-filter">סינון חופשות</label>
      <select
        id="vacation-filter"
        value={filter}
        onChange={(event) => {
          setFilter(event.target.value);
          setPage(1);
        }}
      >
        <option value="all">הצג הכול</option>
        {session.user.role === "user" && (
          <option value="liked">חופשות שסימנתי</option>
        )}
        <option value="active">חופשות פעילות</option>
        <option value="future">חופשות עתידיות</option>
      </select>
      </div>
      <section className="vacation-grid" aria-label="רשימת חופשות">
        {vacations.map((vacation) => (
          <article key={vacation.id} className="vacation-card">
            <img
              className="vacation-image"
              src={`/uploads/${vacation.image_filename}`}
              alt={`תמונה מהיעד ${vacation.destination}`}
              loading="lazy"
            />
            <h2>{vacation.destination}</h2>
            <p>{vacation.description}</p>
            <p>
              תאריכים:{" "}
              <span dir="ltr" className="vacation-dates">
                <time dateTime={vacation.start_date}>{vacation.start_date.split("-").reverse().join("-")}</time>
                {" – "}
                <time dateTime={vacation.end_date}>{vacation.end_date.split("-").reverse().join("-")}</time>
              </span>
            </p>
            <p className="vacation-price">מחיר: {vacation.price} ₪</p>
            <p>לייקים: {vacation.like_count}</p>
            {session.user.role === "admin" && (
              <div className="vacation-actions">
                <Link className="action-link" to={`/vacations/${vacation.id}/edit`}>עריכה</Link>
                <button className="action-danger" type="button" onClick={() => deleteVacation(vacation)}>
                  מחק
                </button>
              </div>
            )}

            {session.user.role === "user" && (
              <div className="vacation-actions">
              <button type="button" aria-pressed={Boolean(vacation.is_liked)} onClick={() => toggleLike(vacation)}>
                {vacation.is_liked ? "בטל לייק" : "סמן לייק"}
              </button>
              </div>
            )}
          </article>
        ))}
      </section>
      <nav className="pagination" aria-label="דפדוף חופשות">
        <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
          הקודם
        </button>
        <span>עמוד {page}</span>
        <button type="button" disabled={page * 9 >= total} onClick={() => setPage(page + 1)}>
          הבא
        </button>
      </nav>
    </main>
  );
}
