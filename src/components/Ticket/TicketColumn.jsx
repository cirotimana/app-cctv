import { Card, Col, Badge } from "react-bootstrap";
import TicketCard from "./TicketCard";
import { useDrop } from "react-dnd";
import PropTypes from "prop-types";

const TicketColumn = ({ status, items, handleDrop, statusColors }) => {
  const [, dropRef] = useDrop({
    accept: "TICKET",
    drop: (item) => handleDrop(item.ticket, status),
  });

  return (
    <Col ref={dropRef} key={status} md={3} className="my-2">
      <Card className="bg-body-tertiary text-muted card-hover shadow-sm">
        <Card.Header className="border-0">
          <h6 className="my-1 d-flex justify-content-between align-items-center">
            {status.toUpperCase()}{" "}
            <Badge
              className="opacity-75"
              bg={statusColors[status] || "secondary"}
            >
              {items.length}
            </Badge>
          </h6>
        </Card.Header>
        <Card.Body>
          {items.length === 0 ? (
            <p className="text-muted">No tickets</p>
          ) : (
            items.map((ticket) => (
              <TicketCard
                key={ticket.id}
                // ticket={ticket}
                ticket={{
                  ...ticket,
                  status: ticket.status?.description || "Sin estado",
                }}
                statusColors={statusColors}
              />
            ))
          )}
        </Card.Body>
      </Card>
    </Col>
  );
};

// Definir las propiedades que recibe el componente
const userShape = PropTypes.shape({
  username: PropTypes.string.isRequired,
});

// Definir las propiedades que recibe el componente
const ticketShape = PropTypes.shape({
  id: PropTypes.number.isRequired,
  code: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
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

// Definir las propiedades que recibe el componente
TicketColumn.propTypes = {
  status: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(ticketShape).isRequired,
  handleDrop: PropTypes.func.isRequired,
  statusColors: PropTypes.object.isRequired,
};

export default TicketColumn;
