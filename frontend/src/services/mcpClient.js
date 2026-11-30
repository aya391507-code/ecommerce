// Client MCP : dialogue avec le serveur MCP du backend (POST /mcp)
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js"

const MCP_URL = "http://localhost:3001/mcp"

// Ouvre une connexion, exécute action(client), puis ferme la connexion
const avecClient = async (action) => {
  const client = new Client({ name: "frontend-ecommerce", version: "1.0.0" })
  await client.connect(new StreamableHTTPClientTransport(new URL(MCP_URL)))
  try {
    return await action(client)
  } finally {
    await client.close()
  }
}

// Liste des tools : [{ name, description, inputSchema }, ...]
export const listerTools = () => avecClient(async (client) => (await client.listTools()).tools)

// Exécute une tool et renvoie son résultat (objet JSON ou { message })
export const executerTool = (nom, args) => avecClient(async (client) => {
  const texte = (await client.callTool({ name: nom, arguments: args })).content[0].text
  try {
    return JSON.parse(texte)
  } catch {
    return { message: texte }
  }
})