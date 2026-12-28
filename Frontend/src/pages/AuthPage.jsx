import { useState } from "react";

export default function AuthPage({ setSession }) {
  const [message, setMessage] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();

    const fields = new FormData(event.currentTarget);
    const action = isRegistering ? "register" : "login";

    const payload = {
      email: fields.get("email"),
      password: fields.get("password")
    };

    if (isRegistering) {
      payload.firstName = fields.get("firstName");
      payload.lastName = fields.get("lastName");
    }

    try {
      const response = await fetch(`/api/auth/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (response.ok) {
        setSession({ token: data.token, user: data.user });
      }
      setMessage(data.message);
    } catch {
      setMessage("לא הצלחנו להתחבר לשרת");
    }

  }
  return (
    <main lang="he" dir="rtl">
      <h1>מערכת לניהול חופשות</h1>
      <h2>{isRegistering ? "הרשמה" : "התחברות"}</h2>
      <form className="auth-form" onSubmit={handleLogin}>

        {isRegistering && (
          <>
            <label htmlFor="firstName">שם פרטי</label>
            <input id="firstName" name="firstName" type="text" required />

            <label htmlFor="lastName">שם משפחה</label>
            <input id="lastName" name="lastName" type="text" required />
          </>
        )}
        <label htmlFor="email">אימייל</label>
        <input id="email" name="email" type="email" required />
        <label htmlFor="password">סיסמה</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={4}
        />
        <button type="submit">{isRegistering ? "הירשם" : "התחבר"}</button>
      </form>
      <button
        type="button"
        onClick={() => {
          setIsRegistering(!isRegistering);
          setMessage("");
        }}
      >
        {isRegistering ? "חזרה להתחברות" : "אין לך חשבון? הירשם"}
      </button>
      <p role="status">{message}</p>
    </main>
  );
}
