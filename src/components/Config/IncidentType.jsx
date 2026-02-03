import * as incidentTypeApi from "../../api/incidentType";
import { FaEdit, FaTrash, FaCheck } from "react-icons/fa";
import withReactContent from "sweetalert2-react-content";
import { Button, Form, Modal } from "react-bootstrap";
import DataTableBase from "../../utils/DataTable";
import { useAuth } from "../../hooks/useAuth";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const IncidentType = () => {
  const { hasPermission } = useAuth();
  const MySwal = withReactContent(Swal);
  const { currentUser } = useAuth();
  const [incidentTypes, setIncidentTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentIncidentType, setCurrentIncidentType] = useState({
    id: null,
    name: "",
  });

  // Cargar tipos de incidente
  useEffect(() => {
    fetchIncidentTypes();
  }, []);

  const fetchIncidentTypes = async () => {
    try {
      const data = await incidentTypeApi.getAllIncidentTypes();
      setIncidentTypes(data);
    } catch (error) {
      console.error("Error cargando tipos de incidente:", error);
    }
  };

  // Manejar formulario
  const handleChange = (e) => {
    setCurrentIncidentType({
      ...currentIncidentType,
      name: e.target.value,
    });
  };

  // Crear o actualizar tipo de incidente
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentIncidentType.id) {
        await incidentTypeApi.updateIncidentType(currentIncidentType.id, {
          name: currentIncidentType.name,
        });
        toast.success("Tipo de Incidente actualizado correctamente!");
      } else {
        await incidentTypeApi.createIncidentType({
          name: currentIncidentType.name,
        });
        toast.success("Tipo de Incidente creado correctamente!");
      }
      setShowModal(false);
      setCurrentIncidentType({ id: null, name: "" });
      fetchIncidentTypes();
    } catch (error) {
      console.error("Error guardando tipo de incidente:", error);
    }
  };

  // Editar tipo de incidente
  const handleEdit = (incidentType) => {
    setCurrentIncidentType(incidentType);
    setShowModal(true);
  };

  // Eliminar tipo de incidente
  const handleDelete = async (id) => {
    try {
      await incidentTypeApi.deleteIncidentType(id);
      setIncidentTypes(
        incidentTypes.filter((incidentType) => incidentType.id !== id)
      );
      fetchIncidentTypes();
    } catch (error) {
      console.error("Error eliminando tipo de incidente:", error);
    }
  };

  const confirmDeleteIncidentType = (id) => {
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

  const handleClose = () => {
    setShowModal(false);
    setCurrentIncidentType({ id: null, name: "" });
  };

  const columns = [
    {
      name: "Descripción",
      selector: (row) => row.name,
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
            // onClick={() => confirmDeleteIncidentType(row.id)}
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
                return;
              } else {
                confirmDeleteIncidentType(row.id);
              }}}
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
        Agregar tipo de Incidente
      </Button>
      <DataTableBase
        columns={columns}
        data={incidentTypes}
        paginationPerPage={5}
      />
      <Modal show={showModal} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>
            {currentIncidentType.id ? "Editar Incidente" : "Nuevo Incidente"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group>
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                type="text"
                value={currentIncidentType.name}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Button
              variant={currentIncidentType.id ? "warning" : "primary"}
              type="submit"
              className="rounded-pill mt-3"
            >
              <FaCheck className="me-1" />
              {currentIncidentType.id
                ? "Actualizar Registro"
                : "Crear Registro"}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default IncidentType;
