import { FaTicketAlt, FaSpinner } from "react-icons/fa";
import DataTableBase from "../../utils/DataTable";
import { Modal } from "react-bootstrap";
import PropTypes from "prop-types";

// Función para contar los tickets por usuario y estado
const countTicketsByUser = (tickets) => {
  const userTicketCount = {};

  tickets.forEach((ticket) => {
    const username = ticket.responsible.username;
    const status = ticket.status.description;

    if (!userTicketCount[username]) {
      userTicketCount[username] = { new: 0, inProgress: 0 };
    }

    if (status === "new") {
      userTicketCount[username].new += 1;
    } else if (status === "in_progress") {
      userTicketCount[username].inProgress += 1;
    }
  });

  return Object.keys(userTicketCount).map((username) => ({
    username,
    new: userTicketCount[username].new,
    inProgress: userTicketCount[username].inProgress,
    total: userTicketCount[username].new + userTicketCount[username].inProgress,
  }));
};

const ResumenUser = ({ tickets, showModal, handleCloseModal }) => {
  const userTicketList = countTicketsByUser(tickets);

  // Columnas para el DataTable
  const columns = [
    {
      name: "Usuario",
      selector: (row) => row.username,
      sortable: true,
      style: { fontSize: "0.7rem" },
    },
    {
      name: <><FaTicketAlt className="me-1 text-info" /> Nuevos</>,
      selector: (row) => row.new,
      sortable: true,
      center: true,
      style: { fontSize: "0.7rem" },
    },
    {
      name: <><FaSpinner className="me-1 text-warning" /> En Progreso</>,
      selector: (row) => row.inProgress,
      sortable: true,
      center: true,
      style: { fontSize: "0.7rem" },
    },
    {
      name: <><FaTicketAlt className="me-1 text-secondary" /> Total</>,
      selector: (row) => row.total,
      sortable: true,
      center: true,
      style: { fontSize: "0.7rem" },
    },
  ];

  return (
    <Modal show={showModal} onHide={handleCloseModal} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Resumen de Tickets por Usuario</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <DataTableBase
          columns={columns}
          data={userTicketList}
          pagination
          paginationPerPage={5}
          paginationRowsPerPageOptions={[5, 10, 20, 50, 100]}
        />
      </Modal.Body>
    </Modal>
  );
};

ResumenUser.propTypes = {
  tickets: PropTypes.array.isRequired,
  showModal: PropTypes.bool.isRequired,
  handleCloseModal: PropTypes.func.isRequired,
};

export default ResumenUser;