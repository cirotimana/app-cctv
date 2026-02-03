import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/UseAuth";
import PropTypes from "prop-types";

const AutoLogout = ({ timeout = 3600000 }) => {
  const [showLogoutMessage, setShowLogoutMessage] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const navigate = useNavigate();
  const { isAuthenticated, logoutUser } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;

    let logoutTimer;
    let countdownTimer;

    const resetTimer = () => {
      clearTimeout(logoutTimer);
      setShowLogoutMessage(false);
      logoutTimer = setTimeout(() => {
        setShowLogoutMessage(true);
        setCountdown(3);

        countdownTimer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(countdownTimer);
              logoutUser();
              navigate("/login");
            }
            return prev - 1;
          });
        }, 1000);
      }, timeout);
    };

    window.addEventListener("mousemove", resetTimer);
    window.addEventListener("keydown", resetTimer);
    window.addEventListener("click", resetTimer);

    resetTimer();

    return () => {
      clearTimeout(logoutTimer);
      clearInterval(countdownTimer);
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      window.removeEventListener("click", resetTimer);
    };
  }, [isAuthenticated, logoutUser, navigate, timeout]);

  if (showLogoutMessage) {
    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          color: "white",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 9999,
        }}
      >
        <h1>Sesión cerrada por inactividad</h1>
        <p>Redirigiendo al login en {countdown}...</p>
        <button
          onClick={() => {
            logoutUser();
            navigate("/login");
          }}
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            fontSize: "16px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          OK
        </button>
      </div>
    );
  }

  return null;
};

// validacion de props con PropTypes
AutoLogout.propTypes = {
  timeout: PropTypes.number, // timeout debe ser un numero
};

export default AutoLogout;