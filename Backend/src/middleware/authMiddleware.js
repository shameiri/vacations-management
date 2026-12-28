import jwt from "jsonwebtoken";

export function authenticateToken(request, response, next) {
    const authorizationHeader = request.headers.authorization;

    const token = authorizationHeader?.startsWith("Bearer ")
        ? authorizationHeader.split(" ")[1]
        : null;

    if (!token) {
        return response.status(401).json({
            message: "Authentication token is required"
        });
    }

    try {
        request.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return response.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

export function authorizeAdmin(request, response, next) {
    if (request.user.role !== "admin") {
        return response.status(403).json({
            message: "Admin access is required"
        });
    }

    next();
}