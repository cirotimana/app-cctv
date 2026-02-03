import { FaStore, FaUser, FaCalendarAlt, FaClipboardList } from "react-icons/fa";
import { formatDate } from "../../utils/DateUtils";
import { TbReportSearch } from "react-icons/tb";
import { Card, Badge } from "react-bootstrap";
import { useDrag } from "react-dnd";
import PropTypes from "prop-types";

const TicketCard = ({ ticket }) => {
  const [, dragRef] = useDrag({
    type: "TICKET",
    item: { ticket },
  });

  const priorityColors = {
    low: "primary-subtle",
    medium: "warning-subtle",
    high: "danger-subtle",
  };

  const textPriorityColors = {
    low: "primary",
    medium: "warning",
    high: "danger",
  };

  const priorityLabels = {
    low: "P2",
    medium: "P1",
    high: "P0",
  };

  return (
    <Card
      ref={dragRef}
      key={ticket.id}
      className="mb-3 text-muted shadow"
      style={{ cursor: "move" }}
    >
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="mb-0">{ticket.code}</h6>
          <Badge
            className={`text-capitalize p-2 text-${
              textPriorityColors[ticket.priority.description.toLowerCase()]
            }`}
            bg={
              priorityColors[ticket.priority.description.toLowerCase()] ||
              "secondary-subtle"
            }
          >
            {priorityLabels[ticket.priority.description.toLowerCase()]}
          </Badge>
        </div>
        <Card.Text className="mb-2">
          <FaClipboardList className="me-2" />
          {ticket.incidentType.name}
        </Card.Text>
        <Card.Text className="mb-2">
          <FaStore className="me-2" />
          {ticket.store.name}
        </Card.Text>
        <Card.Text className="mb-2">
          <FaUser className="me-2" />
          {ticket.owner.username}
        </Card.Text>
        <hr />
        <div className="d-flex justify-content-between align-items-center">
          <TbReportSearch size={20} />
          <span className="small">
            <FaCalendarAlt className="me-1" />
            {formatDate(ticket.incident_date)}
          </span>
        </div>
      </Card.Body>
    </Card>
  );
};

const userShape = PropTypes.shape({
  username: PropTypes.string.isRequired,
});

const ticketShape = PropTypes.shape({
  id: PropTypes.number.isRequired,
  code: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  incident_date: PropTypes.string.isRequired,
  responsible: userShape.isRequired,
  owner: userShape.isRequired,
  // Prioridad
  priority: PropTypes.shape({
    description: PropTypes.string.isRequired,
  }).isRequired,
  // Tipo de incidente
  incidentType: PropTypes.shape({
    name: PropTypes.string.isRequired,
  }).isRequired,
  // Tienda
  store: PropTypes.shape({
    name: PropTypes.string.isRequired,
  }).isRequired,
});

TicketCard.propTypes = {
  ticket: ticketShape.isRequired,
};

export default TicketCard;
