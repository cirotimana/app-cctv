import { getYesterdayDate, getTomorrowDate } from "../../utils/DateUtils";
import NewNotifications from "../../components/History/NewNotifications";
import { Row, Col, Spinner, Form, Card, Button } from "react-bootstrap";
import EventTimeline from "../../components/History/EventTimeline";
import EventHistory from "../../components/History/EventHistory";
import { FaHistory, FaExclamationTriangle } from "react-icons/fa";
import AccessDenied  from "../Error/AccessDenied";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import * as history  from "../../api/events";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";


const History = () => {

  const { hasAccessToModule } = useAuth();

  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [startDate, setStartDate] = useState(getYesterdayDate());
  const [loadingTimeline, setLoadingTimeline] = useState(true);
  const [endDate, setEndDate] = useState(getTomorrowDate());
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [notifications, setNotifications] = useState({});
  const [eventTimeline, setEventTimeline] = useState([]);
  const [error, setError] = useState(null);
  const [events, setEvents] = useState([]);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const handleShow = () => setShowModal(true);
  const handleClose = () => setShowModal(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents(startDate, endDate);
    handleDateChange(startDate, endDate);
    handleEventTimeline(startDate, endDate);
  }, [startDate, endDate]);

  const fetchEvents = async (startDate, endDate) => {
    try {
      const result = await history.getEventSummaryByDateRange(startDate, endDate);
      setEvents(result);
    } catch (err) {
      setError("Error al cargar los eventos");
      toast.error("Error al cargar los eventos");
    } finally {
      setLoadingEvents(false);
    }
  };

  const handleDateChange = async (startDate, endDate) => {
    try {
      const result = await history.getNewNotificationsCountByDate(startDate, endDate);
      setNotifications(result);
    } catch (err) {
      setError("Error al cargar las notificaciones");
      toast.error("Error al cargar las notificaciones");
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleEventTimeline = async (startDate, endDate) => {
    try {
      const result = await history.getLogHistoryTimeline(startDate, endDate);
      setEventTimeline(result);
    } catch (err) {
      setError("Error al cargar el historial de eventos");
      toast.error("Error al cargar el historial de eventos");
    } finally {
      setLoadingTimeline(false);
    }
  };

  if (loadingEvents || loadingNotifications || loadingTimeline) {
    return (
      <div className="text-center">
        <Spinner animation="border" variant="primary" />
        <p>Cargando...</p>
      </div>
    );
  }

  if (error) {
    setTimeout(() => {
      navigate("/");
    }, 5000);

    return (
      <div className=" d-flex justify-content-center mt-4 text-center">
        <Card className="shadow-sm">
          <Card.Body>
            <div className="bg-danger-subtle p-4 rounded-3">
              <FaExclamationTriangle size={50} className="text-danger mb-3" />
              <h4 className="text-danger">Sin datos</h4>
              <p className="text-muted">
                No se encontraron datos para el rango de fechas seleccionado.
              </p>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  if (!hasAccessToModule("history")) {
    return <AccessDenied />;
  }

  return (
    <div>
      <Row className="g-3 mt-2">
        <Col sm={12} md={6} lg={2}>
          <Card className="mb-2 shadow-sm bg-body-tertiary px-2">
            <Card.Body>
              <Form as={Row}>
                <Form.Group controlId="startDate" className="mb-3">
                  <Form.Label>Fecha de inicio</Form.Label>
                  <Form.Control
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </Form.Group>
                <Form.Group controlId="endDate" className="mb-3">
                  <Form.Label>Fecha de fin</Form.Label>
                  <Form.Control
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </Form.Group>
              </Form>
            </Card.Body>
          </Card>
          <Button className="my-2  w-100" size="sm" variant="primary" onClick={handleShow}>
            <FaHistory className="me-2" />
            Ver Historial de Eventos
          </Button>
          <NewNotifications notifications={notifications} />
        </Col>
        <Col sm={12} md={6} lg={10}>
          <EventTimeline events={eventTimeline} />
        </Col>

        

        <EventHistory events={events} showModal={showModal} handleClose={handleClose} />
      </Row>
    </div>
  );
};

export default History;
