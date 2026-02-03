import { FaEdit, FaTrash, FaCheck } from "react-icons/fa";
import withReactContent from "sweetalert2-react-content";
import { Button, Form, Modal } from "react-bootstrap";
import DataTableBase from "../../utils/DataTable";
import * as priorityApi from "../../api/priority";
import { useAuth } from "../../hooks/useAuth";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const Priority = () => {
  const { hasPermission } = useAuth();
  const MySwal = withReactContent(Swal);
  const { currentUser } = useAuth();
  const [priorities, setPriorities] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentPriority, setCurrentPriority] = useState({
    id: null,
    description: "",
  });

  // Cargar prioridades
  useEffect(() => {
    fetchPriorities();
  }, []);

  const fetchPriorities = async () => {
    try {
      const data = await priorityApi.getAllPriorities();
      setPriorities(data);
    } catch (error) {
      console.error("Error cargando prioridades:", error);
    }
  };

  // Manejar formulario
  const handleChange = (e) => {
    setCurrentPriority({ ...currentPriority, description: e.target.value });
  };

  // Crear o actualizar prioridad
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentPriority.id) {
        await priorityApi.updatePriority(currentPriority.id, {
          description: currentPriority.description,
        });
        toast.success("Prioridad actualizada correctamente!");
      } else {
        await priorityApi.createPriority({ description: currentPriority.description });
        toast.success("Prioridad creada correctamente!");
      }
      setShowModal(false);
      setCurrentPriority({ id: null, description: "" });
      fetchPriorities();
    } catch (error) {
      console.error("Error guardando prioridad:", error);
    }
  };

  // Editar prioridad
  const handleEdit = (priority) => {
    setCurrentPriority(priority);
    setShowModal(true);
  };

  // Eliminar prioridad
  const handleDelete = async (id) => {
    try {
      await priorityApi.deletePriority(id);
      setPriorities(priorities.filter((priority) => priority.id !== id));
      fetchPriorities();
    } catch (error) {
      console.error("Error eliminando prioridad:", error);
    }
  };

  //  Cerrar modal y limpiar datos
  const handleClose = () => {
    setCurrentPriority({ id: null, description: "" });
    setShowModal(false);
  };

  const confirmDeletePriority = (id) => {
    MySwal.fire({
      title: "¿Estás seguro de eliminar este registro?",
      text: "No podrás revertir esto",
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
            disabled={!hasPermission('update.config')}
          >
            <FaEdit />
          </Button>
          <Button
            href="#"
            variant="danger"
            size="sm"
            // onClick={() => confirmDeletePriority(row.id)}
            className="me-2 my-1 py-1 px-2 rounded-circle"
            // disabled={!hasPermission('delete.config')}
            onClick={() => {if (Number(currentUser.id) !== 1) {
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
                confirmDeletePriority(row.id);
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
        Agregar Prioridad
      </Button>
      <DataTableBase
        columns={columns}
        data={priorities}
        paginationPerPage={5}
      />
      <Modal show={showModal} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>
            {currentPriority.id ? "Editar Prioridad" : "Nueva Prioridad"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group>
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                type="text"
                value={currentPriority.description}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Button
              variant={currentPriority.id ? "warning" : "primary"}
              type="submit"
              className="rounded-pill mt-3"
            >
              <FaCheck className="me-1" />
              {currentPriority.id ? "Actualizar Registro" : "Crear Registro"}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Priority;
