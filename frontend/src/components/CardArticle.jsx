import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';

function Cardarticle({ article }) {
  return (
    <Card className="h-100 shadow-sm">
      <Card.Img
        variant="top"
        src={article.imageart}
        alt={article.designation}
        style={{ height: '200px', objectFit: 'contain', padding: '10px' }}
      />
      <Card.Body className="d-flex flex-column">
        <Card.Title className="fs-6">{article.designation}</Card.Title>
        <Card.Text className="text-muted small mb-1">
          Réf : {article.reference}
        </Card.Text>
        <Card.Text className="text-muted small mb-2">
          Marque : {article.marque}
        </Card.Text>
        <Card.Text className="fw-bold text-primary fs-5 mt-auto">
          {article.prix} TND
        </Card.Text>
        <Button
          variant="primary"
          disabled={article.qtestock <= 0}
        >
          {article.qtestock > 0 ? 'Ajouter au panier' : 'Rupture de stock'}
        </Button>
      </Card.Body>
    </Card>
  );
}

export default Cardarticle;
