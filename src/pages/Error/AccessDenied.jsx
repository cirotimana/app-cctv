import { Container, Row, Col, Button } from "react-bootstrap";
import { FaExclamationTriangle } from "react-icons/fa";
import LoaderPage from "../../utils/LoaderPage";
import { useNavigate } from "react-router-dom"; 
import { useState, useEffect } from "react";

const AccessDenied = () => {
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(10); 
  const navigate = useNavigate(); 

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!loading) {
      const countdownInterval = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);

      const redirectTimeout = setTimeout(() => {
        navigate("/"); 
      }, 10000); 

      return () => {
        clearInterval(countdownInterval);
        clearTimeout(redirectTimeout);
      };
    }
  }, [loading, navigate]);

  if (loading) {
    return <LoaderPage />;
  }

  return (
    <Container
      fluid
      className="vh-100 d-flex align-items-center justify-content-center"
    >
      <Row className="text-center">
        <Col>
          <h1 className="display-1 fw-bold text-danger mb-4">403</h1>
          <p className="fs-3 text-muted mb-3 d-flex align-items-center justify-content-center">
            <FaExclamationTriangle
              className="text-warning me-2 blink"
              size={30}
            />
            Acceso denegado
          </p>
          <p className="lead text-muted mb-4">
            Lo sentimos, no tienes permisos para acceder a esta página.
          </p>
          <p className="text-muted mb-4">
            Serás redirigido automáticamente en{" "}
            <span className="fw-bold text-danger">{countdown}</span> segundos...
          </p>
          <Button
            href="/"
            variant="primary"
            className="rounded-0 px-4 py-2"
          >
            Volver al Inicio
          </Button>
        </Col>
      </Row>
    </Container>
  );
};

export default AccessDenied;