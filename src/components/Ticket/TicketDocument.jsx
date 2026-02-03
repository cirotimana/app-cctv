import { Modal, Button, Form } from "react-bootstrap";
import PropTypes from "prop-types";
import { useState } from "react";
import { FaUpload, FaTimes } from "react-icons/fa";

const TicketDocument = ({ show, handleClose, handleUpload }) => {
  const [file, setFile] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  

  const handleSubmit = (e) => {
    e.preventDefault();
    if (file) {
      handleUpload(file);
      setFile(null);
      handleClose();
    }
  };




  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Subir Documento</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group controlId="formFile" className="mb-3">
            <Form.Label>Seleccionar archivo</Form.Label>
            <Form.Control type="file" onChange={handleFileChange} />
          </Form.Group>
          <div className="d-flex justify-content-end">
            <Button variant="outline-secondary" onClick={handleClose} className="me-2">
              <FaTimes /> Cancelar
            </Button>
            <Button variant="primary" type="submit">
              <FaUpload /> Subir
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

TicketDocument.propTypes = {
  show: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  handleUpload: PropTypes.func.isRequired,
};

export default TicketDocument;
