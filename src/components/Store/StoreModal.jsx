import { Modal, Form, Button, Row, Col } from "react-bootstrap";
import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  FaMapMarkerAlt,
  FaMapMarkedAlt,
  FaBuilding,
  FaMapSigns,
  FaBarcode,
  FaStore,
  FaCheck,
  FaTimes,
  FaPhone,
  FaUser,
  FaCogs,
} from "react-icons/fa";

const StoreModal = ({ show, onHide, onSubmit, initialData }) => {
  const [formData, setFormData] = useState({
    name: "",
    ceco: "",
    supervisor_name: "",
    supervisor_phone: "",
    supervisor_area_manager: "",
    supervisor_zone: "",
    supervisor_subzone: "",
    company_id: "",
    status: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      console.log(initialData);
      let supervisor = initialData.supervisor;

      if (typeof supervisor === "string") {
        supervisor = JSON.parse(supervisor);
      }

      let notesData = [];
      try {
        notesData = JSON.parse(initialData.notes) || [];
        if (!Array.isArray(notesData)) {
          notesData = [];
        }
      } catch (e) {
        notesData = [];
      }

      setFormData({
        name: initialData.name || "",
        ceco: initialData.ceco || "",
        supervisor_name: supervisor.name || "",
        supervisor_phone: supervisor.phone || "",
        supervisor_area_manager: supervisor.area_manager || "",
        supervisor_zone: supervisor.zone || "",
        supervisor_subzone: supervisor.subzone || "",
        supervisor_connection_user: supervisor.connection_user || "",
        company_id: initialData.company_id || "",
        status: initialData.status || "",
      });
    } else {
      setFormData({
        name: "",
        ceco: "",
        supervisor_name: "",
        supervisor_phone: "",
        supervisor_area_manager: "",
        supervisor_zone: "",
        supervisor_subzone: "",
        supervisor_connection_user: "",
        company_id: "",
        status: "",
      });
    }
  }, [initialData, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name) {
      errors.name = "El nombre es requerido";
    }
    if (!formData.ceco) {
      errors.ceco = "El CECO es requerido";
    }
    if (!formData.supervisor_name) {
      errors.supervisor_name = "El nombre del supervisor es requerido";
    }
    if (!formData.supervisor_phone) {
      errors.supervisor_phone = "El teléfono del supervisor es requerido";
    }
    if (!formData.supervisor_area_manager) {
      errors.supervisor_area_manager = "El área del supervisor es requerida";
    }
    if (!formData.supervisor_zone) {
      errors.supervisor_zone = "La zona del supervisor es requerida";
    }
    if (!formData.supervisor_subzone) {
      errors.supervisor_subzone = "La subzona del supervisor es requerida";
    }
    if (!formData.supervisor_connection_user) {
      errors.supervisor_connection_user =
        "El usuario de conexión del supervisor es requerido";
    }
    if (!formData.company_id) {
      errors.company_id = "La compañía es requerida";
    }
    setErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const supervisor = {
        name: formData.supervisor_name,
        phone: formData.supervisor_phone,
        area_manager: formData.supervisor_area_manager,
        zone: formData.supervisor_zone,
        subzone: formData.supervisor_subzone,
        connection_user: formData.supervisor_connection_user,
      };

      const flattenedFormData = {
        ...formData,
        notes: JSON.stringify(formData.notes || []),
        supervisor,
      };

      delete flattenedFormData.supervisor_name;
      delete flattenedFormData.supervisor_phone;
      delete flattenedFormData.supervisor_area_manager;
      delete flattenedFormData.supervisor_zone;
      delete flattenedFormData.supervisor_subzone;
      delete flattenedFormData.supervisor_connection_user;

      console.log(flattenedFormData);

      onSubmit(flattenedFormData);

      onHide();
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton className="bg-light">
        <Modal.Title>
          <FaStore className="me-2" />
          {initialData ? "Editar Tienda" : "Crear Tienda"}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Row>
            {/* Columna 1 */}
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>
                  <FaStore className="me-2" />
                  Nombre
                </Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  isInvalid={errors.name}
                  className="rounded-pill"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.name}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>
                  <FaBarcode className="me-2" />
                  CECO
                </Form.Label>
                <Form.Control
                  type="text"
                  name="ceco"
                  value={formData.ceco}
                  onChange={handleChange}
                  isInvalid={errors.ceco}
                  className="rounded-pill"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.ceco}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>
                  <FaBuilding className="me-2" />
                  Empresa
                </Form.Label>
                <Form.Control
                  as="select"
                  name="company_id"
                  value={formData.company_id}
                  onChange={handleChange}
                  isInvalid={errors.company_id}
                  className="rounded-pill"
                >
                  <option value="">Seleccione una empresa</option>
                  <option value="1">FREE GAME</option>
                  <option value="2">IGH</option>
                </Form.Control>
                <Form.Control.Feedback type="invalid">
                  {errors.company_id}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>
                  <FaUser className="me-2" />
                  Supervisor
                </Form.Label>
                <Form.Control
                  type="text"
                  name="supervisor_name"
                  value={formData.supervisor_name}
                  onChange={handleChange}
                  isInvalid={errors.supervisor_name}
                  className="rounded-pill"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.supervisor_name}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            {/* Columna 2 */}
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>
                  <FaPhone className="me-2" />
                  Teléfono
                </Form.Label>
                <Form.Control
                  type="text"
                  name="supervisor_phone"
                  value={formData.supervisor_phone}
                  onChange={handleChange}
                  isInvalid={errors.supervisor_phone}
                  className="rounded-pill"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.supervisor_phone}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>
                  <FaMapSigns className="me-2" />
                  Jefe Comercial
                </Form.Label>
                <Form.Control
                  type="text"
                  name="supervisor_area_manager"
                  value={formData.supervisor_area_manager}
                  onChange={handleChange}
                  isInvalid={errors.supervisor_area_manager}
                  className="rounded-pill"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.supervisor_area_manager}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>
                  <FaMapMarkerAlt className="me-2" />
                  Zona
                </Form.Label>
                <Form.Control
                  type="text"
                  name="supervisor_zone"
                  value={formData.supervisor_zone}
                  onChange={handleChange}
                  isInvalid={errors.supervisor_zone}
                  className="rounded-pill"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.supervisor_zone}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>
                  <FaMapMarkedAlt className="me-2" />
                  Subzona
                </Form.Label>
                <Form.Control
                  type="text"
                  name="supervisor_subzone"
                  value={formData.supervisor_subzone}
                  onChange={handleChange}
                  isInvalid={errors.supervisor_subzone}
                  className="rounded-pill"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.supervisor_subzone}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>
                  <FaMapSigns className="me-2" />
                  Usuario de Conexión
                </Form.Label>
                <Form.Control
                  type="text"
                  name="supervisor_connection_user"
                  value={formData.supervisor_connection_user}
                  onChange={handleChange}
                  isInvalid={errors.supervisor_connection_user}
                  className="rounded-pill"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.supervisor_connection_user}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>
                  <FaCogs className="me-2" />
                  Estado
                </Form.Label>
                <Form.Control
                  as="select"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  isInvalid={errors.status}
                  className="rounded-pill"
                >
                  <option value="">Seleccione un estado</option>
                  <option value="1">Operativo</option>
                  <option value="2">Inoperativo</option>
                  <option value="3">Cerrado</option>
                </Form.Control>
                <Form.Control.Feedback type="invalid">
                  {errors.status}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          {/* Botón de Guardar/Cancelar */}
          <div className="d-flex justify-content-end mt-4">
            <Button
              variant="outline-secondary"
              onClick={onHide}
              className="me-2 rounded-pill"
            >
              <FaTimes className="me-1" />
              Cancelar
            </Button>
            <Button
              variant={initialData ? "warning" : "primary"}
              type="submit"
              className="rounded-pill"
            >
              <FaCheck className="me-1" />
              {initialData ? "Actualizar Registro" : "Crear Registro"}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

StoreModal.propTypes = {
  show: PropTypes.bool.isRequired,
  onHide: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  initialData: PropTypes.object,
};

export default StoreModal;
