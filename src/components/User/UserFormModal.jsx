import {
  InputGroup,
  Button,
  Modal,
  Alert,
  Form,
  Row,
  Col,
} from "react-bootstrap";
import PasswordSecureIndicator from "react-password-secure-indicator";
import { FaCheck, FaEye, FaEyeSlash, FaTimes } from "react-icons/fa";
import { useState, useEffect } from "react";
import classNames from "classnames";
import PropTypes from "prop-types";
import * as yup from "yup";

const UserFormModal = ({ show, onHide, onSubmit, initialData, roles }) => {
  const [formData, setFormData] = useState({
    confirmPassword: "",
    currentPassword: "",
    password: "",
    username: "",
    role_id: "",
    email: "",
  });

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updatePassword, setUpdatePassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        username: initialData.username || "",
        email: initialData.email || "",
        currentPassword: "",
        confirmPassword: "",
        password: "",
        role_id:
          initialData.Roles && initialData.Roles.length > 0
            ? initialData.Roles[0].id
            : "",
      });
    } else {
      setFormData({
        confirmPassword: "",
        currentPassword: "",
        password: "",
        username: "",
        role_id: "",
        email: "",
      });
    }
  }, [initialData, show]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleUpdatePasswordChange = () => {
    setUpdatePassword(!updatePassword);
    if (!updatePassword) {
      setFormData({
        ...formData,
        currentPassword: "",
        confirmPassword: "",
        password: "",
      });
      setErrors({
        ...errors,
        currentPassword: undefined,
        confirmPassword: undefined,
        password: undefined,
      });
    }
  };

  const passwordRequirements = {
    specialChar: /[*$%#]/.test(formData.password),
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    length: formData.password.length >= 8,
    number: /\d/.test(formData.password),
  };

  const toggleShowPassword = () => setShowPassword(!showPassword);
  const toggleShowConfirmPassword = () =>
    setShowConfirmPassword(!showConfirmPassword);

  const validationSchema = yup.object().shape({
    email: yup
      .string()
      .email("Formato de email inválido")
      .required("Email es obligatorio"),
    username: yup
      .string()
      .min(2, "El nombre de usuario debe tener al menos 2 caracteres")
      .required("Nombre de usuario es obligatorio"),
    role_id: yup.string().required("El rol es obligatorio"),
    password: yup.string().when("currentPassword", {
      is: (currentPassword) => !!currentPassword || !initialData,
      then: yup
        .string()
        .required("Debe proporcionar una nueva contraseña")
        .min(8, "La contraseña debe tener al menos 8 caracteres")
        .matches(/[A-Z]/, "Debe incluir al menos una letra mayúscula")
        .matches(/[a-z]/, "Debe incluir al menos una letra minúscula")
        .matches(/\d/, "Debe incluir al menos un número")
        .matches(/[*$%#]/, "Debe incluir al menos un carácter especial (*, $, %, #)"),
      otherwise: yup.string().notRequired(),
    }),
    confirmPassword: yup.string().when("password", {
      is: (password) => !!password,
      then: yup
        .string()
        .oneOf([yup.ref("password"), null], "Las contraseñas no coinciden")
        .required("Debe confirmar la nueva contraseña"),
      otherwise: yup.string().notRequired(),
    }),
  });

  const validateForm = async () => {
    try {
      await validationSchema.validate(formData, { abortEarly: false });
      setErrors({});
      return true;
    } catch (validationErrors) {
      const newErrors = {};
      if (validationErrors.inner) {
        validationErrors.inner.forEach((error) => {
          newErrors[error.path] = error.message;
        });
      }
      setErrors(newErrors);
      return false;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const { confirmPassword, ...validData } = formData;
      console.log(confirmPassword);
      validData.role_id = Number(validData.role_id);
      if (!initialData) {
        validData.password = formData.password; 
      } else if (!formData.password) {
        delete validData.password;
      }
      console.log("Datos enviados al backend:", validData);
      onSubmit(validData);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>
            {initialData ? "Editar Usuario" : "Crear Usuario"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col md={6}>
              <Form.Group controlId="formEmail" className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  isInvalid={!!errors.email}
                  required
                />
                <Form.Control.Feedback type="invalid">
                  {errors.email}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group controlId="formUsername" className="mb-3">
                <Form.Label>Usuario</Form.Label>
                <Form.Control
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  isInvalid={!!errors.username}
                  required
                />
                <Form.Control.Feedback type="invalid">
                  {errors.username}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group controlId="formRoles" className="mb-3">
                <Form.Label>Perfil</Form.Label>
                <Form.Select
                  value={formData.role_id || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, role_id: e.target.value })
                  }
                >
                  <option value="">Seleccione un Perfil</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              {initialData && (
                <Form.Group controlId="formUpdatePassword" className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Actualizar contraseña"
                    checked={updatePassword}
                    onChange={handleUpdatePasswordChange}
                  />
                </Form.Group>
              )}

              {initialData && updatePassword && (
                <Form.Group controlId="formCurrentPassword" className="mb-3">
                  <Form.Label>Contraseña Actual</Form.Label>
                  <InputGroup>
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleInputChange}
                      isInvalid={!!errors.currentPassword}
                    />
                    <Button
                      variant="outline-secondary"
                      onClick={toggleShowPassword}
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </Button>
                    <Form.Control.Feedback type="invalid">
                      {errors.currentPassword}
                    </Form.Control.Feedback>
                  </InputGroup>
                </Form.Group>
              )}

              <Form.Group controlId="formPassword" className="mb-3">
                <Form.Label>Nueva Contraseña</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    isInvalid={!!errors.password}
                    disabled={initialData ? !updatePassword : false}
                  />
                  <Button
                    variant="outline-secondary"
                    onClick={toggleShowPassword}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </Button>
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
                </InputGroup>
                <PasswordSecureIndicator
                  password={formData.password}
                  className="mt-3"
                />
              </Form.Group>

              <Form.Group controlId="formConfirmPassword" className="mb-3">
                <Form.Label>Confirmar Nueva Contraseña</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    isInvalid={!!errors.confirmPassword}
                    disabled={initialData ? !updatePassword : false}
                  />
                  <Button
                    variant="outline-secondary"
                    onClick={toggleShowConfirmPassword}
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </Button>
                  <Form.Control.Feedback type="invalid">
                    {errors.confirmPassword}
                  </Form.Control.Feedback>
                </InputGroup>
              </Form.Group>

              <Alert variant="primary">
                <ul>
                  <li
                    className={classNames("d-flex align-items-center", {
                      "text-success": passwordRequirements.length,
                      "text-danger": !passwordRequirements.length,
                    })}
                  >
                    {passwordRequirements.length ? (
                      <FaCheck className="me-2" />
                    ) : (
                      <FaTimes className="me-2" />
                    )}
                    Al menos 8 caracteres.
                  </li>
                  <li
                    className={classNames("d-flex align-items-center", {
                      "text-success": passwordRequirements.uppercase,
                      "text-danger": !passwordRequirements.uppercase,
                    })}
                  >
                    {passwordRequirements.uppercase ? (
                      <FaCheck className="me-2" />
                    ) : (
                      <FaTimes className="me-2" />
                    )}
                    Incluir una letra mayúscula.
                  </li>
                  <li
                    className={classNames("d-flex align-items-center", {
                      "text-success": passwordRequirements.lowercase,
                      "text-danger": !passwordRequirements.lowercase,
                    })}
                  >
                    {passwordRequirements.lowercase ? (
                      <FaCheck className="me-2" />
                    ) : (
                      <FaTimes className="me-2" />
                    )}
                    Incluir una letra minúscula.
                  </li>
                  <li
                    className={classNames("d-flex align-items-center", {
                      "text-success": passwordRequirements.number,
                      "text-danger": !passwordRequirements.number,
                    })}
                  >
                    {passwordRequirements.number ? (
                      <FaCheck className="me-2" />
                    ) : (
                      <FaTimes className="me-2" />
                    )}
                    Incluir un número.
                  </li>
                  <li
                    className={classNames("d-flex align-items-center", {
                      "text-success": passwordRequirements.specialChar,
                      "text-danger": !passwordRequirements.specialChar,
                    })}
                  >
                    {passwordRequirements.specialChar ? (
                      <FaCheck className="me-2" />
                    ) : (
                      <FaTimes className="me-2" />
                    )}
                    Incluir un carácter especial (*, $, %, #).
                  </li>
                </ul>
              </Alert>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button
            className="float-end mt-3"
            size="sm"
            variant={initialData ? "warning" : "primary"}
            type="submit"
          >
            <FaCheck className="me-2" />
            {initialData ? "Actualizar Usuario" : "Crear Usuario"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

UserFormModal.propTypes = {
  show: PropTypes.bool.isRequired,
  onHide: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  initialData: PropTypes.object,
  roles: PropTypes.array.isRequired,
};

UserFormModal.defaultProps = {
  roles: [],
};

export default UserFormModal;
