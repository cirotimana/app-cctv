import { ToastContainer } from "react-toastify";
import { useLocation } from "react-router-dom";
import useDarkMode from "../hooks/useDarkMode";
import { Container } from "react-bootstrap";
import { useState, useEffect } from "react";
import AppRoutes from "../routes/index";
import Sidebar from "./sidebar/Sidebar";
import Header from "./header/Header";

const Layout = () => {
  const location = useLocation();

  // Check if the current page is the login page
  const isLoginPage = location.pathname === '/login';
  const [show, setShow] = useState(false);
  const { darkMode } = useDarkMode();

  const handleShow = (value) => setShow(value);

  const updateBackground = () => {
    // Change background color of the root element
    const root = document.getElementById("root");
    const white = "#f5f5f5";
    const dark = "#333";

    // Change background color of the root element
    if (isLoginPage) {
      root.style.backgroundColor = darkMode ? dark : white;
    } else {
      root.style.backgroundColor = "transparent";
    }
  };

  useEffect(updateBackground, [isLoginPage, darkMode]);

  return (
    <>
      <ToastContainer
        position="top-center"
        theme={darkMode ? "dark" : "light"}
      />
      <Header
        handleShow={handleShow}
        handleClose={() => handleShow(false)}
        darkMode={darkMode}
      />
      <Container fluid>
        <Sidebar
          show={show}
          handleClose={() => handleShow(false)}
        />
        <AppRoutes />
      </Container>
    </>
  );
};

export default Layout;
