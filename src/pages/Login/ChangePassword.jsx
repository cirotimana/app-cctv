import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { changePassword } from "../../api/user";

import {
  Form,
  Button,
  Row,
  Col,
  Alert,
  InputGroup,
  Container,
} from "react-bootstrap";
import { FaLock, FaEye, FaEyeSlash, FaCheck, FaTimes, FaInfoCircle } from "react-icons/fa";
import classNames from "classnames";
import PasswordSecureIndicator from "react-password-secure-indicator";

const ChangePassword = () => {
  const { currentUser, logoutUser } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);


  const passwordRequirements = {
    length: newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /\d/.test(newPassword),
    specialChar: /[*$%#]/.test(newPassword),
  };

  const validateNewPassword = (value) => {
    setNewPassword(value);
    setPasswordError("");
  };

  const validateConfirmPassword = (value) => {
    setConfirmPassword(value);
    if (value !== newPassword) {
      setConfirmPasswordError("Las contraseñas no coinciden.");
    } else {
      setConfirmPasswordError("");
    }
  };

  const toggleShowCurrentPassword = () =>
    setShowCurrentPassword(!showCurrentPassword);
  const toggleShowNewPassword = () => setShowNewPassword(!showNewPassword);
  const toggleShowConfirmPassword = () =>
    setShowConfirmPassword(!showConfirmPassword);

  const handlePasswordChange = async () => {
    if (!currentPassword) {
      setError("Debe ingresar su contraseña actual.");
      return;
    }
    if (passwordError || confirmPasswordError) {
      setError("Corrija los errores antes de continuar.");
      return;
    }
    try {
      await changePassword(currentUser.id, {
        currentPassword,
        newPassword,
      });
      logoutUser();
    } catch (error) {
      console.error("Error actualizando la contraseña:", error);
      setError("No se pudo actualizar la contraseña. Intente nuevamente.");
    }
  };

  return (
    <Container className="mt-4 py-2">
      <h3 className="text-center my-2">
        <FaLock className="me-2" />
        Cambiar Contraseña
      </h3>
      <Row className="justify-content-center gap-4">
        <Col md={10}>
          {/* Nuevo Alert para informar al usuario */}

        </Col>
        <Col
          md={4}
          className="d-flex p-4 flex-column align-items-center shadow"
        >
          <p className="my-3 fst-italic text-muted">
            La contraseña debe cumplir con los siguientes requisitos:
          </p>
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
        <Col md={5} className="shadow p-4">
        <Alert variant="info" className="d-flex align-items-center">
            <FaInfoCircle className="me-2" size={40} />
            <div>
              <strong>Información importante:</strong> Estás viendo esta página porque tu contraseña ha vencido o eres un usuario nuevo. Por favor, cambia tu contraseña a una más segura para continuar.
            </div>
          </Alert>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Contraseña Actual</Form.Label>
              <InputGroup>
                <Form.Control
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder="Ingrese su contraseña actual"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <Button
                  variant="outline-secondary"
                  onClick={toggleShowCurrentPassword}
                >
                  {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                </Button>
              </InputGroup>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nueva Contraseña</Form.Label>
              <InputGroup>
                <Form.Control
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Ingrese nueva contraseña"
                  value={newPassword}
                  onChange={(e) => validateNewPassword(e.target.value)}
                  isInvalid={!!passwordError}
                />
                <Button
                  variant="outline-secondary"
                  onClick={toggleShowNewPassword}
                >
                  {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                </Button>
                <Form.Control.Feedback type="invalid">
                  {passwordError}
                </Form.Control.Feedback>
              </InputGroup>
              <PasswordSecureIndicator
                password={newPassword}
                className="mt-3"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Confirmar Contraseña</Form.Label>
              <InputGroup>
                <Form.Control
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirme nueva contraseña"
                  value={confirmPassword}
                  onChange={(e) => validateConfirmPassword(e.target.value)}
                  isInvalid={!!confirmPasswordError}
                />
                <Button
                  variant="outline-secondary"
                  onClick={toggleShowConfirmPassword}
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </Button>
                <Form.Control.Feedback type="invalid">
                  {confirmPasswordError}
                </Form.Control.Feedback>
              </InputGroup>
            </Form.Group>
            <Button variant="primary" onClick={handlePasswordChange}>
              Cambiar Contraseña
            </Button>
          </Form>
        </Col>
      </Row>
    </Container>
  );
};

export default ChangePassword;
