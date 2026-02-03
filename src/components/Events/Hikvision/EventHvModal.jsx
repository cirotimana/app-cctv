import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Modal, Button, Form, Row, Col } from "react-bootstrap";
import { toast } from "react-toastify";
import CustomSelect from "../../../shared/CustomSelect";
import * as eventApi from "../../../api/events"; // Importa el API para crear eventos
import { getAllStores } from "../../../api/store"; // Importa el API para obtener tiendas
import {
  FaClipboardList,
  FaCalendarAlt,
  FaStore,
  FaSave,
  FaDatabase,
} from "react-icons/fa";

import Swal from "sweetalert2";

const EventHvModal = ({ show, onHide, onEventCreated }) => {
  // Estado para los datos del formulario
  const [formData, setFormData] = useState({
    eventType: "",
    eventTime: "",
    dvrName: "Embedded Net DVR",
    dvrSerialNumber: "",
    cameraName: "",
    status: "new",
    observations: "",
    externalId: "",
  });

  // Estado para mostrar errores de validación
  const [showErrors, setShowErrors] = useState(false);

  // Estado para las tiendas
  const [stores, setStores] = useState([]);

  // Cargar tiendas al montar el componente
  useEffect(() => {
    const fetchStores = async () => {
      try {
        const storesData = await getAllStores();
        setStores(
          storesData.map((store) => ({
            value: store.ceco,
            label: store.name,
          }))
        );
      } catch (error) {
        toast.error("Error al cargar las tiendas");
      }
    };
    fetchStores();
  }, []);

  useEffect(() => {
    if (show) {
      setFormData({
        eventType: "",
        eventTime: "",
        dvrName: "Embedded Net DVR",
        dvrSerialNumber: "",
        cameraName: "",
        status: "new",
        observations: "",
        externalId: "",
      });
      setShowErrors(false); // También resetea los errores
    }
  }, [show]);

  // Maneja el cambio de los campos del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Maneja el cambio del select de tiendas
  const handleSelectChange = (selectedOption, { name }) => {
    setFormData((prev) => ({
      ...prev,
      [name]: selectedOption.value,
    }));
  };

  // Maneja el envio del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowErrors(true);

    // Validacion de campos obligatorios
    const requiredFields = [
      "eventType",
      "eventTime",
      "dvrName",
      "dvrSerialNumber",
      "externalId",
    ];
    const hasEmpty = requiredFields.some((field) => !formData[field]);
    if (hasEmpty) {
      toast.error("Por favor, complete todos los campos obligatorios.");
      return;
    }

    try {
      // Llama al API para crear el evento
      const newEvent = await eventApi.createEventHv(formData);
      const selectedStore = stores.find(
        (store) => store.value === formData.externalId
      );
      const storeName = selectedStore ? selectedStore.label : "";

      await Swal.fire({
        icon: "success",
        title: "Evento creado exitosamente",
        text: `El evento fue registrado exitosamente para la tienda ${storeName}.`,
        confirmButtonText: "Aceptar",
      });
      if (onEventCreated) onEventCreated(newEvent);
      onHide();
      // Reinicia el formulario
      setFormData({
        eventType: "",
        eventTime: "",
        dvrName: "Embedded Net DVR",
        dvrSerialNumber: "",
        cameraName: "",
        status: "new",
        observations: "",
        externalId: "",
      });
      setShowErrors(false);
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Error al crear el evento",
        text: "Hubo un problema al registrar el evento.",
        confirmButtonText: "Aceptar",
      });
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          <FaDatabase className="me-2" />
          Agregar Evento Hikvision
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>
                  <FaClipboardList className="me-2" />
                  Tipo de Evento
                </Form.Label>
                <Form.Control
                  as="select"
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleChange}
                  required
                  isInvalid={showErrors && !formData.eventType}
                >
                  <option value="">Seleccione un tipo de evento</option>
                  <option value="Time Setting">Time Setting</option>
                  <option value="Video Quality Settings">
                    Video Quality Settings
                  </option>
                </Form.Control>
              </Form.Group>
            </Col>
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>
                  <FaCalendarAlt className="me-2" />
                  Fecha y Hora del Evento
                </Form.Label>
                <Form.Control
                  type="datetime-local"
                  name="eventTime"
                  value={formData.eventTime}
                  onChange={handleChange}
                  required
                  isInvalid={showErrors && !formData.eventTime}
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>
                  <FaClipboardList className="me-2" />
                  Nombre DVR
                </Form.Label>
                <Form.Control
                  type="text"
                  name="dvrName"
                  value={formData.dvrName}
                  onChange={handleChange}
                  required
                  placeholder="Ingrese el nombre del DVR"
                  isInvalid={showErrors && !formData.dvrName}
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>
                  <FaClipboardList className="me-2" />
                  Serie DVR
                </Form.Label>
                <Form.Control
                  type="text"
                  name="dvrSerialNumber"
                  value={formData.dvrSerialNumber}
                  onChange={handleChange}
                  required
                  placeholder="Ingrese el numero de serie del DVR"
                  isInvalid={showErrors && !formData.dvrSerialNumber}
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>
                  <FaClipboardList className="me-2" />
                  Nombre Camara
                </Form.Label>
                <Form.Control
                  type="text"
                  name="cameraName"
                  value={formData.cameraName}
                  onChange={handleChange}
                  placeholder="Ingrese el nombre de la camara"
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>
                  <FaClipboardList className="me-2" />
                  Estado
                </Form.Label>
                <Form.Control
                  as="select"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="new">Nuevo</option>
                  <option value="pending">Pendiente</option>
                  <option value="completed">Completado</option>
                  <option value="associated">Asociado</option>
                </Form.Control>
              </Form.Group>
            </Col>
            <Col xs={12}>
              <Form.Group>
                <Form.Label>
                  <FaClipboardList className="me-2" />
                  Observaciones
                </Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="observations"
                  value={formData.observations}
                  onChange={handleChange}
                  placeholder="Ingrese observaciones adicionales"
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>
                  <FaStore className="me-2" />
                  Tienda
                </Form.Label>
                <CustomSelect
                  options={stores}
                  value={stores.find(
                    (option) => option.value === formData.externalId
                  )}
                  onChange={(option) =>
                    handleSelectChange(option, { name: "externalId" })
                  }
                  isSearchable={true}
                />
                {showErrors && !formData.externalId && (
                  <p className="text-danger">Debe seleccionar una tienda</p>
                )}
              </Form.Group>
            </Col>
            <Col xs={12} className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={onHide}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                <FaSave className="me-2" />
                Guardar Evento
              </Button>
            </Col>
          </Row>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

EventHvModal.propTypes = {
  show: PropTypes.bool.isRequired,
  onHide: PropTypes.func.isRequired,
  onEventCreated: PropTypes.func,
};

export default EventHvModal;
