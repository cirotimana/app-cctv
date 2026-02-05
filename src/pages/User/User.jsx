import UserFormModal from "../../components/User/UserFormModal";
import UserFilter from "../../components/User/UserFilter";
import {
  Row,
  Col,
  Form,
  Alert,
  Card,
  Button,
  Collapse,
  ListGroup,
  Accordion,
} from "react-bootstrap";
import { getAllPermissions } from "../../api/permissions";
import withReactContent from "sweetalert2-react-content";
import DataTableBase from "../../utils/DataTable";
import AccessDenied from "../Error/AccessDenied";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getAllRoles } from "../../api/roles";
import { useState, useEffect } from "react";
import * as roleApi from "../../api/roles";
import * as userApi from "../../api/user";
import { MdApps } from "react-icons/md";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {
  FaUserPlus,
  FaUserAlt,
  FaTrash,
  FaEdit,
  FaInfo,
  FaUser,
} from "react-icons/fa";

import "./user.css";

const User = () => {
  const { hasPermission, hasAccessToModule } = useAuth();
  const MySwal = withReactContent(Swal);

  // State
  const [permissionModules, setPermissionModules] = useState({});
  const [expandedUserId, setExpandedUserId] = useState(null);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();
   const { currentUser } = useAuth();

  useEffect(() => {
    fetchUsers();
    fetchRoles();
    fetchPermissionModules();
  }, []);

  const fetchRoles = async () => {
    try {
      const roles = await getAllRoles();
      setAvailableRoles(roles);
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  const fetchPermissionModules = async () => {
    try {
      const data = await getAllPermissions();
      const formattedPermissions = {};
      data.forEach(({ module, permissions }) => {
        if (!formattedPermissions[module.id]) {
          formattedPermissions[module.id] = {
            module,
            permissions: [],
          };
        }
        formattedPermissions[module.id].permissions.push(...permissions);
      });

      setPermissionModules(formattedPermissions);
    } catch (error) {
      console.error("Error cargando permisos y módulos:", error);
    }
  };

  const fetchUsers = async (filters = {}) => {
    try {
      const data = await userApi.getAllUsers(filters);
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const handleCreateOrUpdate = async (formData) => {
    try {
      if (selectedUser) {
        await userApi.updateUser(selectedUser.id, formData);
        toast.success("Usuario Actualizado Satisfactoriamente!");
        fetchUsers();
      } else {
        await userApi.createUser(formData);
        toast.success("Usuario Creado Satisfactoriamente!");
        fetchUsers();
      }
      setShowModal(false);
      setSelectedUser(null);
    } catch (error) {
      console.error("Error al guardar el usuario:", error);
      toast.error("Ocurrió un error al guardar el usuario.");
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await userApi.deleteUser(id);
      setUsers(users.filter((user) => user.id !== id));
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const confirmDeleteUser = (id) => {
    MySwal.fire({
      title: "¿Estás seguro?",
      text: "¡No podrás revertir esto!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Sí, eliminar!",
      cancelButtonText: "Cancelar",
    }).then((result) => {
      if (result.isConfirmed) {
        handleDeleteUser(id);
        MySwal.fire("Eliminado", "Se elimino el registro", "success");
      }
    });
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const handleToggleActive = async (user) => {
    try {
      const updatedUser = await userApi.updateUserStatus(
        user.id,
        !user.is_active
      );
      setUsers(users.map((u) => (u.id === user.id ? updatedUser : u)));
      toast.success("Estado de Usuario Actualizado!");
    } catch (error) {
      console.error("Error updating user status:", error);
    }
  };

  const handleShowPermissions = async (user) => {
    if (user) {
      setSelectedUser(user);
      setExpandedUserId(expandedUserId === user.id ? null : user.id);

      const rolesWithModulesAndPermissions = await Promise.all(
        user.Roles.map(async (role) => {
          const roleDetails = await roleApi.getRole(role.id);
          const roleModules = roleDetails.Permissions.reduce((acc, perm) => {
            const moduleId = perm.module_id;
            if (!acc[moduleId]) {
              acc[moduleId] = {
                module: permissionModules[moduleId].module,
                permissions: [],
              };
            }
            acc[moduleId].permissions.push(perm);
            return acc;
          }, {});

          return {
            ...role,
            Modules: Object.values(roleModules),
          };
        })
      );

      setSelectedUser({ ...user, Roles: rolesWithModulesAndPermissions });
    }
  };

  const columns = [
    {
      cell: () => <MdApps style={{ fill: "#43a047" }} />,
      width: "50px",
      style: { marginBottom: "-1px" },
    },
    {
      name: "#",
      cell: (row) => (
        <img
          src={`https://ui-avatars.com/api/?name=${row.username}&background=random`}
          alt="profile"
          className="rounded-circle"
          width="30"
        />
      ),
    },
    {
      name: "Email",
      selector: (row) => row.email,
      sortable: true,
    },
    {
      name: "Usuario",
      selector: (row) => row.username,
      sortable: true,
    },
    {
      name: "Creado",
      selector: (row) => new Date(row.created_at).toLocaleString(),
      sortable: true,
    },
    {
      name: "Estado",
      cell: (row) => (
        <Form.Check
          type="switch"
          id={`is-active-switch-${row.id}`}
          checked={row.is_active}
          onChange={() => handleToggleActive(row)}
          disabled={!hasPermission("update.user")}
        />
      ),
      sortable: true,
    },
    {
      name: "Perfil",
      cell: (row) => (
        <span>
          {row.Roles && row.Roles.length > 0 ? (
            row.Roles.map((role) => (
              <span
                key={role.id}
                className="badge bg-primary me-1 text-capitalize"
                style={{ fontSize: "0.6rem" }}
              >
                {role.name}
              </span>
            ))
          ) : (
            <span className="badge bg-secondary">Sin Rol</span>
          )}
        </span>
      ),
    },

    {
      name: "Acciones",
      cell: (row) => (
        <>
          <Button
            href="#"
            variant="primary"
            size="sm"
            // onClick={() => handleEditUser(row)}
            className="me-2 py-1 px-2 rounded-5"
            // disabled={!hasPermission("update.user")}
            onClick={() => {
              // console.log("usuario", currentUser.id);
              if (Number(currentUser.id) !== 1) {
                MySwal.fire({
                  icon: "warning",
                  title: "Acción no permitida",
                  html: `
                    <div>
                      No tienes permisos para editar este usuario.<br>
                      <small style="color: #888;">Comunícate con el área de Desarrollo - PF</small>
                    </div>
                  `,
                  confirmButtonText: "Aceptar",
                });
                return;
              } else {
                handleEditUser(row);
              }
            }}

          >
            <FaEdit />
          </Button>
          <Button
            href="#"
            variant="warning"
            size="sm"
            onClick={() => handleShowPermissions(row)}
            className="me-2 py-1 px-2 rounded-5"
            disabled={!hasPermission("view.user")}
          >
            <FaInfo />
          </Button>
          <Button
            href="#"
            variant="danger"
            size="sm"
            // onClick={() => confirmDeleteUser(row.id)}
            className="me-2 py-1 px-2 rounded-5"
            // disabled={!hasPermission("delete.user")}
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
                confirmDeleteUser(row.id);
              }
            }}
          >
            <FaTrash />
          </Button>
        </>
      ),
    },
  ];

  if (!hasAccessToModule("user")) {
    return <AccessDenied />;
  }

  return (
    <Row className="p-3">
      <Col className="p-3 mb-4 bg-dark-subtle rounded-3" md={3}>
        <p className="fs-5 mb-4">
          <FaUserAlt className="me-2" />
          Usuarios
        </p>

        <Alert variant="info" className="mb-4">
          <FaInfo className="me-2" />
          <strong>Info:</strong> Haz clic en un usuario para editar, eliminar o
          gestionar su información. Usa <b>Agregar Usuario</b> para crear uno
          nuevo.
        </Alert>

        <Button
          className="w-100 mb-3"
          size="sm"
          onClick={() => {
            setShowModal(true);
            setSelectedUser(null);
          }}
          disabled={!hasPermission("create.user")}
        >
          <FaUserPlus className="me-2" />
          Agregar Usuario
        </Button>

        <Button
          className="w-100 mb-3"
          size="sm"
          variant="outline-primary"
          onClick={() => navigate("/role")}
          disabled={!hasPermission("create.role")}
        >
          <FaUser className="me-2" />
          Gestionar Perfiles
        </Button>

        {selectedUser && (
          <Collapse in={expandedUserId === selectedUser.id}>
            <Card className="mt-3 shadow-sm" style={{ border: "none" }}>
              <Card.Header className="fw-bold text-center py-2">
                <img
                  src={`https://ui-avatars.com/api/?name=${selectedUser.username}&background=random`}
                  alt="profile"
                  className="rounded-circle me-2"
                  width="30"
                />{" "}
                <span style={{ fontWeight: 500 }}>{selectedUser.username}</span>
              </Card.Header>
              <Card.Body className="p-3">
                {selectedUser.Roles?.length > 0 ? (
                  selectedUser.Roles.map((role) => (
                    <div key={role.id} className="mb-3">
                      <h6
                        className="fw-bold mb-2 text-capitalize"
                        style={{ color: "#0d6efd", fontSize: "0.85rem" }}
                      >
                        Perfil: {role.name}
                      </h6>
                      {role.Modules?.length > 0 ? (
                        <Accordion alwaysOpen>
                          {role.Modules.map((module) => (
                            <Accordion.Item
                              key={module.module.id}
                              eventKey={module.module.id}
                              className="border border-0 shadow-sm"
                            >
                              <Accordion.Header className=" fw-bold">
                                {module.module.description}
                              </Accordion.Header>
                              <Accordion.Body
                                style={{ padding: "0.5rem 1rem" }}
                              >
                                <ListGroup>
                                  {module.permissions?.length > 0 ? (
                                    module.permissions.map((perm) => (
                                      <ListGroup.Item
                                        key={perm.id}
                                        className="shadow-sm"
                                      >
                                        {perm.description}
                                      </ListGroup.Item>
                                    ))
                                  ) : (
                                    <ListGroup.Item className="text-muted text-center py-2">
                                      Sin permisos asignados
                                    </ListGroup.Item>
                                  )}
                                </ListGroup>
                              </Accordion.Body>
                            </Accordion.Item>
                          ))}
                        </Accordion>
                      ) : (
                        <p
                          className="text-muted"
                          style={{ fontSize: "0.8rem" }}
                        >
                          Este perfil no tiene módulos asignados.
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p
                    className="text-muted text-center py-2"
                    style={{ fontSize: "0.8rem" }}
                  >
                    Este usuario no tiene permisos asignados.
                  </p>
                )}
              </Card.Body>
            </Card>
          </Collapse>
        )}
      </Col>

      <Col className="px-4" md={9}>
        <UserFilter onFilter={fetchUsers} roles={availableRoles} />
        <DataTableBase columns={columns} data={users} />
      </Col>

      <UserFormModal
        show={showModal}
        onHide={() => {
          setShowModal(false);
          setSelectedUser(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initialData={selectedUser}
        roles={availableRoles}
      />
    </Row>
  );
};

export default User;
