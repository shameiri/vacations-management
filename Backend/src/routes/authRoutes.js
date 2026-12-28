import { authenticateToken, authorizeAdmin} from "../middleware/authMiddleware.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../db.js";

import express from "express";

const router = express.Router();

router.post("/register", async (request, response) => {
    const { firstName, lastName, email, password } = request.body;

    if (!firstName || !lastName || !email || !password) {
        return response.status(400).json({
            message: "All fields are required"
        });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        return response.status(400).json({
            message: "Invalid email address"
        });
    }

    if (password.length < 4) {
        return response.status(400).json({
            message: "Password must contain at least 4 characters"
        });
    }

    try {
        const normalizedEmail = email.trim().toLowerCase();
    
        const [existingUsers] = await pool.query(
            "SELECT id FROM users WHERE email = ?",
            [normalizedEmail]
        );
    
        if (existingUsers.length > 0) {
            return response.status(409).json({
                message: "Email already exists"
            });
        }
    
        const passwordHash = await bcrypt.hash(password, 10);
    
        const [result] = await pool.query(
            `INSERT INTO users
            (first_name, last_name, email, password_hash, role)
            VALUES (?, ?, ?, ?, ?)`,
            [
                firstName.trim(),
                lastName.trim(),
                normalizedEmail,
                passwordHash,
                "user"
            ]
        );
    
        const user = {
            id: result.insertId,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: normalizedEmail,
            role: "user"
        };
    
        const token = jwt.sign(user, process.env.JWT_SECRET, {
            expiresIn: "2h"
        });
    
        return response.status(201).json({
            message: "Registration successful",
            token,
            user
        });
    } catch (error) {
        console.error(error);
    
        return response.status(500).json({
            message: "Registration failed"
        });
    }
});

router.post("/login", async (request, response) => {
    const { email, password } = request.body;

    if (!email || !password) {
        return response.status(400).json({
            message: "Email and password are required"
        });
    }

    try {
        const normalizedEmail = email.trim().toLowerCase();

        const [users] = await pool.query(
            `SELECT id, first_name, last_name, email, password_hash, role
            FROM users
            WHERE email = ?`,
            [normalizedEmail]
        );

        if (users.length === 0) {
            return response.status(401).json({
                message: "Invalid email or password"
            });
        }

        const databaseUser = users[0];

        const passwordMatches = await bcrypt.compare(
            password,
            databaseUser.password_hash
        );

        if (!passwordMatches) {
            return response.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = {
            id: databaseUser.id,
            firstName: databaseUser.first_name,
            lastName: databaseUser.last_name,
            email: databaseUser.email,
            role: databaseUser.role
        };

        const token = jwt.sign(user, process.env.JWT_SECRET, {
            expiresIn: "2h"
        });

        return response.json({
            message: "Login successful",
            token,
            user
        });
    } catch (error) {
        console.error(error);

        return response.status(500).json({
            message: "Login failed"
        });
    }
});

router.get("/profile", authenticateToken, (request, response) => {
    response.json({
        user: request.user
    });
});

router.get("/admin-check", authenticateToken, authorizeAdmin, (request, response) => {
    response.json({
        user: request.user,
        message: "Admin access granted"
    });
});

export default router;
