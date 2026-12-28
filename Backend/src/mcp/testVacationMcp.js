import "dotenv/config";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import pool from "../db.js";
import { createVacationMcpServer } from "./vacationMcpServer.js";

const server = createVacationMcpServer();
const client = new Client({ name: "vacation-test", version: "1.0.0" });
const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

try {
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const result = await client.callTool({
        name: "list_future_europe_vacations",
        arguments: {}
    });

    console.log(result.content);
} finally {
    await client.close();
    await server.close();
    await pool.end();
}