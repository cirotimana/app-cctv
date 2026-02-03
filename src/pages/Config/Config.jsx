import { FaCogs, FaListAlt, FaExclamationTriangle } from "react-icons/fa";
import { Row, Col, Card, Container, Accordion } from "react-bootstrap";
import IncidentType from "../../components/Config/IncidentType";
import Conclusion from "../../components/Config/Conclusion";
import Priority from "../../components/Config/Priority";
import Status from "../../components/Config/Status";
import AccessDenied from "../Error/AccessDenied";
import { useAuth } from "../../hooks/useAuth";

const Config = () => {
  const { hasAccessToModule } = useAuth();

  if (!hasAccessToModule("config")) {
    return <AccessDenied />;
  }

  return (
    <Container fluid className="p-2">
      <Row className="mt-4">
        <Col md={3}>
          <div className="text-center shadow p-4">
            <h5 className="d-flex align-items-center justify-content-center">
              <FaCogs className="me-2" />
              Configuración
            </h5>
            <p className="text-muted">
              Gestiona las configuraciones del sistema, como estados, prioridades,
              tipos de incidentes y conclusiones.
            </p>
          </div>
        </Col>
        <Col md={9}>
          <Row className="g-4">
            <Col lg={6}>
              <Accordion defaultActiveKey="0">
                <Accordion.Item eventKey="0">
                  <Accordion.Header>
                    <FaListAlt className="me-2" />
                    Estados
                  </Accordion.Header>
                  <Accordion.Body>
                    <Card className="h-100 shadow">
                      <Card.Body>
                        <Card.Title>Estados</Card.Title>
                        <Card.Text>
                          Gestiona los estados de los tickets (nuevo, abierto, en
                          progreso, cerrado, etc.).
                        </Card.Text>
                        <Status />
                      </Card.Body>
                    </Card>
                  </Accordion.Body>
                </Accordion.Item>
              </Accordion>
            </Col>

            <Col lg={6}>
              <Accordion defaultActiveKey="0">
                <Accordion.Item eventKey="0">
                  <Accordion.Header>
                    <FaListAlt className="me-2" />
                    Prioridades
                  </Accordion.Header>
                  <Accordion.Body>
                    <Card className="h-100 shadow">
                      <Card.Body>
                        <Card.Title>Prioridades</Card.Title>
                        <Card.Text>
                          Define las prioridades de los tickets (baja, media, alta,
                          urgente).
                        </Card.Text>
                        <Priority />
                      </Card.Body>
                    </Card>
                  </Accordion.Body>
                </Accordion.Item>
              </Accordion>
            </Col>
          </Row>

          <Row className="g-4 mt-4">
            <Col lg={6}>
              <Accordion defaultActiveKey="0">
                <Accordion.Item eventKey="0">
                  <Accordion.Header>
                    <FaExclamationTriangle className="me-2" />
                    Tipos de Incidentes
                  </Accordion.Header>
                  <Accordion.Body>
                    <Card className="h-100 shadow">
                      <Card.Body>
                        <Card.Title>Tipos de Incidentes</Card.Title>
                        <Card.Text>Administra los tipos de incidentes.</Card.Text>
                        <IncidentType />
                      </Card.Body>
                    </Card>
                  </Accordion.Body>
                </Accordion.Item>
              </Accordion>
            </Col>

            <Col lg={6}>
              <Accordion defaultActiveKey="0">
                <Accordion.Item eventKey="0">
                  <Accordion.Header>
                    <FaExclamationTriangle className="me-2" />
                    Conclusiones
                  </Accordion.Header>
                  <Accordion.Body>
                    <Card className="h-100 shadow">
                      <Card.Body>
                        <Card.Title>Conclusiones</Card.Title>
                        <Card.Text>
                          Gestiona las conclusiones de los tickets.
                        </Card.Text>
                        <Conclusion />
                      </Card.Body>
                    </Card>
                  </Accordion.Body>
                </Accordion.Item>
              </Accordion>
            </Col>
          </Row>
        </Col>
      </Row>
    </Container>
  );
};

export default Config;
