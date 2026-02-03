import { useState, useEffect } from "react";
import { Modal, Button, Form, Row, Col } from "react-bootstrap";
import PropTypes from "prop-types";
import CustomSelect from "../../shared/CustomSelect";
import * as ticketApi from "../../api/ticket";
import { getAllIncidentTypes } from "../../api/incidentType";
import { getAllPriorities } from "../../api/priority";
import { getAllStores } from "../../api/store";
import { getAllUsers } from "../../api/user";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const UpdateTicket = ({ show, onHide, ticketId, onTicketUpdated }) => {
  const MySwal = withReactContent(Swal);
  const [ticketData, setTicketData] = useState({
    store_id: "",
    incident_date: "",
    incident_type_id: "",
    priority_id: "",
    responsible_id: "",
    amount: "",
    amount_type: "",
    details: "",
  });

  const [stores, setStores] = useState([]);
  const [incidentTypes, setIncidentTypes] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [users, setUsers] = useState([]);
  const [amountTypes] = useState([
    { value: "Sobrante", label: "Sobrante" },
    { value: "Diferencia", label: "Diferencia" },
    { value: "Faltante", label: "Faltante" },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [storesData, prioritiesData, incidentTypesData, usersData] =
          await Promise.all([
            getAllStores(),
            getAllPriorities(),
            getAllIncidentTypes(),
            getAllUsers(),
          ]);

        setStores(
          storesData.map((store) => ({ value: store.id, label: store.name }))
        );
        setPriorities(
          prioritiesData.map((priority) => ({
            value: priority.id,
            label: priority.description,
          }))
        );
        setIncidentTypes(
          incidentTypesData.map((type) => ({
            value: type.id,
            label: type.name,
          }))
        );
        setUsers(
          usersData.map((user) => ({ value: user.id, label: user.username }))
        );
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Error al cargar los datos necesarios.");
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const fetchTicket = async () => {
      if (ticketId) {
        try {
          const ticket = await ticketApi.getTicket(ticketId);
          setTicketData({
            store_id: ticket.store.id,
            incident_date: ticket.incident_date ? ticket.incident_date.split("T")[0] : "",
            incident_type_id: ticket.incidentType.id,
            priority_id: ticket.priority.id,
            responsible_id: ticket.responsible.id,
            amount: ticket.amount,
            amount_type: ticket.amount_type,
            details: ticket.details,
          });
        } catch (error) {
          console.error("Error fetching ticket data:", error);
          toast.error("Error al cargar los datos del ticket.");
        }
      }
    };

    fetchTicket();
  }, [ticketId]);

  const handleSelectChange = (selectedOption, { name }) => {
    setTicketData({
      ...ticketData,
      [name]: selectedOption.value,
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTicketData({
      ...ticketData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      
      const formattedData = {
        ...ticketData,
        incident_date: `${ticketData.incident_date}T00:00:00`, 
      };
  
      await ticketApi.updateTicket(ticketId, formattedData); 
      MySwal.fire("Ticket Actualizado", "Se actualizó su ticket con éxito", "success");
      onTicketUpdated(); 
      onHide(); 
    } catch (error) {
      console.error("Error updating ticket:", error);
      toast.error("Error al actualizar el ticket.");
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Actualizar Ticket</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>Tienda</Form.Label>
                <CustomSelect
                  options={stores}
                  value={stores.find(
                    (option) => option.value === ticketData.store_id
                  )}
                  onChange={(option) =>
                    handleSelectChange(option, { name: "store_id" })
                  }
                  isSearchable={true}
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>Fecha de Incidencia</Form.Label>
                <Form.Control
                  type="date"
                  name="incident_date"
                  value={ticketData.incident_date}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>Tipo de Incidencia</Form.Label>
                <CustomSelect
                  options={incidentTypes}
                  value={incidentTypes.find(
                    (option) => option.value === ticketData.incident_type_id
                  )}
                  onChange={(option) =>
                    handleSelectChange(option, { name: "incident_type_id" })
                  }
                  isSearchable={true}
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>Prioridad</Form.Label>
                <CustomSelect
                  options={priorities}
                  value={priorities.find(
                    (option) => option.value === ticketData.priority_id
                  )}
                  onChange={(option) =>
                    handleSelectChange(option, { name: "priority_id" })
                  }
                  isSearchable={true}
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>Asistente a Cargo</Form.Label>
                <CustomSelect
                  options={users}
                  value={users.find(
                    (option) => option.value === ticketData.responsible_id
                  )}
                  onChange={(option) =>
                    handleSelectChange(option, { name: "responsible_id" })
                  }
                  isSearchable={true}
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>Monto</Form.Label>
                <Form.Control
                  type="text"
                  name="amount"
                  value={ticketData.amount}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>Tipo de Monto</Form.Label>
                <CustomSelect
                  options={amountTypes}
                  value={amountTypes.find(
                    (option) => option.value === ticketData.amount_type
                  )}
                  onChange={(option) =>
                    handleSelectChange(option, { name: "amount_type" })
                  }
                  isSearchable={true}
                />
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group>
                <Form.Label>Detalles</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="details"
                  value={ticketData.details}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            <Col xs={12} className="d-flex justify-content-end">
              <Button variant="primary" type="submit">
                Guardar Cambios
              </Button>
            </Col>
          </Row>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

UpdateTicket.propTypes = {
  show: PropTypes.bool.isRequired,
  onHide: PropTypes.func.isRequired,
  ticketId: PropTypes.number.isRequired,
  onTicketUpdated: PropTypes.func.isRequired,
};

export default UpdateTicket;