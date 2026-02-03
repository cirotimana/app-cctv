import {
  OverlayTrigger,
  Spinner,
  Popover,
  Button,
  Modal,
  Alert,
  Form,
  Row,
  Col,
} from "react-bootstrap";
import { FaFileExcel, FaUpload } from "react-icons/fa";
import { useAuth } from "../../hooks/useAuth";
import { uploadFile } from "../../api/store";
import { toast } from "react-toastify";
import PropTypes from "prop-types";
import { useState } from "react";


const UploadStore = ({ onUploadSuccess }) => {

  const { hasPermission } = useAuth();

  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const url = import.meta.env.VITE_API_BASE_URL;

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Por favor, selecciona un archivo.");
      return;
    }
    setIsUploading(true);
    try {
      const response = await uploadFile(file);
      setError("");
      setFile(null);
      toast.success("¡Archivo subido y datos actualizados correctamente!");
      console.log(response);

      if (onUploadSuccess) {
        onUploadSuccess();
      }

      setShowModal(false);
    } catch (err) {
      setError("Error al subir el archivo.");
      toast.error("¡Hubo un error al subir el archivo!");
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const popover = (
    <Popover id="popover-basic">
      <Popover.Body>
        Sube un archivo en el formato requerido para actualizar el DVR.
      </Popover.Body>
    </Popover>
  );

  return (
    <>
      <div className="d-flex mb-4 align-items-center">
        <Button
          className="w-100"
          variant="outline-success"
          size="sm"
          onClick={() => setShowModal(true)}
          disabled={!hasPermission('create.store')}

        >
          <FaUpload className="me-2" />
          Subir y Actualizar Tienda
        </Button>

      </div>
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Importar archivo DVR</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <OverlayTrigger placement="right" overlay={popover}>
            <div className="bg-body-secondary p-3 rounded-3 me-2 mt-1 mb-3">
              <a
                href={`${url}/public/store-template.xlsx`}
                className="link-offset-2 link-underline-warning"
              >
                <FaUpload className="me-2" />
                Descargar plantilla DVR
              </a>
            </div>
          </OverlayTrigger>
          <form onSubmit={handleSubmit}>
            <input
              type="file"
              id="fileInput"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <Row>
              <Col md={6}>
                <Form.Group>
                  <Button
                    className="w-100 mb-3"
                    variant="outline-primary"
                    size="sm"
                    title="Selecciona un archivo compatible con el formato especificado."
                    onClick={() => document.getElementById("fileInput").click()}
                  >
                    {file ? file.name : "Seleccionar archivo"}
                  </Button>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Button
                    className="w-100"
                    variant="warning"
                    type="submit"
                    size="sm"
                    disabled={!file || isUploading}
                  >
                    {isUploading ? (
                      <>
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                          className="me-2"
                        />
                        Subiendo...
                      </>
                    ) : (
                      <>
                        <FaFileExcel className="me-2" />
                        Subir y Actualizar
                      </>
                    )}
                  </Button>
                </Form.Group>
              </Col>
            </Row>
          </form>
          {error && (
            <Alert variant="danger" className="mt-3">
              {error}
            </Alert>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
};

UploadStore.propTypes = {
  onUploadSuccess: PropTypes.func.isRequired,
};

export default UploadStore;
