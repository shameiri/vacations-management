import express from "express";
import pool from "../db.js";
import { authenticateToken, authorizeAdmin } from "../middleware/authMiddleware.js";
import fileUpload from "express-fileupload";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { unlink } from "node:fs/promises";

const router = express.Router();

function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function getVacations(request, response) {
    const userId = request.user.id;
    const page = Number(request.query.page ?? 1);
    const filter = request.query.filter ?? "all";
    if (!Number.isSafeInteger(page) || page < 1) {
        return response.status(400).json({
            message: "Page must be a positive whole number"
        });
    }

    const offset = (page - 1) * 9;
    const isLikedFilter = filter === "liked";
    let whereSql = isLikedFilter
        ? `WHERE EXISTS (
        SELECT 1 FROM likes
        WHERE vacation_id = v.id AND user_id = ?
        )`
        : "";
    const filterParams = isLikedFilter ? [userId] : [];
    if (filter === "active") {
        whereSql = "WHERE v.start_date <= CURDATE() AND v.end_date >= CURDATE()";
    }
    if (filter === "future") {
        whereSql = "WHERE v.start_date > CURDATE()";
    }
    try {
        const [rows] = await pool.query(`SELECT id, destination, description, start_date, end_date, price, image_filename,
        (SELECT COUNT(*) FROM likes WHERE vacation_id = v.id) AS like_count,
        EXISTS (
            SELECT 1
            FROM likes
            WHERE vacation_id = v.id AND user_id = ?
        ) AS is_liked
        FROM vacations AS v
        ${whereSql}
        ORDER BY start_date ASC, id ASC
        LIMIT 9 OFFSET ?`, [userId, ...filterParams, offset]);
        const [countRows] = await pool.query(
            `SELECT COUNT(*) AS total FROM vacations AS v ${whereSql}`,
            filterParams
        );

        return response.json({
            vacations: rows,
            total: countRows[0].total
        });
    } catch (error) {
        console.error("Error fetching vacations:", error);
        response.status(500).json({ message: "Error fetching vacations" });
    }
}

router.get("/", authenticateToken, getVacations);



router.post("/:id/like", authenticateToken, async (request, response) => {
    const vacationId = Number(request.params.id);
    if (!Number.isSafeInteger(vacationId) || vacationId < 1) {
        return response.status(400).json({
            message: "Vacation ID must be a positive whole number"
        });
    }

    if (request.user.role !== "user") {
        return response.status(403).json({ message: "Only regular users can like vacations" });
    }

    try {
        await pool.query(
            "INSERT INTO likes (user_id, vacation_id) VALUES (?, ?)",
            [request.user.id, vacationId]
        );

        return response.status(201).json({ vacationId });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return response.status(409).json({ message: "Vacation is already liked" });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return response.status(404).json({ message: "Vacation or user not found" });
        }

        return response.status(500).json({ message: "Could not save like" });
    }

});
router.delete("/:id/like", authenticateToken, async (request, response) => {
    const vacationId = Number(request.params.id);
    if (!Number.isSafeInteger(vacationId) || vacationId < 1) {
        return response.status(400).json({
            message: "Vacation ID must be a positive whole number"
        });
    }
    if (request.user.role !== "user") {
        return response.status(403).json({ message: "Only regular users can unlike vacations" });
    }

    try {
        await pool.query(
            "DELETE FROM likes WHERE user_id = ? AND vacation_id = ?",
            [request.user.id, vacationId]
        );
    } catch (error) {
        return response.status(500).json({ message: "Could not remove like" });
    }
    return response.status(204).send();

});
router.post(
    "/",
    authenticateToken,
    authorizeAdmin,
    fileUpload({
        limits: { fileSize: 5 * 1024 * 1024 },
        abortOnLimit: true
    }),
    async (request, response) => {
        const image = request.files?.image;

        if (!image || Array.isArray(image)) {
            return response.status(400).json({
                message: "Exactly one image file is required"
            });
        }
        const bytes = image.data;
        const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

        if (!isJpeg) {
            return response.status(400).json({ message: "Please upload a JPEG image" });
        }

        const { destination, description, start_date, end_date, price } = request.body ?? {};

        if (
            ![destination, description, start_date, end_date, price].every(
                (value) => typeof value === "string" && value.trim() !== ""
            )
        ) {
            return response.status(400).json({ message: "All vacation fields are required" });
        }
        const numericPrice = Number(price);

        if (!Number.isFinite(numericPrice) || numericPrice < 0 || numericPrice > 10000) {
            return response.status(400).json({ message: "Price must be between 0 and 10000" });
        }
        if (!isValidDate(start_date) || !isValidDate(end_date)) {
            return response.status(400).json({ message: "Invalid vacation dates" });
        }

        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        const today = `${now.getFullYear()}-${month}-${day}`;

        if (start_date < today || end_date < start_date) {
            return response.status(400).json({ message: "Invalid vacation date range" });
        }
        const filename = `${randomUUID()}.jpg`;
        const uploadPath = fileURLToPath(new URL(`../../uploads/${filename}`, import.meta.url));
        try {
            await image.mv(uploadPath);
        } catch {
            return response.status(500).json({ message: "Could not save image" });
        }

        try {
            const [result] = await pool.query(
                `INSERT INTO vacations
                 (destination, description, start_date, end_date, price, image_filename)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [destination.trim(), description.trim(), start_date, end_date, numericPrice, filename]
            );

            return response.status(201).json({
                id: result.insertId,
                filename
            });
        } catch (error) {
            console.error("Could not save vacation", error.code);

            try {
                await unlink(uploadPath);
            } catch (cleanupError) {
                console.error("Could not remove uploaded image", cleanupError.code);
            }

            return response.status(500).json({ message: "Could not save vacation" });
        }
    }
);

router.get("/report", authenticateToken, authorizeAdmin, async (request, response) => {
    try {
        const [rows] = await pool.query(`
            SELECT v.id, v.destination,
                   (SELECT COUNT(*) FROM likes WHERE vacation_id = v.id) AS like_count
            FROM vacations AS v
            ORDER BY v.destination, v.id
        `);

        return response.json(rows);
    } catch {
        return response.status(500).json({ message: "Could not load vacation report" });
    }
});

router.get("/:id", authenticateToken, authorizeAdmin, async (request, response) => {
    const vacationId = Number(request.params.id);

    if (!Number.isSafeInteger(vacationId) || vacationId < 1) {
        return response.status(400).json({ message: "Invalid vacation ID" });
    }

    try {
        const [rows] = await pool.query(
            `SELECT id, destination, description, start_date, end_date, price, image_filename
             FROM vacations
             WHERE id = ?`,
            [vacationId]
        );

        if (rows.length === 0) {
            return response.status(404).json({ message: "Vacation not found" });
        }

        return response.json(rows[0]);
    } catch {
        return response.status(500).json({ message: "Could not load vacation" });
    }
});
router.put(
    "/:id",
    authenticateToken,
    authorizeAdmin,
    fileUpload({ limits: { fileSize: 5 * 1024 * 1024 }, abortOnLimit: true }),
    async (request, response) => {
        const vacationId = Number(request.params.id);
        if (!Number.isSafeInteger(vacationId) || vacationId < 1) {
            return response.status(400).json({ message: "Invalid vacation ID" });
        }

        const { destination, description, start_date, end_date, price } = request.body ?? {};
        if (![destination, description, start_date, end_date, price].every(
            (value) => typeof value === "string" && value.trim() !== ""
        )) {
            return response.status(400).json({ message: "All vacation fields are required" });
        }

        const numericPrice = Number(price);
        if (!Number.isFinite(numericPrice) || numericPrice < 0 || numericPrice > 10000) {
            return response.status(400).json({ message: "Price must be between 0 and 10000" });
        }

        if (!isValidDate(start_date) || !isValidDate(end_date) || end_date < start_date) {
            return response.status(400).json({ message: "Invalid vacation date range" });
        }

        const image = request.files?.image;
        let filename = null;
        let uploadPath;

        if (image) {
            if (Array.isArray(image) || !image.data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
                return response.status(400).json({ message: "Please upload one JPEG image" });
            }

            filename = `${randomUUID()}.jpg`;
            uploadPath = fileURLToPath(new URL(`../../uploads/${filename}`, import.meta.url));
            try {
                await image.mv(uploadPath);
            } catch {
                return response.status(500).json({ message: "Could not save image" });
            }
        }

        try {
            const [result] = await pool.query(
                `UPDATE vacations
                 SET destination = ?, description = ?, start_date = ?, end_date = ?, price = ?,
                     image_filename = COALESCE(?, image_filename)
                 WHERE id = ?`,
                [destination.trim(), description.trim(), start_date, end_date, numericPrice, filename, vacationId]
            );

            if (result.affectedRows === 0) {
                const [rows] = await pool.query("SELECT id FROM vacations WHERE id = ?", [vacationId]);
                if (rows.length === 0) {
                    if (uploadPath) await unlink(uploadPath);
                    return response.status(404).json({ message: "Vacation not found" });
                }
            }

            return response.status(204).send();
        } catch (error) {
            console.error("Could not update vacation", error.code);
            if (uploadPath) {
                try {
                    await unlink(uploadPath);
                } catch (cleanupError) {
                    console.error("Could not remove uploaded image", cleanupError.code);
                }
            }
            return response.status(500).json({ message: "Could not update vacation" });
        }
    }
);
router.delete("/:id", authenticateToken, authorizeAdmin, async (request, response) => {
    const vacationId = Number(request.params.id);

    if (!Number.isSafeInteger(vacationId) || vacationId < 1) {
        return response.status(400).json({ message: "Invalid vacation ID" });
    }

    try {
        const [result] = await pool.query(
            "DELETE FROM vacations WHERE id = ?",
            [vacationId]
        );

        if (result.affectedRows === 0) {
            return response.status(404).json({ message: "Vacation not found" });
        }

        return response.status(204).send();
    } catch {
        return response.status(500).json({ message: "Could not delete vacation" });
    }
});
export default router;
