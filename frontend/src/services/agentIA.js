// ============================================================
// Agent IA : le modèle Gemini choisit les tools MCP, l'agent les exécute
// et renvoie les résultats au modèle, jusqu'à sa réponse finale.
// ============================================================
import { GoogleGenAI } from "@google/genai"
import { executerTool } from "./mcpClient.js"

const INSTRUCTIONS = "Tu es l'agent IA d'une boutique e-commerce (prix en TND). " +
  "Utilise les tools pour répondre en français, en quelques phrases. " +
  "Ne demande jamais un id : retrouve-le avec une tool de liste. " +
  "Ne recopie pas les données, elles sont affichées dans un tableau."

export const executerAgent = async (prompt, tools) => {
  // Clé lue dans le fichier .env (GEMINI_API_KEY) à chaque appel
  const ai = new GoogleGenAI({
    apiKey: import.meta.env.GEMINI_API_KEY,
    httpOptions: { apiVersion: "v1beta" },
  })

  const config = {
    systemInstruction: INSTRUCTIONS,
    // chaque tool MCP devient une "functionDeclaration" Gemini
    tools: [{
      functionDeclarations: tools.map((t) => ({
        name: t.name,
        description: t.description,
        parametersJsonSchema: t.inputSchema,
      })),
    }],
  }

  const contents = [{ role: "user", parts: [{ text: prompt }] }] // historique de la conversation
  const etapes = [] // tools exécutées : { tool, arguments, data }

  for (let tour = 0; tour < 5; tour++) {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config,
    })

    // Pas de tool demandée : c'est la réponse finale
    if (!response.functionCalls) return { reponse: response.text, etapes }

    // Sinon : on exécute les tools demandées et on renvoie les résultats au modèle
    contents.push(response.candidates[0].content)
    const resultats = []
    for (const { id, name, args } of response.functionCalls) {
      const data = await executerTool(name, args)
      etapes.push({ tool: name, arguments: args, data })
      resultats.push({ functionResponse: { id, name, response: { result: data } } })
    }
    contents.push({ role: "user", parts: resultats })
  }

  return { reponse: "Nombre maximum d'étapes atteint.", etapes }
}