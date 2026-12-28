import { useEffect, useState } from "react";
import "chart.js/auto";
import { Bar } from "react-chartjs-2";

export default function ReportPage({ session }) {
    const [rows, setRows] = useState(null);
    const [error, setError] = useState("");
    const token = session.token;

    useEffect(() => {
        const controller = new AbortController();

        async function loadReport() {
            try {
                const response = await fetch("/api/vacations/report", {
                    headers: { Authorization: `Bearer ${token}` },
                    signal: controller.signal
                });

                if (!response.ok) throw new Error("Could not load report");

                const data = await response.json();
                if (!controller.signal.aborted) setRows(data);
            } catch {
                if (!controller.signal.aborted) setError("לא הצלחנו לטעון את דוח הלייקים.");
            }
        }

        loadReport();
        return () => controller.abort();
    }, [token]);

    function downloadCsv() {
        if (!rows) return;

        const lines = rows.map(({ destination, like_count }) => {
            const safeDestination = /^\s*[=+\-@]/.test(destination)
                ? `'${destination}`
                : destination;
            const quotedDestination = `"${safeDestination.replaceAll('"', '""')}"`;

            return `${quotedDestination},${Number(like_count)}`;
        });

        const csv = ["יעד,מספר לייקים", ...lines].join("\r\n");
        const file = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });

        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = "vacation-likes.csv";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return (
        <main lang="he" dir="rtl">
            <h1>דוח לייקים לחופשות</h1>
            {rows && (
                <button type="button" onClick={downloadCsv}>
                    הורד CSV
                </button>
            )}
            {error && <p role="alert">{error}</p>}
            {!rows && !error && <p role="status">טוען את הדוח...</p>}

            {rows && (
                <div className="report-chart">
                <Bar
                    aria-label="מספר לייקים לפי יעד החופשה"
                    data={{
                        labels: rows.map((row) => row.destination),
                        datasets: [{
                            label: "מספר לייקים",
                            data: rows.map((row) => Number(row.like_count)),
                            backgroundColor: "#a2e6dc"
                        }]
                    }}
                    options={{
                        color: "#f0f4fa",
                        scales: {
                            x: {
                                grid: { color: "#36465a" },
                                ticks: { color: "#bdc9da" },
                                title: { display: true, text: "יעד", color: "#f0f4fa" }
                            },
                            y: {
                                beginAtZero: true,
                                grid: { color: "#36465a" },
                                ticks: { precision: 0, color: "#bdc9da" },
                                title: { display: true, text: "מספר לייקים", color: "#f0f4fa" }
                            }
                        }
                    }}
                />
                </div>
            )}
        </main>
    );
}
