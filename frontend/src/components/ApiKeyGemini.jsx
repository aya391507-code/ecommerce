// Saisie de la clé API Gemini : elle est enregistrée dans le fichier .env (GEMINI_API_KEY)
import { useState } from "react"
import axios from "axios"

const ApiKeyGemini = () => {
  const [cle, setCle] = useState(import.meta.env.GEMINI_API_KEY || "")

  // Vite écrit la clé dans .env, puis recharge la page
  const enregistrer = (e) => {
    e.preventDefault()
    axios.post("/api/gemini-key", { cle })
  }

  return (
    <form className="d-flex" onSubmit={enregistrer}>
      <input type="password" className="form-control form-control-sm me-2"
        placeholder="Clé API Gemini"
        value={cle} onChange={(e) => setCle(e.target.value)} />
      <button className="btn btn-sm btn-outline-primary">Enregistrer</button>
    </form>
  )
}

export default ApiKeyGemini