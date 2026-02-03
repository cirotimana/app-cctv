import { Card, ProgressBar, ListGroup, Alert } from "react-bootstrap";
import { FaClipboardList, FaInfoCircle } from "react-icons/fa";
import { BsCircleFill } from "react-icons/bs";
import PropTypes from "prop-types";

const ResumenTicket = ({ dashboardData, totalTickets }) => {
  // Validar si no hay datos
  if (!dashboardData.length || totalTickets === 0) {
    return (
      <Alert variant="info" className="d-flex align-items-center">
        <FaInfoCircle className="me-2" size={20} />
        No hay información disponible para mostrar.
      </Alert>
    );
  }

  // Calcular totales por estado
  const calculateTotalsByStatus = () => {
    const totals = {
      new: { total: 0, priorities: {} },
      in_progress: { total: 0, priorities: {} },
      resolved: { total: 0, priorities: {} },
      closed: { total: 0, priorities: {} },
    };

    dashboardData.forEach((item) => {
      const status = item.status_description;
      const priority = item.priority_description;

      // Sumar al total del estado
      totals[status].total += item.totalTickets;

      // Sumar al total de la prioridad dentro del estado
      if (!totals[status].priorities[priority]) {
        totals[status].priorities[priority] = 0;
      }
      totals[status].priorities[priority] += item.totalTickets;
    });

    return totals;
  };

  const statusTotals = calculateTotalsByStatus();

  const getStatusVariant = (status) => {
    switch (status) {
      case "new":
        return "primary";
      case "in_progress":
        return "warning";
      case "resolved":
        return "success";
      case "closed":
        return "secondary";
      default:
        return "info";
    }
  };

  const translateStatus = (status) => {
    switch (status) {
      case "new":
        return "Nuevo";
      case "in_progress":
        return "En Progreso";
      case "resolved":
        return "Resuelto";
      case "closed":
        return "Cerrado";
      default:
        return status;
    }
  };

  const getPriorityVariant = (priority) => {
    switch (priority) {
      case "high":
        return "danger";
      case "medium":
        return "warning";
      case "low":
        return "success";
      default:
        return "secondary";
    }
  };

  const translatePriority = (priority) => {
    switch (priority) {
      case "high":
        return "Alta";
      case "medium":
        return "Media";
      case "low":
        return "Baja";
      default:
        return priority;
    }
  };

  return (
    <Card className="shadow-sm">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
          <div className="d-flex align-items-center">
            <FaClipboardList className="me-2 text-primary" size={20} />
            <h6 className="mb-0">Resumen de Tickets</h6>
          </div>
          <span className="badge bg-primary">
            Total → {totalTickets}
          </span>
        </div>

        {/* Barra de progreso principal con porcentajes sobre el total real */}
        <ProgressBar className="mb-4" style={{ height: "2rem" }}>
          {Object.entries(statusTotals).map(([status, data]) => {
            const percentage = (data.total / totalTickets) * 100;
            return (
              <ProgressBar
                key={status}
                variant={getStatusVariant(status)}
                now={percentage}
                label={`${percentage.toFixed(0)}%`}
                style={{ transition: "width 0.5s ease-in-out" }}
              />
            );
          })}
        </ProgressBar>

        {/* Desglose por estado */}
        <ListGroup variant="flush">
          {Object.entries(statusTotals).map(([status, data]) => (
            <ListGroup.Item key={status} className="px-0 py-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="d-flex align-items-center">
                  <BsCircleFill
                    className={`me-2 text-${getStatusVariant(status)}`}
                    size={10}
                  />
                  <span className="fw-semibold">{translateStatus(status)}</span>
                </div>
                <span className={`badge bg-${getStatusVariant(status)}`}>
                  {data.total} ({((data.total / totalTickets) * 100).toFixed(0)}
                  %)
                </span>
              </div>

              {/* Desglose de prioridades dentro del estado */}
              <div className="ms-4 mt-2">
                {Object.entries(data.priorities).map(([priority, count]) => (
                  <div
                    key={priority}
                    className="d-flex justify-content-between align-items-center mb-1"
                  >
                    <div className="d-flex align-items-center">
                      <BsCircleFill
                        className={`me-2 text-${getPriorityVariant(priority)}`}
                        size={8}
                      />
                      <span className="small">
                        Prioridad {translatePriority(priority)}
                      </span>
                    </div>
                    <span className="small text-muted">
                      {count} ({((count / data.total) * 100).toFixed(0)}%)
                    </span>
                  </div>
                ))}
              </div>
            </ListGroup.Item>
          ))}
        </ListGroup>
      </Card.Body>
    </Card>
  );
};

ResumenTicket.propTypes = {
  dashboardData: PropTypes.array.isRequired,
  totalTickets: PropTypes.number.isRequired,
};

export default ResumenTicket;