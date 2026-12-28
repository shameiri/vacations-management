import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { createVacationMcpServer } from "./vacationMcpServer.js";

const allowedTools = new Set([
    "count_active_vacations",
    "average_vacation_price",
    "list_future_europe_vacations"
]);

export async function callVacationTool(name) {
    if (!allowedTools.has(name)) {
        throw new Error("Unknown vacation tool");
    }

    const server = createVacationMcpServer();
    const client = new Client({ name: "vacation-api", version: "1.0.0" });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

    try {
        await server.connect(serverTransport);
        await client.connect(clientTransport);
        return await client.callTool({ name, arguments: {} });
    } finally {
        await Promise.allSettled([client.close(), server.close()]);
    }
}