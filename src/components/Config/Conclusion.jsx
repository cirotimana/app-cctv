
import { FaEdit, FaTrash, FaCheck } from "react-icons/fa";
import withReactContent from "sweetalert2-react-content";
import { Button, Form, Modal } from "react-bootstrap";
import * as conclusionApi from "../../api/conclusion";
import DataTableBase from "../../utils/DataTable";
import { useAuth } from "../../hooks/useAuth";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";


const Conclusion = () => {
  const { hasPermission } = useAuth();
  const MySwal = withReactContent(Swal);
  const { currentUser } = useAuth();
  const [conclusions, setConclusions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentConclusion, setCurrentConclusion] = useState({
    id: null,
    description: "",
  });

  // Cargar conclusiones
  useEffect(() => {
    fetchConclusions();
  }, []);

  const fetchConclusions = async () => {
    try {
      const data = await conclusionApi.getAllConclusions();
      setConclusions(data);
    } catch (error) {
      console.error("Error cargando conclusiones:", error);
    }
  };

  // Manejar formulario
  const handleChange = (e) => {
    setCurrentConclusion({ ...currentConclusion, description: e.target.value });
  };

  // Crear o actualizar conclusion
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentConclusion.id) {
        await conclusionApi.updateConclusion(currentConclusion.id, {
          description: currentConclusion.description,
        });
        toast.success("Conclusion actualizada correctamente!");
      } else {
        await conclusionApi.createConclusion({ description: currentConclusion.description });
        toast.success("Conclusion creada correctamente!");
      }
      setShowModal(false);
      setCurrentConclusion({ id: null, description: "" });
      fetchConclusions();
    } catch (error) {
      console.error("Error guardando conclusion:", error);
    }
  };

  // Editar conclusion
  const handleEdit = (conclusion) => {
    setCurrentConclusion(conclusion);
    setShowModal(true);
  };

  // Eliminar conclusion
  const handleDelete = async (id) => {
    try {
      await conclusionApi.deleteConclusion(id);
      setConclusions(conclusions.filter((conclusion) => conclusion.id !== id));
      fetchConclusions();
    } catch (error) {
      console.error("Error eliminando conclusion:", error);
    }
  };

  const confirmDeleteconclusion = (id) => {
    MySwal.fire({
      title: "¿Estás seguro de eliminar este registro?",
      text: "No podrás revertir esto!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Si, Eliminarlo!",
      cancelButtonText: "Cancelar",
    }).then((result) => {
      if (result.isConfirmed) {
        handleDelete(id);
        MySwal.fire("Eliminado!", "Se elimino el registro.", "success");
      }
    });
  };

  const handleClose = () => {
    setShowModal(false);
    setCurrentConclusion({ id: null, description: "" });
  };

  const columns = [
    {
      name: "Descripción",
      selector: (row) => row.description,
      sortable: true,
    },
    {
      name: "Acciones",
      cell: (row) => (
        <>
          <Button
            href="#"
            variant="primary"
            size="sm"
            onClick={() => handleEdit(row)}
            className="me-2 my-1 py-1 px-2 rounded-circle"
            disabled={!hasPermission("update.config")}
          >
            <FaEdit />
          </Button>
          <Button
            href="#"
            variant="danger"
            size="sm"
            className="me-2 my-1 py-1 px-2 rounded-circle"
            // disabled={currentUser.id ==! 1}
            // onClick={() => confirmDeleteconclusion(row.id)}
            onClick={() => {
              if (Number(currentUser.id) !== 1) {
                MySwal.fire({
                  icon: "warning",
                  title: "Acción no permitida",
                  html: `
                    <div>
                      No está permitido eliminar registros.<br>
                      <small style="color: #888;">Comunícate con el área de Desarrollo - PF</small>
                    </div>
                  `,
                  confirmButtonText: "Aceptar",
                });
                return;
              } else {
                confirmDeleteconclusion(row.id);
              }
            }}
          >
            <FaTrash />
          </Button>
        </>
      ),
    },
  ];

  return (
    <div className="mt-4">
      <Button
        variant="primary"
        onClick={() => setShowModal(true)}
        disabled={!hasPermission("create.config")}
        size="sm"
        className="rounded-pill mb-4"
      >
        Agregar Conclusion
      </Button>
      <DataTableBase
        columns={columns}
        data={conclusions}
        paginationPerPage={5}
      />
      <Modal show={showModal} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>
            {currentConclusion.id ? "Editar Conclusion" : "Nueva Conclusion"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group>
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                type="text"
                value={currentConclusion.description}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Button
              variant={currentConclusion.id ? "warning" : "primary"}
              type="submit"
              className="rounded-pill mt-3"
            >
              <FaCheck className="me-1" />
              {currentConclusion.id ? "Actualizar Registro" : "Crear Registro"}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Conclusion;
