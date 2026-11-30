// Service qui appelle le serveur MCP depuis React
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const MCP_URL = "http://localhost:3001/mcp";

// Appelle une tool et renvoie le résultat sous forme d'objet JavaScript
export async function callTool(name, args = {}) {
  const client = new Client({ name: "frontend-ecommerce", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(MCP_URL)));

  const result = await client.callTool({ name: name, arguments: args });
  await client.close();

  return JSON.parse(result.content[0].text);
}