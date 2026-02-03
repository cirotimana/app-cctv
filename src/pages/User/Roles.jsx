import { Button, Card, Alert, Row, Col } from "react-bootstrap";
import { FaUserPlus, FaEdit, FaTrash } from "react-icons/fa";
import RoleModal from "../../components/User/RoleFormModal";
import { getAllPermissions } from "../../api/permissions";
import withReactContent from "sweetalert2-react-content";
import DataTableBase from "../../utils/DataTable";
import { formatDate } from "../../utils/DateUtils";
import { useAuth } from "../../hooks/useAuth";
import { useEffect, useState } from "react";
import * as roleApi from "../../api/roles";
import { MdApps } from "react-icons/md";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const Roles = () => {
  const { hasPermission } = useAuth();
  const MySwal = withReactContent(Swal);

  const [roles, setRoles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [permissionModules, setPermissionModules] = useState({});
  const [currentRole, setCurrentRole] = useState({
    id: null,
    name: "",
    description: "",
    created_at: "",
    permissions: [],
  });

  useEffect(() => {
    fetchRoles();
    fetchPermissionModules();
  }, []);

  const fetchPermissionModules = async () => {
    try {
      const data = await getAllPermissions();
      console.log("Módulos de permisos recibidos:", data);

      // Estructurar permisos por módulos
      const formattedPermissions = {};
      data.forEach(({ module, permissions }) => {
        formattedPermissions[module.description] = permissions;
      });

      setPermissionModules(formattedPermissions);
    } catch (error) {
      console.error("Error cargando permisos y módulos:", error);
    }
  };

  const fetchRoles = async () => {
    try {
      const data = await roleApi.getAllRoles();
      console.log("Roles recibidos:", data);
      setRoles(data);
    } catch (error) {
      console.error("Error cargando roles:", error);
    }
  };

  const handleChange = (e) => {
    setCurrentRole({ ...currentRole, [e.target.name]: e.target.value });
  };

  const handlePermissionChange = (e) => {
    const permissionId = parseInt(e.target.value);
    const isChecked = e.target.checked;
    setCurrentRole((prevRole) => ({
      ...prevRole,
      permissions: isChecked
        ? [...prevRole.permissions, permissionId]
        : prevRole.permissions.filter((id) => id !== permissionId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: currentRole.name,
        description: currentRole.description,
        permission_ids: currentRole.permissions || [],
      };

      if (currentRole.id) {
        await roleApi.updateRole(currentRole.id, payload);
        toast.success("Rol actualizado correctamente!");
      } else {
        await roleApi.createRole(payload);
        toast.success("Rol creado correctamente!");
      }

      setShowModal(false);
      setCurrentRole({ id: null, name: "", description: "", permissions: [] });
      fetchRoles();
    } catch (error) {
      console.error("Error creando/actualizando rol:", error);
      toast.error("Error creando/actualizando rol");
    }
  };

  const handleEdit = (role) => {
    setCurrentRole({
      id: role.id,
      name: role.name,
      description: role.description || "",
      permissions: Array.isArray(role.Permissions)
        ? role.Permissions.map((perm) => perm.id)
        : [],
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    MySwal.fire({
      title: "¿Estás seguro?",
      text: "No podrás revertir esto!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Sí, eliminar!",
      cancelButtonText: "Cancelar",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await roleApi.deleteRole(id);
          toast.success("Rol eliminado correctamente!");
          fetchRoles();
        } catch (error) {
          console.error("Error eliminando rol:", error);
          toast.error("Error eliminando rol");
        }
      }
    });
  };

  const handleClose = () => {
    setShowModal(false);
    setCurrentRole({ id: null, name: "", description: "", permissions: [] });
  };

  const handleSelectAll = () => {
    setSelectAll(!selectAll);
    setCurrentRole((prevRole) => ({
      ...prevRole,
      permissions: selectAll
        ? []
        : Object.values(permissionModules)
            .flat()
            .map((perm) => perm.id),
    }));
  };

  const columns = [
    {
      cell: () => <MdApps style={{ fill: "#43a047" }} />,
      width: "50px",
      style: { marginBottom: "-1px" },
    },
    {
      name: "#",
      cell: () => (
        <img
          src={"https://ui-avatars.com/api/?name=Role&background=random"}
          alt="role"
          className="rounded-circle"
          width="30"
        />
      ),
    },
    {
      name: "Nombre",
      selector: (row) => row.name,
      sortable: true,
    },
    {
      name: "Descripción",
      selector: (row) => row.description,
      sortable: true,
    },
    {
      name: "Registrado",
      selector: (row) => formatDate(row.created_at),
      sortable: true,
    },
    {
      name: "Acciones",
      cell: (row) => (
        <>
          <Button
            disabled={!hasPermission("update.config")}
            variant="primary"
            className="me-2 py-1 px-2 rounded-5"
            onClick={() => handleEdit(row)}
          >
            <FaEdit />
          </Button>
          <Button
            variant="danger"
            className="me-2 py-1 px-2 rounded-5"
            onClick={() => handleDelete(row.id)}
          >
            <FaTrash />
          </Button>
        </>
      ),
    },
  ];

  return (
    <>
      <Row className="my-4">
        <Col md={3}>
          <Card className="shadow bg-dark-subtle">
            <h5 className="mx-4 mt-4">
              <FaUserPlus className="me-2" />
              Roles y Permisos
            </h5>
            <Card.Body>
              <Alert variant="info">
                <Alert.Heading>Instrucciones</Alert.Heading>
                <p>
                  Aquí puedes asignar roles y permisos a los usuarios. Usa los
                  botones de acción para editar o eliminar roles existentes.
                </p>
                <hr />
                <p className="mb-0">
                  Para crear un nuevo rol, haz clic en <b>Nuevo Perfil</b>.
                </p>
                <Button
                  className="mt-4 w-100"
                  variant="primary"
                  onClick={() => setShowModal(true)}
                >
                  <FaUserPlus className="me-2" /> Nuevo Perfil
                </Button>
              </Alert>
            </Card.Body>
          </Card>
        </Col>
        <Col md={9}>
          <DataTableBase columns={columns} data={roles} />
        </Col>
      </Row>

      <RoleModal
        show={showModal}
        handleClose={handleClose}
        handleSubmit={handleSubmit}
        currentRole={currentRole}
        handleChange={handleChange}
        handlePermissionChange={handlePermissionChange}
        permissionModules={permissionModules}
        selectAll={selectAll}
        handleSelectAll={handleSelectAll}
      />
    </>
  );
};

export default Roles;
