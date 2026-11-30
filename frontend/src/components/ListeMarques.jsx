import { useEffect, useState } from "react";
import { callTool } from "../services/mcpService";

function ListeMarques() {
  const [marques, setMarques] = useState([]);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    callTool("list_marques")
      .then((data) => setMarques(data))
      .catch((err) => setErreur(err.message));
  }, []);

  return (
    <div>
      <h2>Marques</h2>
      {erreur && <p style={{ color: "red" }}>Erreur : {erreur}</p>}
      <ul>
        {marques.map((m) => <li key={m}>{m}</li>)}
      </ul>
    </div>
  );
}

export default ListeMarques;