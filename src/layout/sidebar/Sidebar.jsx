import {
  FaTicketAlt,
  FaChartBar,
  FaStore,
  FaVideo,
  FaCog,
} from "react-icons/fa";
import { MdFiberDvr, MdOndemandVideo } from "react-icons/md";
import TeamCard from "../../components/Layout/TeamCard";
import LogoDark from "../../assets/img/logo_dark.png";
import useDarkMode from "../../hooks/useDarkMode";
import { Offcanvas, Nav } from "react-bootstrap";
import Logo from "../../assets/img/logo.png";
import { NavLink } from "react-router-dom";
import PropTypes from "prop-types";
import "./sidebar.css";
import { useAuth } from "../../hooks/useAuth";


const Sidebar = ({ show, handleClose }) => {
  const { darkMode } = useDarkMode();
  const { hasPermission } = useAuth();

  const navigationItems = [
    { to: "/", text: "Panel", icon: <FaChartBar />, permission: "view.dashboard" },
    { to: "/hikvision", text: "Hikvision", icon: <FaVideo />, permission: "view.hikvision" },
    { to: "/samsung", text: "Samsung", icon: <MdOndemandVideo />, permission: "view.samsung" },
    { to: "/history", text: "Historial", icon: <FaChartBar />, permission: "view.history" },
    { to: "/ticket", text: "Tickets", icon: <FaTicketAlt />, permission: "view.ticket" },
    { to: "/dvr-status", text: "DVR", icon: <MdFiberDvr />, permission: "view.dvrstatus" },
    { to: "/store", text: "Tiendas", icon: <FaStore />, permission: "view.store" },
    { to: "/config", text: "Configuración", icon: <FaCog />, permission: "view.config" },
  ];

  const renderNavigationLinks = () => {
    return navigationItems
    .filter((item) => hasPermission(item.permission))
    .map((item, index) => (
      <div key={index} style={{ fontSize: "14px" }}>
        <NavLink
          to={item.to}
          className={({ isActive }) =>
            isActive
              ? "active-link d-flex align-items-center gap-2"
              : "sidebar-link d-flex align-items-center gap-2"
          }
          onClick={handleClose}
        >
          {item.icon}
          {item.text}
        </NavLink>
        {item.submenu && (
          <div className="sub-menu">
            {item.submenu.map((subItem, subIndex) => (
              <NavLink
                key={subIndex}
                to={subItem.to}
                className={({ isActive }) =>
                  isActive ? "active-sublink" : "sidebar-sublink"
                }
                onClick={handleClose}
              >
                <span className="d-flex align-items-center gap-1">
                  {subItem.icon}
                  {subItem.text}
                </span>
              </NavLink>
            ))}
          </div>
        )}
      </div>
    ));
  };

  return (
    <div>
      <Offcanvas
        show={show}
        onHide={handleClose}
        scroll={true}
        backdrop={true}
        className="offcanvas sidebar shadow-sm"
      >
        <Offcanvas.Header closeButton>{renderLogo(darkMode)}</Offcanvas.Header>
        <hr />
        <Offcanvas.Body className="p-2">
          <Nav defaultActiveKey="/dashboard" className="flex-column">
            {renderNavigationLinks()}
            <TeamCard />
          </Nav>
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  );
};

const renderLogo = (darkMode) => {
  return (
    <a
      className="d-flex justify-content-center"
      href="/"
      data-mdb-ripple-color="primary"
    >
      <img
        id="at-logo"
        src={darkMode ? LogoDark : Logo}
        alt="ATLogo"
        draggable="false"
        width={150}
      />
    </a>
  );
};

Sidebar.propTypes = {
  handleClose: PropTypes.func.isRequired,
  show: PropTypes.bool.isRequired,
};

export default Sidebar;
