import { Modal, Button, Form, Row, Col, InputGroup } from "react-bootstrap";
import CustomSelect from "../../shared/CustomSelect";
import { getAllStores } from "../../api/store";
import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  FaStickyNote,
  FaEnvelope,
  FaCheck,
  FaTimes,
  FaCogs,
} from "react-icons/fa";

const DvrFormModal = ({ show, onHide, onSubmit, initialData }) => {
  const [stores, setStores] = useState([]);

  const fetchStores = async () => {
    try {
      const stores = await getAllStores();
      setStores(stores);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const [formData, setFormData] = useState({
    store_ceco: "",
    dvr_name: "",
    notification_email_in: "",
    notification_email_out: "",
    remote_connection_tool: "",
    notes: [],
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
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
        store_ceco: initialData.store_ceco || "",
        dvr_name: initialData.dvr_name || "",
        notification_email_in: initialData.notification_email_in || "",
        notification_email_out: initialData.notification_email_out || "",
        remote_connection_tool: initialData.remote_connection_tool || "",
        notes: notesData,
      });
    } else {
      setFormData({
        store_ceco: "",
        dvr_name: "",
        notification_email_in: "",
        notification_email_out: "",
        remote_connection_tool: "",
        remote_connection_id: "",
        notes: [],
      });
    }
  }, [initialData, show]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSelectChange = (selectedOption) => {
    setFormData({
      ...formData,
      store_ceco: selectedOption.value,
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.store_ceco) {
      newErrors.store_ceco = "Store (ceco) is required";
    }

    if (!formData.dvr_name) {
      newErrors.dvr_name = "DVR name is required";
    }

    if (!formData.notification_email_in) {
      newErrors.notification_email_in = "Notification email (in) is required";
    }

    if (!formData.notification_email_out) {
      newErrors.notification_email_out = "Notification email (out) is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validateForm()) {
      const flattenedFormData = {
        ...formData,
        notes: JSON.stringify(formData.notes),
      };

      console.log(flattenedFormData);

      onSubmit(flattenedFormData);
    }
  };

  const handleAddNote = () => {
    setFormData({
      ...formData,
      notes: [...formData.notes, ""],
    });
  };

  const handleUpdateNote = (index, value) => {
    const updatedNotes = [...formData.notes];
    updatedNotes[index] = value;
    setFormData({
      ...formData,
      notes: updatedNotes,
    });
  };

  const handleDeleteNote = (index) => {
    const updatedNotes = formData.notes.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      notes: updatedNotes,
    });
  };

  const storeOptions = stores.map((store) => ({
    value: store.ceco,
    label: `${store.name} (${store.ceco})`,
  }));

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {initialData ? "Editar Registro" : "Crear Registro"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            {/* First column */}
            <Col md={6}>
              <Form.Group controlId="formStoreCeco" className="mb-3">
                <Form.Label>Tienda (CECO)</Form.Label>
                {initialData ? (
                  <Form.Control
                    type="text"
                    value={
                      storeOptions.find(
                        (option) => option.value === formData.store_ceco
                      )?.label || ""
                    }
                    readOnly
                  />
                ) : (
                  <CustomSelect
                    options={storeOptions}
                    value={storeOptions.find(
                      (option) => option.value === formData.store_ceco
                    )}
                    onChange={handleSelectChange}
                    isInvalid={!!errors.store_ceco}
                    isSearchable
                  />
                )}
                {errors.store_ceco && (
                  <div className="invalid-feedback d-block">
                    {errors.store_ceco}
                  </div>
                )}
              </Form.Group>

              <Form.Group controlId="formDvrName" className="mb-3">
                <Form.Label>DVR (Marca)</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <FaCogs />
                  </InputGroup.Text>
                  <Form.Control
                    as="select"
                    name="dvr_name"
                    value={formData.dvr_name}
                    onChange={handleInputChange}
                    isInvalid={!!errors.dvr_name}
                    required
                  >
                    <option value="">DVR (Marca)</option>
                    <option value="HIKVISION">Hikvision</option>
                    <option value="SAMSUNG">Samsung</option>
                    <option value="DAHUA">Dahua</option>
                  </Form.Control>
                </InputGroup>
                <Form.Control.Feedback type="invalid">
                  {errors.dvr_name}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group controlId="formNotes" className="mb-3">
                <Form.Label>Notas</Form.Label>
                {formData.notes.map((note, index) => (
                  <InputGroup className="mb-2" key={index}>
                    <Form.Control
                      type="text"
                      value={note}
                      onChange={(e) => handleUpdateNote(index, e.target.value)}
                    />
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDeleteNote(index)}
                    >
                      <FaTimes />
                    </Button>
                  </InputGroup>
                ))}
                <Button
                  className="w-100"
                  variant="success"
                  size="sm"
                  onClick={handleAddNote}
                >
                  <FaStickyNote className="me-2" />
                  Agregar
                </Button>
              </Form.Group>
            </Col>

            {/* Second column */}
            <Col md={6}>
              <Form.Group controlId="formNotificationEmailIn" className="mb-3">
                <Form.Label>Correo de notificación (entrada)</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <FaEnvelope />
                  </InputGroup.Text>
                  <Form.Control
                    as="select"
                    name="notification_email_in"
                    value={formData.notification_email_in}
                    onChange={handleInputChange}
                    isInvalid={!!errors.notification_email_in}
                    required
                  >
                    <option value="">Correo de entrada</option>
                    <option value="at.alertas@gmail.com">
                      at.alertas@gmail.com
                    </option>
                    <option value="notificaciones.cctv@apuestatotal.net">
                      notificaciones.cctv@apuestatotal.net
                    </option>
                  </Form.Control>
                </InputGroup>
                <Form.Control.Feedback type="invalid">
                  {errors.notification_email_in}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group controlId="formNotificationEmailOut" className="mb-3">
                <Form.Label>Correo de notificación (salida)</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <FaEnvelope />
                  </InputGroup.Text>
                  <Form.Control
                    as="select"
                    name="notification_email_out"
                    value={formData.notification_email_out}
                    onChange={handleInputChange}
                    isInvalid={!!errors.notification_email_out}
                    required
                  >
                    <option value="">Correo de salida</option>
                    <optgroup label="Correos Free Games">
                      <option value="alertscctv.fg1@gmail.com">
                        alertscctv.fg1@gmail.com
                      </option>
                      <option value="alertscctv.fg2@gmail.com">
                        alertscctv.fg2@gmail.com
                      </option>
                      <option value="alertscctv.fg3@gmail.com">
                        alertscctv.fg3@gmail.com
                      </option>
                      <option value="alertscctv.fg4@gmail.com">
                        alertscctv.fg4@gmail.com
                      </option>
                      <option value="alertscctv.fg5@gmail.com">
                        alertscctv.fg5@gmail.com
                      </option>
                      <option value="alertscctv.fg6@gmail.com">
                        alertscctv.fg6@gmail.com
                      </option>
                    </optgroup>
                    <optgroup label="Correos IGH">
                      <option value="alertscctv.igh1@gmail.com">
                        alertscctv.igh1@gmail.com
                      </option>
                      <option value="alertscctv.igh2@gmail.com">
                        alertscctv.igh2@gmail.com
                      </option>
                      <option value="alertscctv.igh3@gmail.com">
                        alertscctv.igh3@gmail.com
                      </option>
                      <option value="alertscctv.igh4@gmail.com">
                        alertscctv.igh4@gmail.com
                      </option>
                    </optgroup>
                  </Form.Control>
                </InputGroup>
                <Form.Control.Feedback type="invalid">
                  {errors.notification_email_out}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group controlId="formRemoteConnectionTool" className="mb-3">
                <Form.Label>Conexión Remota</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <FaCogs />
                  </InputGroup.Text>
                  <Form.Control
                    as="select"
                    name="remote_connection_tool"
                    value={formData.remote_connection_tool}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="TeamViewer">TeamViewer</option>
                    <option value="AnyDesk">AnyDesk</option>
                    <option value="Other">Other</option>
                  </Form.Control>
                </InputGroup>
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button
            size="sm"
            variant={initialData ? "warning" : "primary"}
            type="submit"
          >
            <FaCheck className="me-2" />
            {initialData ? "Actualizar Registro" : "Crear Registro"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

DvrFormModal.propTypes = {
  show: PropTypes.bool.isRequired,
  onHide: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  initialData: PropTypes.object,
};

export default DvrFormModal;
