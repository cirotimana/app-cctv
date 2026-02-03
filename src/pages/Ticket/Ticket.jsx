import {
  InputGroup,
  Container,
  Button,
  Modal,
  Form,
  Card,
  Tabs,
  Row,
  Col,
  Tab,
} from "react-bootstrap";
import ResumenTicket from "../../components/Ticket/ResumenTicket";
import { useState, useEffect, useCallback, useRef } from "react";
// import TicketKanban from "../../components/Ticket/TicketKanban";
import CreateTicket from "../../components/Ticket/CreateTicket";
import ResumenUser from "../../components/Ticket/ResumenUser";
import {  FaEdit, FaEye, FaFilter, FaTimes } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import { formatDateDMA, formatDate } from "../../utils/DateUtils";
import { getAllStatuses } from "../../api/status";
import DataTableBase from "../../utils/DataTable";
import AccessDenied from "../Error/AccessDenied";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import * as ticketApi from "../../api/ticket";
import Swal from "sweetalert2";
import UpdateTicket from "../../components/Ticket/UpdateTicket";
import ExcelExport from "../../utils/ExcelExport"; 


const Ticket = () => {
  const { hasAccessToModule, hasRole, hasPermission, currentUser } = useAuth();
  const navigate = useNavigate();

  const [showResumenUserModal, setShowResumenUserModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [activeTab, setActiveTab] = useState("tickets");
  const [statusOptions, setStatusOptions] = useState([]);
  const [dashboardData, setDashboardData] = useState([]);
  const [interactions, setInteractions] = useState({});
  const [showModal, setShowModal] = useState(false);
  // const [kanbanKey, setKanbanKey] = useState(0);
  const notifiedTicketsRef = useRef(new Set());
  const [data, setData] = useState([]);

  // Manejar la apertura y cierre del modal de ResumenUser
  const handleShowResumenUserModal = () => setShowResumenUserModal(true);
  const handleCloseResumenUserModal = () => setShowResumenUserModal(false);

  ///actualziar tiket
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  
  const handleShowUpdateModal = (ticketId) => {
    setSelectedTicketId(ticketId);
    setShowUpdateModal(true);
  };
  
  const handleCloseUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedTicketId(null);
  };


  // Filtros
  const [filtresponsible, setfiltResponsible] = useState(hasRole("admin") || hasRole("coordinador") ? "" : currentUser.username);
  const [filtPriority, setfiltPriority] = useState("");
  const [filtStatus, setfiltStatus] = useState("");
  const [filtStore, setfiltStore] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const tickets = await ticketApi.getAllTickets();
      const allInteractions = await ticketApi.getAllInteractions();


      const interactionsMap = {};
      tickets.forEach((ticket) => {
        interactionsMap[ticket.id] = allInteractions.filter(
          (interaction) => String(interaction.ticket_id) === String(ticket.id)
        );
      });

      // Funcion para verificar la antigüedad de los tickets
      const checkTicketAging = (tickets) => {
        const today = new Date();
        tickets.forEach((ticket) => {
          const incidentDate = new Date(ticket.incident_date);
          const diffTime = Math.abs(today - incidentDate);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          if (
            diffDays > 20 &&
            ticket.status.description !== "resolved" &&
            ticket.status.description !== "closed" &&
            ticket.responsible.username === currentUser.username &&
            !notifiedTicketsRef.current.has(ticket.id) 
          ) {
            toast.warn(
              `El ticket con fecha ${formatDateDMA(ticket.incident_date)} de la tienda ${ticket.store.name} tiene más de 20 días de antigüedad.`,
              {
                autoClose: 5000,
              }
            );
            notifiedTicketsRef.current.add(ticket.id);
          }
        });
      };

      setData(tickets);
      setInteractions(interactionsMap);

      checkTicketAging(tickets);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [currentUser]);

  const fetchDataStatus = useCallback(async () => {
    const data = await getAllStatuses();
    const options = data.map((status) => ({
      label: status.description,
      value: status.id,
    }));
    setStatusOptions(options);
  }, []);

  const fetchDataDashboard = useCallback(async () => {
    const data = await ticketApi.getDashboard();
    setDashboardData(data);
  }, []);

  useEffect(() => {
    fetchData();
    fetchDataStatus();
    fetchDataDashboard();
  }, [fetchData, fetchDataStatus, fetchDataDashboard]);

  const getTicketPriority = (priority) => {
    const priorityClasses = {
      low: "bg-primary-subtle text-primary",
      medium: "bg-warning-subtle text-warning",
      high: "bg-danger-subtle text-danger",
    };

    const priorityLabels = {
      low: "P2",
      medium: "P1",
      high: "P0",
    };

    return priorityClasses[priority] ? (
      <span className={`${priorityClasses[priority]} p-2 rounded-circle`}>
        {priorityLabels[priority]}
      </span>
    ) : (
      priority
    );
  };

  const getAmountDisplay = (amount, amountType) => {
    const amountClasses = {
      Sobrante: "text-success",
      Diferencia: "text-warning",
      Faltante: "text-danger",
    };

    const amountSymbols = {
      Sobrante: "+",
      Diferencia: "+",
      Faltante: "-",
    };

    return (
      <span className={amountClasses[amountType]}>
        {amountSymbols[amountType]}
        {amount}
      </span>
    );
  };

  const handleStatusChange = async (selectedOption, ticketId) => {
    const status = statusOptions.find(
      (option) => String(option.value) === String(selectedOption)
    );

    if (status) {
      const ticket = data.find((ticket) => ticket.id === ticketId);
      
      const ticketInteractions = interactions[ticketId] || [];
      const hasObservation = ticketInteractions.some(
        (interaction) => interaction.interaction_type === "observations"
      );

      if (status.label === "resolved") {
        if (!ticket.attachment) {
          await Swal.fire({
            icon: "warning",
            title: "Falta ingresar documento sustentatorio.",
            showConfirmButton: false,
            timer: 2500
          });
          //document.querySelector(`#status-select-${ticketId}`).value =
          //  ticket.status.id;
          //return;
        }
        if (ticket.conclusion_id === 1) {
          // toast.warn(
          //   "Debe ingresar una conclusión para poder culminar el ticket."
          // );
          Swal.fire({
            icon: "warning",
            title: "Debe ingresar una conclusión para poder culminar el ticket.",
            showConfirmButton: false,
            timer: 2500
          });

          document.querySelector(`#status-select-${ticketId}`).value =
            ticket.status.id;
          return;
        }
        if (!hasObservation) {
          Swal.fire({
            icon: "warning",
            title: "Debe ingresar una observación para poder culminar el ticket.",
            showConfirmButton: false,
            timer: 2500
          });
          document.querySelector(`#status-select-${ticketId}`).value =
            ticket.status.id;
          return;
        }

        // Solicitar el nuevo código al backend
        const response = await ticketApi.generateTicketCode(ticketId);
        
        const newCode = response.code;

        await ticketApi.updateTicketCode(ticketId, {
          newCode: newCode,
        });

        

        await Swal.fire({
          title: "Ticket Resuelto",
          text: `Se concluyó con el ticket, su código es: ${newCode}`,
          icon: "success",
          confirmButtonText: "OK",
        });
      }

      if (status.label === "closed") {
        if (!ticket.attachment) {
          await Swal.fire({
            icon: "warning",
            title: "Falta ingresar documento sustentatorio.",
            showConfirmButton: false,
            timer: 2500
          });
        }
        if (ticket.conclusion_id === 1) {
          Swal.fire({
            icon: "warning",
            title: "Debe ingresar una conclusión para poder cerrar el ticket.",
            showConfirmButton: false,
            timer: 2500
          });

          document.querySelector(`#status-select-${ticketId}`).value =
            ticket.status.id;
          return;
        }
        if (!hasObservation) {
          Swal.fire({
            icon: "warning",
            title: "Debe ingresar una observación para poder cerrar el ticket.",
            showConfirmButton: false,
            timer: 2500
          });
          document.querySelector(`#status-select-${ticketId}`).value =
            ticket.status.id;
          return;
        }     

        await Swal.fire({
          title: "Ticket Cerrado",
          text: `Se cerro el ticket`,
          icon: "success",
          confirmButtonText: "OK",
        });
      }

      const data2 = await ticketApi.updateTicketStatus(ticketId, {
        status_id: status.value,
      });

      fetchData();
      fetchDataDashboard();
      // setKanbanKey((prevKey) => prevKey + 1);
      console.log(data2);
    }
  };

  const handleTicketCreated = () => {
    fetchData();
    fetchDataDashboard();
    // setKanbanKey((prevKey) => prevKey + 1);

    Swal.fire({
      title: "Éxito",
      text: "Ticket creado con éxito.",
      icon: "success",
      confirmButtonText: "OK",
    });
  };

  const statusDescriptions = {
    new: "Nuevo",
    in_progress: "En Progreso",
    resolved: "Resuelto",
    closed: "Cerrado",
  };

  const columns = [
    {
      name: "Código",
      selector: (row) => row.code || "No asignado",
      width: "150px",
      sortable: true,
    },
    {
      name: "Tienda",
      selector: (row) => row.store.name,
      sortable: true,
      width: "250px",
    },
    {
      name: "Zona",
      selector: (row) => {
        if (row.store && row.store.supervisor) {
          const supervisor = JSON.parse(row.store.supervisor);
          return supervisor.zone ? supervisor.zone : "sin zona";
        }
        return "sin zona";
      },
      sortable: true,
      width: "150px",
    },
    {
      name: "Fecha de Incidencia",
      selector: (row) =>
        row.incident_date ? formatDateDMA(row.incident_date) : "No Ingresada",
      width: "160px",
    },
    {
      name: "Incidencia",
      selector: (row) => row.incidentType.name,
      width: "250px",
      sortable: true,
    },
    {
      name: "Detalle",
      selector: (row) => row.details,
      width: "220px",
      sortable: true,
    },
    {
      name: "Solicitante",
      selector: (row) => row.owner.username,
      width: "160px",
      sortable: true,
    },
    {
      name: "Fecha de Solicitud",
      selector: (row) => formatDate(row.created_at),
      width: "160px",
    },
    {
      name: "Asistente a Cargo",
      selector: (row) => row.responsible.username,
      width: "160px"
    },
    {
      name: "Monto",
      selector: (row) => getAmountDisplay(row.amount, row.amount_type),
    },
    {
      name: "Tipo de Monto",
      selector: (row) => row.amount_type,
      width: "160px",
    },
    {
      name: "Prioridad",
      selector: (row) => row.priority.description,
      width: "100px",
      cell: (row) => getTicketPriority(row.priority.description),
    },

    // ...(!hasRole("analista")
    //  ? [
          {
            name: "Inicio de Atención",
            selector: (row) =>
              row.reception_date ? formatDate(row.reception_date) : "Pendiente",
            width: "160px",
          },

          {
            name: "Estado",
            selector: (row) => row.status.description,
            width: "160px",
            cell: (row) => (
              <select
                id={`status-select-${row.id}`}
                className={`form-select px-4 py-1 my-1 ${
                  row.status.description === "new"
                    ? "bg-primary-subtle text-primary"
                    : row.status.description === "in_progress"
                    ? "bg-warning-subtle text-warning"
                    : row.status.description === "resolved"
                    ? "bg-success-subtle text-success"
                    : "bg-secondary-subtle text-secondary"
                }`}
                onChange={(e) => handleStatusChange(e.target.value, row.id)}
                defaultValue={row.status.id}
                disabled={
                  ((row.status.description === "resolved" ||
                    row.status.description === "closed") &&
                  !hasRole("admin")) || hasRole("analista")
                }
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {statusDescriptions[option.label.toLowerCase()] ||
                      option.label}
                  </option>
                ))}
              </select>
            ),
          },

          {
            name: "Fecha de Informe",
            selector: (row) =>
              row.status.description === "closed" ||
              row.status.description === "resolved"
                ? formatDate(row.updated_at)
                : "Pendiente",
            width: "160px",
          },
          {
            name: "Conclusión",
            selector: (row) =>
              row.conclusion ? row.conclusion.description : "",
            width: "250px",
          },
          {
            name: "Observaciones",
            selector: (row) => {
              const ticketInteractions = interactions[row.id] || [];
              const lastObservation = ticketInteractions.reduce(
                (latest, interaction) => {
                  if (interaction.interaction_type === "observations") {
                    return !latest ||
                      new Date(interaction.created_at) >
                        new Date(latest.created_at)
                      ? interaction
                      : latest;
                  }
                  return latest;
                },
                null
              );
              return lastObservation ? lastObservation.comment : "";
            },
            width: "250px",
          },
          {
            name: "Notas Adicionales",
            selector: (row) => {
              const ticketInteractions = interactions[row.id] || [];
              const lastObservation = ticketInteractions.reduce(
                (latest, interaction) => {
                  if (interaction.interaction_type === "additional_note") {
                    return !latest ||
                      new Date(interaction.created_at) >
                        new Date(latest.created_at)
                      ? interaction
                      : latest;
                  }
                  return latest;
                },
                null
              );
              return lastObservation ? lastObservation.comment : "";
            },
            width: "160px",
          },
          {
            name: "Documento Sustentatorio",
            cell: (row) => (
              <span
                style={{
                  fontWeight: "bold", 
                  color: row.attachment ? "green" : "red", 
                  animation: !row.attachment ? "blink 1s infinite" : "none", 
                }}
              >
                {row.attachment ? "Cargado" : "Pendiente"}
              </span>
            ),
            width: "200px",
          },
          {
            name: "Acciones",
            center: true,
            cell: (row) => (
              <>
              <Button
                href="#"
                className="me-2 my-1 py-1 px-2 rounded-circle"
                variant="primary"
                size="sm"
                onClick={() => {
                  if (
                    row.status.description !== "in_progress" &&
                    row.status.description !== "resolved" &&
                    row.status.description !== "closed" &&
                    !hasRole("admin")
                  ) {
                    Swal.fire({
                      icon: "warning",
                      title: "Inicia el ticket para continuar",
                      showConfirmButton: false,
                      timer: 1500
                    });
                    return;
                  }
                  navigate(`/ticket/view/${row.id}`);
                }}
                disabled={
                  ((row.status.description === "resolved" ||
                    row.status.description === "closed") &&
                  !hasRole("admin")) && row.attachment !=="" || hasRole("analista")
                }
              >
                <FaEdit />
              </Button>

              <Button
              href="#"
              className="me-2 my-1 py-1 px-2 rounded-circle"
              variant="primary"
              size="sm"
              onClick={() => handleShowUpdateModal(row.id)}
              disabled={!hasRole("admin") && !hasRole("coordinador") && !hasRole("analista")} 
              >
              <FaEye />
              </Button>

              </>
            ),
          },
    //    ]
    //  : []),
  ];

const getTicketsForExport = () => {
  return filteredTickets.map((ticket) => {
    
    const ticketInteractions = interactions[ticket.id] || [];
   
    const lastObservation = ticketInteractions.reduce((latest, interaction) => {
      if (interaction.interaction_type === "observations") {
        return !latest || new Date(interaction.created_at) > new Date(latest.created_at)
          ? interaction
          : latest;
      }
      return latest;
    }, null);

   
    const lastAdditionalNote = ticketInteractions.reduce((latest, interaction) => {
      if (interaction.interaction_type === "additional_note") {
        return !latest || new Date(interaction.created_at) > new Date(latest.created_at)
          ? interaction
          : latest;
      }
      return latest;
    }, null);

    
    return {
      codigo: ticket.code || "No asignado",
      tienda: ticket.store?.name || "",
      zona: ticket.store?.supervisor ? JSON.parse(ticket.store.supervisor).zone : "",
      fechaIncidencia: ticket.incident_date ? formatDateDMA(ticket.incident_date) : "",
      incidencia: ticket.incidentType?.name || "",
      detalle: ticket.details || "",
      solicitante: ticket.owner?.username || "",
      fechaSolicitud: ticket.created_at ? formatDate(ticket.created_at) : "",
      responsable: ticket.responsible?.username || "",
      monto: ticket.amount || "",
      tipoMonto: ticket.amount_type || "",
      prioridad: ticket.priority?.description || "",
      estado: ticket.status?.description
        ? statusDescriptions[ticket.status.description] || ticket.status.description
        : "",
      fechaInforme: ticket.updated_at ? formatDate(ticket.updated_at) : "",
      conclusion: ticket.conclusion?.description || "",
  
      observaciones: lastObservation ? lastObservation.comment : "",
      notasAdicionales: lastAdditionalNote ? lastAdditionalNote.comment : "",
      documento: ticket.attachment ? "Cargado" : "Pendiente",
    };
  });
};

  const handleShow = () => setShowModal(true);
  const handleClose = () => {
    setShowModal(false);
    setSelectedTicket(null);
  };

  const handleFiltStore = (e) => {
    setfiltStore(e.target.value);
  };

  const handleFiltStatus = (e) => {
    setfiltStatus(e.target.value);
  };

  const handleFiltResponsible = (e) => {
    setfiltResponsible(e.target.value);
  };

  const handleFiltPriority = (e) => {
    setfiltPriority(e.target.value);
  };

  const filteredTickets = data.filter((ticket) => {
    const filtStatusLower = filtStatus.toLowerCase();
    const filtStoreLower = filtStore.toLowerCase();
    const filtresponsibleLower = filtresponsible.toLowerCase();
    const filtPriorityLower = filtPriority.toLowerCase();
  
    // Control data
    const storeNameLower = ticket.store.name
      ? ticket.store.name.toLowerCase()
      : "";
    const statusLower = ticket.status
      ? ticket.status.description.toLowerCase()
      : "";
    const priorityLower = ticket.priority
      ? ticket.priority.description.toLowerCase()
      : "";
    const responsibleLower = ticket.responsible
      ? ticket.responsible.username.toLowerCase()
      : "";
    const ownerLower = ticket.owner
      ? ticket.owner.username.toLowerCase()
      : "";
  
    // Filtrar por responsable y solicitante
    const isAssignedToUser = responsibleLower === currentUser.username.toLowerCase();
    const isCreatedByUser = ownerLower === currentUser.username.toLowerCase();
  
    const canViewTicket =
      hasRole("admin") || hasRole("coordinador") || isAssignedToUser || isCreatedByUser;
  
    return (
      canViewTicket && // Solo mostrar tickets que el usuario puede ver
      (!filtStatusLower || statusLower.includes(filtStatusLower)) &&
      (!filtStoreLower || storeNameLower.includes(filtStoreLower)) &&
      (!filtresponsibleLower || 
        responsibleLower.includes(filtresponsibleLower) || 
        ownerLower.includes(filtresponsibleLower)) && // Incluye tanto responsable como solicitante
      (!filtPriorityLower || priorityLower.includes(filtPriorityLower))
    );
  });

  if (!hasAccessToModule("ticket")) {
    return <AccessDenied />;
  }

  return (
    <Container fluid className="my-4">
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        id="ticket-tabs"
        className="my-3"
      >
        <Tab eventKey="tickets" title="Tickets">
          <Row>
            <Col md={3} className="my-3">
              <Card>
                <Card.Body>
                  <Button
                    className="mb-2 d-grid w-100"
                    size="sm"
                    variant="primary"
                    onClick={handleShow}
                    disabled={!hasPermission("create.ticket")}
                  >
                    Crear Ticket
                  </Button>
                  <Button
                    className="mb-2 d-grid w-100"
                    size="sm"
                    variant="warning"
                    onClick={handleShowResumenUserModal}
                  >
                    Resumen de Tickets por Usuario
                  </Button>
                  <hr />
                  <ResumenTicket
                    dashboardData={dashboardData}
                    totalTickets={data.length}
                  />
                </Card.Body>
              </Card>
            </Col>
            <Col md={9} className="my-3 p-3 bg-body-tertiary shadow rounded-3">
              <Row>
                <Col md={2} className="mb-4">
                  <InputGroup className="my-1">
                    <Form.Control
                      as="select"
                      value={filtStatus}
                      onChange={handleFiltStatus}
                      placeholder="Filtrar por estado"
                    >
                      <option value="">Estado</option>
                      <option value="new">Nuevo</option>
                      <option value="in_progress">En Progreso</option>
                      <option value="resolved">Resuelto</option>
                      <option value="closed">Cerrado</option>
                    </Form.Control>
                    <InputGroup.Text>
                      {filtStatus ? (
                        <FaTimes onClick={() => setfiltStatus("")} />
                      ) : (
                        <FaFilter />
                      )}
                    </InputGroup.Text>
                  </InputGroup>
                </Col>

                <Col md={3} className="mb-4">
                  <InputGroup className="my-1">
                    <Form.Control
                      type="text"
                      value={filtStore}
                      onChange={handleFiltStore}
                      placeholder="Tienda"
                    />
                    <InputGroup.Text>
                      {filtStore ? (
                        <FaTimes onClick={() => setfiltStore("")} />
                      ) : (
                        <FaFilter />
                      )}
                    </InputGroup.Text>
                  </InputGroup>
                </Col>

                <Col md={3} className="mb-4">
                  <InputGroup className="my-1">
                    <Form.Control
                      type="text"
                      value={filtresponsible}
                      onChange={handleFiltResponsible}
                      placeholder="Asistente a Cargo"
                      readOnly={!hasRole("admin") && !hasRole("coordinador")}
                    />
                    <InputGroup.Text>
                      {filtresponsible ? (
                        <FaTimes onClick={() => {
                          if (hasRole("admin") || hasRole("coordinador")) {
                            setfiltResponsible("");
                          } else {
                            toast.warn("No tienes permiso para borrar este filtro.");
                          }
                        }}
                         />
                      ) : (
                        
                        <FaFilter />
                      )}
                    </InputGroup.Text>
                  </InputGroup>
                </Col>

                <Col md={2} className="mb-4">
                  <InputGroup className="my-1">
                    <Form.Control
                      as="select"
                      value={filtPriority}
                      onChange={handleFiltPriority}
                      placeholder="Filtrar por prioridad"
                    >
                      <option value="">Prioridad</option>
                      <option value="low">Baja</option>
                      <option value="medium">Media</option>
                      <option value="high">Alta</option>
                    </Form.Control>
                    <InputGroup.Text>
                      {filtPriority ? (
                        <FaTimes onClick={() => setfiltPriority("")} />
                      ) : (
                        <FaFilter />
                      )}
                    </InputGroup.Text>
                  </InputGroup>
                </Col>

                <Col md={2} className="mb-4">
                  <InputGroup className="my-1">
                  <ExcelExport
                    data={getTicketsForExport()}
                    fileName="tickets"
                    buttonLabel="Exportar a Excel"
                  />
                  </InputGroup>
                </Col>

                <hr />

                <DataTableBase
                  columns={columns}
                  data={filteredTickets}
                  dense={false}
                  fixedHeader
                  fixedHeaderScrollHeight="300px"
                />
              </Row>
            </Col>
          </Row>
        </Tab>
        {/* <Tab eventKey="kanban" title="Kanban">
          <TicketKanban key={kanbanKey} />
        </Tab> */}
      </Tabs>

      <Modal show={showModal} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedTicket ? "Editar Ticket" : "Crear Ticket"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <CreateTicket
            onHide={handleClose}
            onTicketCreated={handleTicketCreated}
          />
        </Modal.Body>
      </Modal>

      {selectedTicketId && (
      <UpdateTicket
        show={showUpdateModal}
        onHide={handleCloseUpdateModal}
        ticketId={selectedTicketId}
        onTicketUpdated={() => {
          fetchData(); // Refresca los datos después de actualizar
          fetchDataDashboard();
        }}
      />
      )}

      <ResumenUser
        tickets={data}
        showModal={showResumenUserModal}
        handleCloseModal={handleCloseResumenUserModal}
      />

      <ToastContainer />
    </Container>
  );
};

export default Ticket;
