import "./App.css";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { useState } from "react";
import AboutPage from "./pages/AboutPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import VacationsPage from "./pages/VacationsPage.jsx";
import AddVacationPage from "./pages/AddVacationPage.jsx";
import EditVacationPage from "./pages/EditVacationPage.jsx";
import ReportPage from "./pages/ReportPage.jsx";
import TripRecommendationPage from "./pages/TripRecommendationPage.jsx";
import VacationQuestionsPage from "./pages/VacationQuestionsPage.jsx";

export default function App() {
  const [session, setSession] = useState(null);

  return (
    <>
      <nav className="site-nav" aria-label="ניווט ראשי" dir="rtl">
        {session ? (
          <NavLink to="/vacations">חופשות</NavLink>
        ) : (
          <NavLink to="/login">התחברות</NavLink>
        )}
        <NavLink to="/about">אודות</NavLink>
        {session?.user.role === "admin" && (
          <NavLink to="/report">דוח לייקים</NavLink>
        )}
        {session && (
          <>
            <NavLink to="/trip-recommendation">המלצת טיול</NavLink>
            <NavLink to="/vacation-questions">שאלות על החופשות</NavLink>
          </>
        )}
        
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to={session ? "/vacations" : "/login"} replace />} />
        <Route
          path="/login"
          element={session ? <Navigate to="/vacations" replace /> : <AuthPage setSession={setSession} />}
        />
        <Route
          path="/vacations"
          element={session ? <VacationsPage session={session} onLogout={() => setSession(null)} /> : <Navigate to="/login" replace />}
        />
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/vacations/new"
          element={
            session?.user.role === "admin"
              ? <AddVacationPage session={session} />
              : <Navigate to={session ? "/vacations" : "/login"} replace />
          }
        />
        <Route
          path="/vacations/:id/edit"
          element={
            session?.user.role === "admin"
              ? <EditVacationPage session={session} />
              : <Navigate to={session ? "/vacations" : "/login"} replace />
          }
        />
        <Route
          path="/report"
          element={
            session?.user.role === "admin"
              ? <ReportPage session={session} />
              : <Navigate to={session ? "/vacations" : "/login"} replace />
          }
        />
        <Route
          path="/trip-recommendation"
          element={
            session
              ? <TripRecommendationPage session={session} />
              : <Navigate to="/login" replace />
          }
        />
        <Route
    path="/vacation-questions"
    element={
        session
            ? <VacationQuestionsPage session={session} />
            : <Navigate to="/login" replace />
    }
/>
      </Routes>
    </>
  );
}
