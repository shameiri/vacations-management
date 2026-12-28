import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./db.js";
import authRoutes from "./routes/authRoutes.js";
import vacationRoutes from "./routes/vacationRoutes.js";
import { fileURLToPath } from "node:url";
import tripRoutes from "./routes/tripRoutes.js";

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use("/api/trips", tripRoutes);
const uploadsPath = fileURLToPath(new URL("../uploads/", import.meta.url));
app.use("/uploads", express.static(uploadsPath));
app.use("/api/auth", authRoutes);

app.get("/", (request, response) => {
    response.json({ message: "Vacation API is running" });
});

app.get("/api/health", async (request, response) => {
    try {
        const [rows] = await pool.query(
            "SELECT COUNT(*) AS vacationCount FROM vacations"
        );

        response.json({
            message: "Database connection is working",
            vacationCount: rows[0].vacationCount
        });
    } catch (error) {
        console.error(error);
        response.status(500).json({
            message: "Database connection failed"
        });
    }
});
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
app.use("/api/vacations", vacationRoutes);
 
