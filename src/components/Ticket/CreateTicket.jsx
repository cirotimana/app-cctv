import { Container, Row, Col, Form, Button } from "react-bootstrap";
import CustomSelect from "../../shared/CustomSelect";
import { useAuth } from "../../hooks/useAuth";
import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  FaExclamationTriangle,
  FaClipboardList,
  FaCalendarAlt,
  FaStore,
  FaUser,
  FaSave,
  FaDollarSign,
} from "react-icons/fa";

// Importar las funciones de la API
import { getAllIncidentTypes } from "../../api/incidentType";
import { getAllPriorities } from "../../api/priority";
import { createTicket } from "../../api/ticket";
import { getAllStores } from "../../api/store";
import { getAllUsers } from "../../api/user";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const CreateTicket = ({ onHide, onTicketCreated }) => {
  const { currentUser } = useAuth();
  const MySwal = withReactContent(Swal);

  const [formData, setFormData] = useState({
    store_id: "",
    incident_date: "",
    incident_type_id: "",
    status_id: 1,
    priority_id: "",
    owner_id: currentUser.id,
    responsible_id: "",
    observations: "",
    adicional_notes: "",
    attachment: "",
    details: "",
    reception_date: "",
    amount: "",
    amount_type: "",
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

  const [isValid, setIsValid] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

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
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const {
      store_id,
      incident_date,
      incident_type_id,
      priority_id,
      responsible_id,
    } = formData;
    setIsValid(
      store_id &&
        incident_date &&
        incident_type_id &&
        priority_id &&
        responsible_id
    );
  }, [formData]);

  const handleSelectChange = (selectedOption, { name }) => {
    setFormData({
      ...formData,
      [name]: selectedOption.value,
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleDateChange = (e) => {
    setFormData({
      ...formData,
      incident_date: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowErrors(true);
    if (!isValid) return;
  
    try {
      const ticketData = {
        ...formData,
        incident_date: `${formData.incident_date}T00:00:00`,
      };

      MySwal.fire({
        title: "¿Estás seguro de crear el ticket?",
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Aceptar",
        cancelButtonText: "Cancelar",
      }).then(async (result) => {
        if (result.isConfirmed) {
          const newTicket = await createTicket(ticketData); 
          console.log("Nuevo ticket creado:", newTicket); 
          onTicketCreated(newTicket); 
          onHide();
          MySwal.fire("Ticket Creado", "Se creó con éxito su ticket", "success");
        }
      });

    } catch (error) {
      console.error("Error creating ticket:", error);
    }
  };

  const translatePriority = (priority) => {
    switch (priority) {
      case 'low':
        return 'Bajo';
      case 'medium':
        return 'Medio';
      case 'high':
        return 'Alto';
      default:
        return priority;
    }
  };

  return (
    <Container className="mt-4 mb-4">
      <Form onSubmit={handleSubmit}>
        <Row className="g-3">
          <Col xs={12} md={6}>
            <Form.Group>
              <Form.Label>
                <FaStore className="me-2" />
                Tienda
              </Form.Label>
              <CustomSelect
                options={stores}
                value={stores.find(
                  (option) => option.value === formData.store_id
                )}
                onChange={(option) =>
                  handleSelectChange(option, { name: "store_id" })
                }
                isSearchable={true}
              />
              {showErrors && !formData.store_id && (
                <p className="text-danger">Debe seleccionar una tienda</p>
              )}
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group>
              <Form.Label>
                <FaCalendarAlt className="me-2" />
                Fecha de Incidencia
              </Form.Label>
              <Form.Control
                type="date"
                name="incident_date"
                value={formData.incident_date}
                onChange={handleDateChange}
                required
              />
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group>
              <Form.Label>
                <FaClipboardList className="me-2" />
                Tipo de Incidencia
              </Form.Label>
              <CustomSelect
                options={incidentTypes}
                value={incidentTypes.find(
                  (option) => option.value === formData.incident_type_id
                )}
                onChange={(option) =>
                  handleSelectChange(option, { name: "incident_type_id" })
                }
                isSearchable={true}
              />
              {showErrors && !formData.incident_type_id && (
                <p className="text-danger">
                  Debe seleccionar un tipo de incidente
                </p>
              )}
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group>
              <Form.Label>
                <FaExclamationTriangle className="me-2" />
                Prioridad
              </Form.Label>
              <CustomSelect
                options={priorities.map((priority) => ({
                  ...priority,
                  label: translatePriority(priority.label),
                }))}
                value={priorities.find(
                  (option) => option.value === formData.priority_id
                )}
                onChange={(option) =>
                  handleSelectChange(option, { name: "priority_id" })
                }
                isSearchable={true}
              />
              {showErrors && !formData.priority_id && (
                <p className="text-danger">Debe seleccionar una prioridad</p>
              )}
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group>
              <Form.Label>
                <FaUser className="me-2" />
                Asistente a Cargo
              </Form.Label>
              <CustomSelect
                options={users}
                value={users.find(
                  (option) => option.value === formData.responsible_id
                )}
                onChange={(option) =>
                  handleSelectChange(option, { name: "responsible_id" })
                }
                isSearchable={true}
              />
              {showErrors && !formData.responsible_id && (
                <p className="text-danger">Debe seleccionar un asistente a cargo</p>
              )}
            </Form.Group>
          </Col>

          {/* Campo para ingresar el monto */}
          <Col xs={12} md={6}>
            <Form.Group>
              <Form.Label>
                <FaDollarSign className="me-2" />
                Monto
              </Form.Label>
              <Form.Control
                type="text"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>

          {/* Desplegable para seleccionar el tipo de monto */}
          <Col xs={12} md={6}>
            <Form.Group>
              <Form.Label>
                <FaClipboardList className="me-2" />
                Tipo de Monto
              </Form.Label>
              <CustomSelect
                options={amountTypes}
                value={amountTypes.find(
                  (option) => option.value === formData.amount_type
                )}
                onChange={(option) =>
                  handleSelectChange(option, { name: "amount_type" })
                }
                isSearchable={true}
              />
            </Form.Group>
          </Col>

          <Col xs={12} md={6}>
            <Form.Group>
              <Form.Label>
                <FaClipboardList className="me-2" />
                Detalles
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="details"
                value={formData.details}
                onChange={handleChange}
              />
            </Form.Group>
          </Col>

          <Col xs={12} className="d-flex justify-content-end">
            <Button
              className="px-5"
              type="submit"
              variant="primary"
              size="sm"
              disabled={!isValid}
            >
              <FaSave className="me-2" />
              Guardar
            </Button>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

CreateTicket.propTypes = {
  onHide: PropTypes.func.isRequired,
  onTicketCreated: PropTypes.func.isRequired,
};

export default CreateTicket;
