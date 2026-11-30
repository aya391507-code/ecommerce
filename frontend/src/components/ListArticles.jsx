import { useEffect, useState } from 'react';
import axios from 'axios';
import ElementsArticle from './ElementsArticle';

function ListArticles() {
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3001/api/articles')
      .then((response) => setArticles(response.data))
      .catch((error) => console.log(error));
  }, []);

  const deleteProd = (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet article ?')) {
      return;
    }
    axios.delete('http://localhost:3001/api/articles/' + id)
      .then(() => {
        console.log('Suppression effectuée !');
        setArticles((prevArticles) =>
          prevArticles.filter((article) => article._id !== id)
        );
      })
      .catch((error) => console.log(error));
  };

  return (
    <div className="container my-3">
      <h2>Liste des articles</h2>
      <ElementsArticle articles={articles} deleteProd={deleteProd} />
    </div>
  );
}

export default ListArticles;