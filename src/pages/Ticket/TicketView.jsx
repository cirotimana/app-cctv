import {
  FaClipboardCheck,
  FaStickyNote,
  FaBuilding,
  FaCalendar,
  FaCheck,
  FaTimes,
  FaPlus,
  FaSave,
  FaFile,
  FaEdit,
} from "react-icons/fa";
import {
  Row,
  Col,
  Card,
  Button,
  Form,
  InputGroup,
  Alert,
} from "react-bootstrap";
import TicketAttachmentsModal from "../../components/Ticket/TicketAttachmentsModal";
import TicketDocument from "../../components/Ticket/TicketDocument";
import { useState, useEffect, useCallback } from "react";
import { getAllConclusions } from "../../api/conclusion";
import CustomEditor from "../../shared/CustomEditor";
import "react-toastify/dist/ReactToastify.css";
import * as ticketApi from "../../api/ticket";
import { useAuth } from "../../hooks/useAuth";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import DOMPurify from "dompurify";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import "./ticket.css";
import { useNavigate } from "react-router-dom";
import he from "he";
import { format } from 'date-fns';



const TicketView = () => {
  const [showAttachmentsModal, setShowAttachmentsModal] = useState(false);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [selectConclusionId, setSelectConclusionId] = useState("");
  const [initialConclusionId, setInitialConclusionId] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState([]);
  const [newObservation, setNewObservation] = useState("");
  const [interactions, setInteractions] = useState([]);
  const [conclusions, setConclusions] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [ticket, setTicket] = useState(null);
  const { currentUser } = useAuth();
  const { ticketId } = useParams();

  const navigate = useNavigate();
  const MySwal = withReactContent(Swal);
  

  const fetchTickets = useCallback(async (id) => {
    const data = await ticketApi.getTicket(id);
    setTicket(data);

    setSelectConclusionId(data.conclusion ? data.conclusion.id : "");
    setInitialConclusionId(data.conclusion ? data.conclusion.id : "");
  }, []);

  const fetchInteractions = useCallback(async (id) => {
    const data = await ticketApi.getInteractions(id);
    setInteractions(data);
    const notes = data.filter(
      (interaction) => interaction.interaction_type === "additional_note"
    );
    setAdditionalNotes(
      notes.map((note) => ({ id: note.id, text: note.comment }))
    );
  }, []);

  const fetchConclusions = async () => {
    const data = await getAllConclusions();
    setConclusions(data);
  };

  useEffect(() => {
    fetchTickets(ticketId);
    fetchInteractions(ticketId);
    fetchConclusions();
  }, [ticketId, fetchInteractions, fetchTickets]);

  const handleObservationSubmit = async (e) => {
    e.preventDefault();
    if (!newObservation.trim()) return;

    const plainTextObservation = he.decode(newObservation);

    const observationPayload = {
      user_id: currentUser.id,
      text: plainTextObservation,
      type: "observations",
    };
    await ticketApi.addInteraction(ticketId, observationPayload);
    fetchInteractions(ticketId);
    setNewObservation("");
  };

  const handleAdditionalNoteSubmit = async (e) => {
    e.preventDefault();
    for (const note of additionalNotes) {
      if (!note.text.trim()) continue;
      const additionalNotePayload = {
        user_id: currentUser.id,
        text: note.text,
        type: "additional_note",
      };
      if (note.id) {
        await ticketApi.updateInteraction(note.id, additionalNotePayload);
      } else {
        await ticketApi.addInteraction(ticketId, additionalNotePayload);
      }
    }
    fetchInteractions(ticketId);
  };

  const handleConclusionChange = async (e) => {
    e.preventDefault();
  
    try {
      // Obtener los datos mas recientes directamente de la API
      const updatedInteractions = await ticketApi.getInteractions(ticketId);
      const updatedTicket = await ticketApi.getTicket(ticketId);
  
      // Validar si el ticket tiene un documento adjunto
      // if (updatedTicket.attachment.trim() === "") {
      //   Swal.fire(
      //     {
      //       title : "Falta ingresar el documento sustentatorio.",
      //       icon: "warning",
      //     }
      //   );
      //   return;
      // }
  
      // Validar si existen observaciones en las interacciones
      const hasObservations = updatedInteractions.some(
        (interaction) => interaction.interaction_type === "observations"
      );
  
      if (!hasObservations) {
        Swal.fire(
          {
            title : "Falta ingresar una observación.",
            icon: "warning",
          }
        );
        return;
      }
  
      // Actualizar la conclusión del ticket
      const conclucionTicket = async()  => await ticketApi.updateTicket(ticketId, {
        conclusion_id: selectConclusionId,
      });
      MySwal.fire({
        title: "Alerta",
        text: "¿Desea Actualizar la Conclusion?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Confirmar",
        cancelButtonText: "Cancelar",
      }).then((result) => {
        if (result.isConfirmed) {
          conclucionTicket()
          navigate(`/ticket`)
          MySwal.fire({
            icon: "success",
            title: "Tus cambios fueron guardados",
            showConfirmButton: false,
            timer: 1500
          });
        } else if (
          /* Read more about handling dismissals below */
          result.dismiss === Swal.DismissReason.cancel
        ) {
          setSelectConclusionId(initialConclusionId);
          MySwal.fire({
            title: "Cancelado",
            text: "No se realizaron cambios",
            icon: "error",
            showConfirmButton: false,
            timer: 1500
          });
        
        }
      });

  
      // Actualizar los estados para reflejar los cambios en la UI
      setInteractions(updatedInteractions);
      setTicket(updatedTicket);
    } catch (error) {
      console.error("Error al actualizar la conclusión:", error);
      toast.error("No se pudo actualizar la conclusión.");
    }
  };



  const handleUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      // Depuración: Verificar el contenido de FormData
      for (let [key, value] of formData.entries()) {
        console.log("FormData Key:", key, "Value:", value);
      }

      await ticketApi.uploadDocument(ticketId, file);
      // toast.success("Archivo subido correctamente.");
      MySwal.fire({
        icon: "success",
        title: "Archivo subido correctamente",
        showConfirmButton: false,
        timer: 1500
      });
      fetchTickets(ticketId);
    } catch (error) {
      console.error("Error subiendo archivo:", error);
    }
  };

  const handleListDocuments = async () => {
    try {
      const response = await ticketApi.listAttachments(ticketId);
      setAttachments(response.attachments || []);
      setShowAttachmentsModal(true);
    } catch (error) {
      console.error("Error al listar documentos:", error);
    }
  };

  const handleDownloadDocument = async (filename) => {
    try {
      console.log(`Intentando descargar: ${filename}`);

      const response = await ticketApi.downloadAttachment(ticketId, filename);

      if (!response || !response.data) {
        throw new Error("Respuesta vacía del servidor");
      }

      const mimeType =
        response.headers["content-type"] || "application/octet-stream";
      const blob = new Blob([response.data], { type: mimeType });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);

      const handleFocus = () => {
        toast.success(`Archivo "${filename}" descargado correctamente.`);
        window.removeEventListener("focus", handleFocus);
      };
      window.addEventListener("focus", handleFocus);

      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      if (response.status === 404) {
        toast.error("El archivo solicitado no existe.");
        return;
      }

      if (response.status === 500) {
        toast.error("Error al descargar el archivo.");
        return;
      }
    } catch (error) {
      console.error("Error al descargar el archivo:", error);
      toast.error("No se pudo descargar el archivo.");
    }
  };

  const translateStatus = (status) => {
    switch (status) {
      case "new":
        return "Nuevo";
      case "in_progress":
        return "En progreso";
      case "resolved":
        return "Resuelto";
      case "closed":
        return "Cerrado";
      default:
        return status;
    }
  };

  const translatePriority = (priority) => {
    switch (priority) {
      case "high":
        return "P0";
      case "medium":
        return "P1";
      case "low":
        return "P2";
      default:
        return priority;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "new":
        return "bg-primary-subtle text-primary";
      case "in_progress":
        return "bg-warning-subtle text-warning";
      case "resolved":
        return "bg-success-subtle text-success";
      case "closed":
        return "bg-secondary-subtle text-secondary";
      default:
        return "";
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case "high":
        return "bg-danger-subtle text-danger";
      case "medium":
        return "bg-warning-subtle text-warning";
      case "low":
        return "bg-success-subtle text-success";
      default:
        return "";
    }
  };

  const translateInteractionType = (type) => {
    switch (type) {
      case "additional_note":
        return "Notas Adicionales";
      case "observations":
        return "Observaciones";
      default:
        return type;
    }
  };

  const handleAddNote = () => {
    setAdditionalNotes([...additionalNotes, { id: null, text: "" }]);
  };

  const handleUpdateNote = (index, value) => {
    const updatedNotes = [...additionalNotes];

    updatedNotes[index].text = value;
    setAdditionalNotes(updatedNotes);
  };

  const handleDeleteNote = async (index) => {
    const note = additionalNotes[index];

    // Mostrar SweetAlert2 para confirmar la eliminación
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "No podrás revertir esto",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      if (note.id) {
        await ticketApi.deleteInteraction(note.id);
      }
      const updatedNotes = additionalNotes.filter((_, i) => i !== index);
      setAdditionalNotes(updatedNotes);

      // Mostrar mensaje de éxito
      Swal.fire("Eliminado", "La nota ha sido eliminada.", "success");
    }
  };

  const handleEditNote = (index) => {
    const updatedNotes = [...additionalNotes];
    updatedNotes[index].isEditing = true;
    setAdditionalNotes(updatedNotes);
  };

  const handleSaveNote = (index) => {
    const updatedNotes = [...additionalNotes];
    updatedNotes[index].isEditing = false;
    setAdditionalNotes(updatedNotes);
  };

  if (!ticket)
    return (
      <div className="d-flex justify-content-center mt-5">
        <Alert variant="danger" className="text-center p-4">
          <h4 className="text-muted">Página no encontrada</h4>
          <p>El ticket solicitado no existe.</p>
        </Alert>
      </div>
    );

  return (
    <Row className="mt-3">
      <Col md={4} style={{ overflowY: "auto", maxHeight: "90vh" }}>
        <Card className="p-4 shadow">
          <Card.Body>
            <div className="fs-6 mb-2 text-primary-emphasis">
              <FaBuilding /> <strong>Tienda:</strong> {ticket.store.name}
            </div>
            <div>
              <strong>Supervisor:</strong>{" "}
              {JSON.parse(ticket.store.supervisor).name}
            </div>
            <div className="my-3">
              <span
                className={`px-2 py-1 rounded-pill ${getStatusClass(
                  ticket.status.description
                )}`}
              >
                <strong>Estado:</strong>{" "}
                {translateStatus(ticket.status.description)}
              </span>
            </div>
            <div className="my-3">
              <span
                className={`px-2 py-1 rounded-pill ${getPriorityClass(
                  ticket.priority.description
                )}`}
              >
                <strong>Prioridad:</strong>{" "}
                {translatePriority(ticket.priority.description)}
              </span>
            </div>
            <hr />
            <div className="my-1 d-flex align-items-center gap-3">
              <img
                src={`https://ui-avatars.com/api/?name=${ticket.owner.username}&background=random`}
                alt="profile"
                className="rounded-circle"
                width="30"
              />
              <div>
                <span className="d-block small text-muted">Creado por:</span>
                {ticket.owner.username}
              </div>
            </div>
            <div className="my-1 d-flex align-items-center gap-3">
              <img
                src={`https://ui-avatars.com/api/?name=${ticket.responsible.username}&background=random`}
                alt="profile"
                className="rounded-circle"
                width="30"
              />
              <div>
                <span className="d-block small text-muted">Asistente a Cargo:</span>
                {ticket.responsible.username}
              </div>
            </div>
            <hr />
            <Form onSubmit={handleAdditionalNoteSubmit}>
              <Form.Group controlId="formNotes" className="mb-3">
                <div className="fs-6 mb-2 text-primary-emphasis">
                  <FaStickyNote className="me-2"/> <strong>Notas Adicionales:</strong>
                </div>
                {additionalNotes.map((note, index) => (
                  <InputGroup className="mb-2" key={index}>
                    <Form.Control
                      type="text"
                      value={note.text}
                      onChange={(e) => handleUpdateNote(index, e.target.value)}
                      disabled={!note.isEditing}
                    />
                    {note.isEditing ? (
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleSaveNote(index)}
                      >
                        <FaCheck />
                      </Button>
                    ) : (
                      <Button
                        variant="warning"
                        size="sm"
                        onClick={() => handleEditNote(index)}
                      >
                        <FaEdit />
                      </Button>
                    )}
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDeleteNote(index)}
                    >
                      <FaTimes />
                    </Button>
                  </InputGroup>
                ))}
                <div className="d-flex justify-content-between align-items-center gap-4">
                  <Button
                    className="w-50"
                    variant="success"
                    size="sm"
                    onClick={handleAddNote}
                  >
                    <FaStickyNote className="me-2" />
                    Agregar
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    className="w-50"
                    disabled={
                      !additionalNotes.some(
                        (note) => !note.id || note.isEditing
                      )
                    }
                  >
                    <FaCheck /> Guardar
                  </Button>
                </div>
              </Form.Group>
            </Form>
            <hr />
            <div className="fs-6 mb-2 text-primary-emphasis">
              <FaClipboardCheck className="me-2"/>
              <strong>Conclusión:</strong>
            </div>
            <Form onSubmit={handleConclusionChange}>
              <Form.Group controlId="conclusion">
                {selectConclusionId === 1 && (
                  <Form.Label>Seleccionar Conclusión</Form.Label>
                )}
                <InputGroup>
                  <Form.Control
                    as="select"
                    value={selectConclusionId}
                    onChange={(e) => setSelectConclusionId(e.target.value)}
                    disabled={
                      // !ticket.attachment ||
                      !interactions.some(
                        (interaction) =>
                          interaction.interaction_type === "observations"
                      )
                    }
                  >
                    <option value="">Seleccionar...</option>
                    {conclusions.map((conclusion) => (
                      <option key={conclusion.id} value={conclusion.id}>
                        {conclusion.description}
                      </option>
                    ))}
                  </Form.Control>
                  <Button type="submit">
                    <FaSave />
                  </Button>
                </InputGroup>
              </Form.Group>
              <div className="d-flex justify-content-between gap-2">
              <Button
                type="button"
                variant="success"
                size="sm"
                className="mt-4"
                onClick={() => setShowDocumentModal(true)}
              >
                <FaPlus /> Agregar Documento
              </Button>
              <Button
                type="button"
                size="sm"
                variant="warning"
                className="mt-4"
                onClick={handleListDocuments}
              >
                <FaFile /> Ver Documentos Adjuntos
              </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Col>

      <Col md={8}>
        <Card className="p-4 shadow">
          <Card.Body>
            <div className="d-flex justify-content-between">
              <p className="text-muted">
                <strong>Código:</strong> {ticket.code}
              </p>

              <p>
                <FaCalendar /> <strong>Fecha de Incidencia:</strong>{" "}
                {format(new Date(ticket.incident_date), 'dd/MM/yyyy')}
              </p>
            </div>
            <p className="text-muted fs-6 mb-2">{ticket.incidentType.name}</p>

            <div className="comments-container border-bottom border-secondary-subtle p-2">
              {interactions.length > 0 ? (
                interactions
                  .filter(
                    (interaction) =>
                      interaction.interaction_type === "observations"
                  )
                  .map((interaction) => (
                    <div
                      key={interaction.id}
                      className="border p-2 mb-2 rounded-4 p-3 shadow-sm"
                    >
                      <p
                        dangerouslySetInnerHTML={{
                          __html: DOMPurify.sanitize(interaction.comment),
                        }}
                      ></p>
                      <div className="d-flex justify-content-between small text-info-emphasis opacity-75">
                        <p className="mt-3">
                          <em>
                            {interaction.user.username}{" "}
                            {String(interaction.user.id) === String(currentUser.id) && "(Tú)"}
                          </em>
                        </p>
                        <p className="mt-3">
                          <em>
                            <strong>
                              {translateInteractionType(
                                interaction.interaction_type
                              )}
                            </strong>
                          </em>
                        </p>
                        <p>
                          <em>
                            {new Date(interaction.created_at).toLocaleString()}
                          </em>
                        </p>
                      </div>
                    </div>
                  ))
              ) : (
                <p className="text-muted fst-italic text-danger-emphasis">
                  Sin Observaciones
                </p>
              )}
            </div>

            <Card.Title className="text-primary-emphasis mt-4">
              <FaClipboardCheck /> Observaciones
            </Card.Title>

            <Form onSubmit={handleObservationSubmit} className="mt-4">
              <Form.Group controlId="newObservation">
                <CustomEditor
                  value={newObservation}
                  onChange={(e) => setNewObservation(e.target.value)}
                  containerProps={{ style: { resize: "vertical" } }}
                />
              </Form.Group>
              <Button type="submit" size="sm" className="mt-2 float-end">
                <FaPlus /> Agregar Observaciones
              </Button>
            </Form>
          </Card.Body>
        </Card>
      </Col>

      {/* Modal para agregar documentos */}
      <TicketDocument
        show={showDocumentModal}
        handleClose={() => setShowDocumentModal(false)}
        handleUpload={handleUpload}
      />

      {/* Modal para ver documentos adjuntos */}
      <TicketAttachmentsModal
        show={showAttachmentsModal}
        handleClose={() => setShowAttachmentsModal(false)}
        attachments={attachments}
        handleDownloadDocument={handleDownloadDocument}
      />
    </Row>
  );
};

export default TicketView;
