import { McpServer } from "@modelcontextprotocol/server";
import pool from "../db.js";

export function createVacationMcpServer() {
    const server = new McpServer({
        name: "vacation-data",
        version: "1.0.0"
    });

    server.registerTool(
        "count_active_vacations",
        { description: "מחזיר את מספר החופשות הפעילות היום" },
        async () => {
            const [rows] = await pool.query(`
                SELECT COUNT(*) AS total
                FROM vacations
                WHERE start_date <= CURDATE()
                  AND end_date >= CURDATE()
            `);

            return {
                content: [{ type: "text", text: String(rows[0].total) }]
            };
        }
    );
    server.registerTool(
        "average_vacation_price",
        { description: "מחזיר את ממוצע המחירים של כל החופשות בשקלים" },
        async () => {
            const [rows] = await pool.query(`
                SELECT ROUND(AVG(price), 2) AS average_price
                FROM vacations
            `);
    
            const average = rows[0].average_price;
    
            return {
                content: [{
                    type: "text",
                    text: average === null ? "אין חופשות במסד" : String(average)
                }]
            };
        }
    );
    server.registerTool(
        "list_future_europe_vacations",
        { description: "מחזיר יעדים ותאריכים של חופשות באירופה שמתחילות אחרי היום" },
        async () => {
            const [rows] = await pool.query(`
                SELECT destination, start_date, end_date
                FROM vacations
                WHERE continent = 'europe'
                  AND start_date > CURDATE()
                ORDER BY start_date ASC, id ASC
            `);
    
            return {
                content: [{ type: "text", text: JSON.stringify(rows) }]
            };
        }
    );
    return server;
}