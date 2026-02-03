import { FaEdit, FaTrash, FaCheck } from "react-icons/fa";
import withReactContent from "sweetalert2-react-content";
import { Button, Modal, Form } from "react-bootstrap";
import DataTableBase from "../../utils/DataTable";
import { useAuth } from "../../hooks/useAuth";
import * as statusApi from "../../api/status";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const Status = () => {
  const { hasPermission } = useAuth();

  const MySwal = withReactContent(Swal);
  const [statuses, setStatuses] = useState([]);
  const { currentUser } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [currentStatus, setCurrentStatus] = useState({
    id: null,
    description: "",
  });

  // Cargar status
  useEffect(() => {
    fetchStatuses();
  }, []);

  const fetchStatuses = async () => {
    try {
      const data = await statusApi.getAllStatuses();
      setStatuses(data);
    } catch (error) {
      console.error("Error cargando status:", error);
    }
  };

  // Manejar formulario
  const handleChange = (e) => {
    setCurrentStatus({ ...currentStatus, description: e.target.value });
  };

  // Crear o actualizar status
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentStatus.id) {
        await statusApi.updateStatus(currentStatus.id, {
          description: currentStatus.description,
        });
        toast.success("Estado actualizado correctamente!");
      } else {
        await statusApi.createStatus({ description: currentStatus.description });
        toast.success("Estado creado correctamente!");
      }
      setShowModal(false);
      setCurrentStatus({ id: null, description: "" });
      fetchStatuses();
    } catch (error) {
      console.error("Error guardando status:", error);
    }
  };

  // Editar status
  const handleEdit = (status) => {
    setCurrentStatus(status);
    setShowModal(true);
  };

  // Eliminar status
  const handleDelete = async (id) => {
    try {
      await statusApi.deleteStatus(id);
      setStatuses(statuses.filter((status) => status.id !== id));
      fetchStatuses();
    } catch (error) {
      console.error("Error eliminando status:", error);
    }
  };

  const confirmDeleteStatus = (id) => {
    MySwal.fire({
      title: "¿Estás seguro de eliminar este registro?",
      text: "No podrás revertir esto",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Si, Eliminarlo!",
      cancelButtonText: "Cancelar",
    }).then(async (result) => {
      if (result.isConfirmed) {
        handleDelete(id);
        MySwal.fire("Eliminado!", "Se elimino el registro.", "success");
      }
    });
  };

  const handleClose = () => {
    setShowModal(false);
    setCurrentStatus({ id: null, description: "" });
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
            // onClick={() => confirmDeleteStatus(row.id)}
            className="me-2 my-1 py-1 px-2 rounded-circle"
            // disabled={!hasPermission("delete.config")}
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
              } else {
                confirmDeleteStatus(row.id);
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
        Agregar Estado
      </Button>
      <DataTableBase columns={columns} data={statuses} paginationPerPage={5} />
      <Modal show={showModal} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>
            {currentStatus.id ? "Editar Estado" : "Nuevo Estado"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group>
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                type="text"
                value={currentStatus.description}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Button
              variant={currentStatus.id ? "warning" : "primary"}
              type="submit"
              className="rounded-pill mt-3"
            >
              <FaCheck className="me-1" />
              {currentStatus.id ? "Actualizar Estado" : "Crear Estado"}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Status;
