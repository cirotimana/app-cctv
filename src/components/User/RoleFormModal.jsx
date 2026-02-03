import { Modal, Form, Button, Tabs, Tab, Row, Col } from "react-bootstrap";
import { FaUserCog, FaTimes, FaList, FaCheck } from "react-icons/fa";
import { useEffect, useState } from "react";
import PropTypes from "prop-types";

const RoleFormModal = ({
  show,
  handleClose,
  handleSubmit,
  currentRole,
  handleChange,
  handlePermissionChange,
  permissionModules,
  selectAll,
  handleSelectAll,
}) => {
  const [localRole, setLocalRole] = useState(currentRole);

  useEffect(() => {
    setLocalRole(currentRole);
  }, [currentRole]);

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <FaUserCog className="me-2" />
          {localRole.id ? "Editar Perfil" : "Nuevo Perfil"}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={12}>
              {/* Nombre del perfil */}
              <Form.Group className="mb-4">
                <Form.Label>
                  <strong>Nombre del Perfil</strong>
                </Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  placeholder="Ej: Administrador"
                  value={localRole.name}
                  onChange={handleChange}
                  className="rounded-pill"
                />
              </Form.Group>

              {/* Descripción */}
              <Form.Group className="mb-4">
                <Form.Label>
                  <strong>Descripción</strong>
                </Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  name="description"
                  placeholder="Ej: Acceso completo al sistema"
                  value={localRole.description}
                  onChange={handleChange}
                  className="rounded"
                />
              </Form.Group>
            </Col>

            <Col md={12}>
              {/* Permisos */}
              <Form.Group className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <Form.Label className="mb-0">
                    <FaList className="me-2" />
                    <strong>Permisos por Módulo</strong>
                  </Form.Label>
                  <Button
                    variant={selectAll ? "outline-danger" : "outline-success"}
                    size="sm"
                    onClick={handleSelectAll}
                    className="rounded-pill"
                  >
                    {selectAll ? (
                      <FaTimes className="me-1" />
                    ) : (
                      <FaCheck className="me-1" />
                    )}
                    {selectAll ? "Quitar Todos" : "Seleccionar Todos"}
                  </Button>
                </div>

                {permissionModules &&
                Object.keys(permissionModules).length > 0 ? (
                  <Tabs
                    defaultActiveKey={Object.keys(permissionModules)[0]}
                    className="my-4"
                  >
                    {Object.entries(permissionModules).map(
                      ([module, permissions]) => (
                        
                        <Tab eventKey={module} title={module} key={module} className="shadow rounded-3 px-4 py-2">
                          {permissions.map((permission) => (
                            <Form.Check
                              key={permission.id}
                              type="checkbox"
                              label={permission.description}
                              value={permission.id}
                              checked={
                                localRole.permissions?.includes(
                                  permission.id
                                ) || false
                              }
                              onChange={handlePermissionChange}
                              className="my-2"
                            />
                          ))}
                        </Tab>
                      )
                    )}
                  </Tabs>
                ) : (
                  <p className="text-muted">No hay permisos disponibles.</p>
                )}
              </Form.Group>
            </Col>
          </Row>

          {/* Botones */}
          <div className="d-flex justify-content-end mt-4">
            <Button
              variant="outline-secondary"
              onClick={handleClose}
              className="me-2 rounded-pill"
            >
              <FaTimes className="me-1" /> Cancelar
            </Button>
            <Button
              variant={localRole.id ? "warning" : "primary"}
              type="submit"
              className="rounded-pill"
            >
              <FaCheck className="me-1" />{" "}
              {localRole.id ? "Actualizar Perfil" : "Crear Perfil"}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

RoleFormModal.propTypes = {
  show: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  currentRole: PropTypes.object.isRequired,
  handleChange: PropTypes.func.isRequired,
  handlePermissionChange: PropTypes.func.isRequired,
  permissionModules: PropTypes.object.isRequired,
  selectAll: PropTypes.bool.isRequired,
  handleSelectAll: PropTypes.func.isRequired,
};

export default RoleFormModal;
