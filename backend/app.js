const express = require("express")
const dotenv = require("dotenv")
const mongoose = require("mongoose")
const cors = require("cors")
const app = express()
dotenv.config()
app.use(express.json())
app.use(cors())
app.use(express.static(__dirname + '/'));
app.use(express.static('public'))

const CategorieRouter = require("./routes/categorie.route.js")
const articleRouter = require("./routes/article.route")
const scategorieRouter = require("./routes/scategorie.route")
const userRouter = require("./routes/user.route")

//connexion a la base de données
mongoose.connect(process.env.DATABASE)
  .then(() => { console.log("DataBase Successfully Connected"); })
  .catch(err => {
    console.log("Unable to connect to database", err);
    process.exit();
  });

app.use("/api/categories", CategorieRouter)
app.use('/api/articles', articleRouter);
app.use('/api/scategories', scategorieRouter);
app.use('/api/users', userRouter)

// ============================================================
// Serveur MCP : expose les services web sous forme de "tools"
// adresse : http://localhost:PORT/mcp
// ============================================================
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StreamableHTTPServerTransport } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");

// Import des fichiers qui contiennent les tools
const categorieTools = require("./mcp-server/tools/categorie.tools");
const scategorieTools = require("./mcp-server/tools/scategorie.tools");
const articleTools = require("./mcp-server/tools/article.tools");
const catalogueTools = require("./mcp-server/tools/catalogue.tools");

// Création du serveur MCP et ajout de toutes les tools
function createMcpServer() {
  const server = new McpServer({ name: "ecommerce-mcp-server", version: "1.0.0" });
  categorieTools(server);   // tools des catégories
  scategorieTools(server);  // tools des sous-catégories
  articleTools(server);     // tools des articles
  catalogueTools(server);   // tools supplémentaires (recherche, stock, panier...)
  return server;
}

// Toutes les requêtes MCP arrivent sur POST /mcp
app.post("/mcp", async (req, res) => {
  // Un nouveau serveur pour chaque requête (mode simple, sans session)
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });

  // Quand la réponse est envoyée, on ferme le serveur et le transport
  res.on("close", () => {
    transport.close();
    server.close();
  });

  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

app.listen(process.env.PORT, () => {
  console.log(`Server is listening on port ${process.env.PORT}`);
});

module.exports = app;