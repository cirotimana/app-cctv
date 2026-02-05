import { Row, Col, Form, Button, Accordion } from "react-bootstrap";
import { useState } from "react";
import PropTypes from "prop-types";
import { FaFilter, FaTimes } from "react-icons/fa";

const UserFilter = ({ onFilter, roles }) => {
  const [filterData, setFilterData] = useState({
    username: "",
    email: "",
    role_id: "",
    is_active: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilterData({
      ...filterData,
      [name]: value,
    });
  };

  const handleFilter = (e) => {
    e.preventDefault();
    onFilter(filterData);
  };

  const handleClear = () => {
    const clearedData = {
      username: "",
      email: "",
      role_id: "",
      is_active: "",
    };
    setFilterData(clearedData);
    onFilter(clearedData);
  };

  return (
    <Accordion className="mb-4">
      <Accordion.Item eventKey="0">
        <Accordion.Header>
          <FaFilter className="me-2" />
          Filtros de Busqueda
        </Accordion.Header>
        <Accordion.Body>
          <Form onSubmit={handleFilter}>
            <Row>
              <Col md={3} className="mb-3">
                <Form.Group controlId="filterUsername">
                  <Form.Label>Usuario</Form.Label>
                  <Form.Control
                    type="text"
                    name="username"
                    value={filterData.username}
                    onChange={handleInputChange}
                    placeholder="Buscar por usuario..."
                  />
                </Form.Group>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Group controlId="filterEmail">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="text"
                    name="email"
                    value={filterData.email}
                    onChange={handleInputChange}
                    placeholder="Buscar por email..."
                  />
                </Form.Group>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Group controlId="filterRole">
                  <Form.Label>Perfil</Form.Label>
                  <Form.Select
                    name="role_id"
                    value={filterData.role_id}
                    onChange={handleInputChange}
                  >
                    <option value="">Todos</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Group controlId="filterStatus">
                  <Form.Label>Estado</Form.Label>
                  <Form.Select
                    name="is_active"
                    value={filterData.is_active}
                    onChange={handleInputChange}
                  >
                    <option value="">Todos</option>
                    <option value="true">Activo</option>
                    <option value="false">Inactivo</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={handleClear} size="sm">
                <FaTimes className="me-2" />
                Limpiar
              </Button>
              <Button variant="primary" type="submit" size="sm">
                <FaFilter className="me-2" />
                Filtrar
              </Button>
            </div>
          </Form>
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
};

UserFilter.propTypes = {
  onFilter: PropTypes.func.isRequired,
  roles: PropTypes.array.isRequired,
};

export default UserFilter;
