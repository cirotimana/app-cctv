import { Modal, Button, ListGroup, Spinner } from "react-bootstrap";
import PropTypes from "prop-types";
import {
  FaFileImage,
  FaFileExcel,
  FaDownload,
  FaFileWord,
  FaFilePdf,
  FaFileAlt,
  FaDotCircle,
} from "react-icons/fa";

const getFileIcon = (filename) => {
  const extension = filename.split(".").pop().toLowerCase();
  switch (extension) {
    case "pdf":
      return <FaFilePdf className="text-danger" size={30} />;
    case "doc":
    case "docx":
      return <FaFileWord className="text-primary" size={30} />;
    case "xls":
    case "xlsx":
      return <FaFileExcel className="text-success" size={30} />;
    case "jpg":
    case "jpeg":
    case "png":
    case "gif":
      return <FaFileImage className="text-light" size={30} />;
    default:
      return <FaFileAlt />;
  }
};

const TicketAttachmentsModal = ({
  show,
  handleClose,
  attachments,
  handleDownloadDocument,
  isLoading,
}) => {
  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Documentos Adjuntos</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {isLoading ? (
          <div className="text-center">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Cargando...</span>
            </Spinner>
          </div>
        ) : attachments.length > 0 ? (
          <ListGroup>
            {attachments.map((file, index) => (
              <ListGroup.Item
                key={index}
                className="d-flex justify-content-between align-items-center"
              >
                <span>
                  <FaDotCircle className="text-info me-2" />
                  {file.filename}
                  </span>
                <div className="d-flex align-items-center gap-2">
                {getFileIcon(file.filename)}
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={() => handleDownloadDocument(file.filename)}
                >
                  <FaDownload />
                </Button>
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        ) : (
          <p>No hay documentos adjuntos.</p>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Cerrar
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

TicketAttachmentsModal.propTypes = {
  show: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  attachments: PropTypes.arrayOf(
    PropTypes.shape({
      filename: PropTypes.string.isRequired,
    })
  ).isRequired,
  handleDownloadDocument: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
};

TicketAttachmentsModal.defaultProps = {
  isLoading: false,
};

export default TicketAttachmentsModal;
