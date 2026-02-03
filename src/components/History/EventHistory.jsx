import { FaArrowRight, FaArrowCircleDown, FaArrowCircleUp } from "react-icons/fa";
import { Table, Modal, Button } from "react-bootstrap";
import useDarkMode from "../../hooks/useDarkMode";
import PropTypes from "prop-types";

// Logo imports
import logoDarkSamsung from "../../assets/img/samsung_dark.png";
import logoDarkHv from "../../assets/img/hikvision_dark.png";
import logoHikvision from "../../assets/img/hikvision.png";
import logoSamsung from "../../assets/img/samsung.png";

const EventHistory = ({ showModal, handleClose, events }) => {
  const { darkMode } = useDarkMode();

  const getLogo = (model) => {
    if (model === "EventHv") {
      return darkMode ? logoDarkHv : logoHikvision;
    } else if (model === "EventSamsung") {
      return darkMode ? logoDarkSamsung : logoSamsung;
    }
    return null;
  };

  return (
    <>
      <Modal show={showModal} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Historial de Eventos</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Table striped bordered hover responsive condensed>
            <thead>
              <tr>
                <th>Marca</th>
                <th>Evento</th>
                <th>Nuevo - Pendiente</th>
                <th>Pendiente - Completado</th>
                <th>Completado - Nuevo</th>
                <th>Completado - Pendiente</th>
                <th>Pendiente - Nuevo</th>
                <th>Nuevo - Completado</th>
                <th>Nuevo - Asociado</th>
                <th>Pendiente - Asociado</th>
                <th>Completado - Asociado</th>
                <th>Asociado - Pendiente</th>
                <th>Asociado - Nuevo</th>
                <th>Asociado - Completado</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event, index) => (
                <tr key={index}>
                  <td>
                    <img
                      src={getLogo(event.model)}
                      alt={event.model}
                      width={80}
                    />
                  </td>
                  <td>{event.event_type}</td>
                  <td>
                    <FaArrowCircleDown className="text-warning me-2" />
                    {event.new_to_pending}
                  </td>
                  <td>
                    <FaArrowRight className="text-success me-2" />
                    {event.pending_to_completed}
                  </td>
                  <td>
                    <FaArrowCircleUp className="text-primary me-2" />
                    {event.completed_to_new}
                  </td>
                  <td>
                    <FaArrowCircleDown className="text-danger me-2" />
                    {event.completed_to_pending}
                  </td>
                  <td>
                    <FaArrowCircleUp className="text-info me-2" />
                    {event.pending_to_new}
                  </td>
                  <td>
                    <FaArrowRight className="text-secondary me-2" />
                    {event.new_to_completed}
                  </td>
                  <td>
                    <FaArrowCircleDown className="text-warning me-2" />
                    {event.new_to_associated}
                  </td>
                  <td>
                    <FaArrowCircleUp className="text-info me-2" />
                    {event.pending_to_associated}
                  </td>
                  <td>
                    <FaArrowRight className="text-success me-2" />
                    {event.completed_to_associated}
                  </td>
                  <td>
                    <FaArrowCircleDown className="text-danger me-2" />
                    {event.associated_to_pending}
                  </td>
                  <td>
                    <FaArrowCircleUp className="text-primary me-2" />
                    {event.associated_to_new}
                  </td>
                  <td>
                    <FaArrowRight className="text-secondary me-2" />
                    {event.associated_to_completed}
                  </td>
                  <td>{event.total_transitions}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

EventHistory.propTypes = {
  showModal: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  events: PropTypes.arrayOf(
    PropTypes.shape({
      model: PropTypes.string.isRequired,
      event_type: PropTypes.string.isRequired,
      new_to_pending: PropTypes.number,
      pending_to_completed: PropTypes.number,
      completed_to_new: PropTypes.number,
      completed_to_pending: PropTypes.number,
      pending_to_new: PropTypes.number,
      new_to_completed: PropTypes.number,
      new_to_associated: PropTypes.number,
      pending_to_associated: PropTypes.number,
      completed_to_associated: PropTypes.number,
      associated_to_pending: PropTypes.number,
      associated_to_new: PropTypes.number,
      associated_to_completed: PropTypes.number,
      total_transitions: PropTypes.number,
    })
  ).isRequired,
};

export default EventHistory;
