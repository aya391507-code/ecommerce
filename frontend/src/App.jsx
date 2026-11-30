import { Routes, Route } from 'react-router';
import ListArticles from './components/ListArticles';
import AddArticle from './components/AddArticle';
import ListeMarques from "./components/ListeMarques";
import EditArticle from './components/EditArticle';
import ListarticlesIA from './components/ListarticlesIA';
import CategoriesMCP from './components/ia-mcp/CategoriesMCP';
import ScategoriesMCP from './components/ia-mcp/ScategoriesMCP';
import ArticlesMCP from './components/ia-mcp/ArticlesMCP';
import Menu from './Menu';

function App() {
  return (
    <>
      <Menu />
      <Routes>
        <Route path="/" element={<ListArticles />} />
        <Route path="/articles" element={<ListArticles />} />
        <Route path="/addArticle" element={<AddArticle />} />
        <Route path="/editArticle/:id" element={<EditArticle />} />
        <Route path="/marques" element={<ListeMarques />} />
        <Route path="/articleIA" element={<ListarticlesIA />} />
        <Route path="/ia-mcp/categories" element={<CategoriesMCP />} />
        <Route path="/ia-mcp/scategories" element={<ScategoriesMCP />} />
        <Route path="/ia-mcp/articles" element={<ArticlesMCP />} />
        <Route path="*" element={<h2 className="container my-3">Page introuvable</h2>} />
      </Routes>
    </>
  );
}

export default App;