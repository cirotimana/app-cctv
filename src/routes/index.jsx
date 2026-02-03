import { Route, Routes, Navigate } from "react-router-dom";
import RouteTransition from "../utils/RouteTransition";
import { useAuth } from "../hooks/useAuth";

// Pages components
import ChangePassword from "../pages/Login/ChangePassword";
import AccessDenied from "../pages/Error/AccessDenied";
import DvrStatus from "../pages/DvrStatus/DvrStatus";
import Dashboard from "../pages/Dashboard/Dashboard";
import TicketView from "../pages/Ticket/TicketView";
import Hikvision from "../pages/Hikvision/Events";
import NotFound from "../pages/Error/NotFound";
import History from "../pages/History/History";
import Samsung from "../pages/Samsung/Events";
import ProtectedRoute from "./ProtectedRoute";
import Ticket from "../pages/Ticket/Ticket";
import Config from "../pages/Config/Config";
import Login from "../pages/Login/Login";
import Store from "../pages/Store/Store";
import Roles from "../pages/User/Roles";
import User from "../pages/User/User";

const AppRoutes = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={<RouteTransition><Login /></RouteTransition>} />
      <Route path="/change-password" element={<RouteTransition><ChangePassword /></RouteTransition>} />
      <Route element={<ProtectedRoute />}>
        <Route path="/ticket/view/:ticketId" element={<RouteTransition><TicketView /></RouteTransition>} />
        <Route path="/access-denied" element={<RouteTransition><AccessDenied /></RouteTransition>} />
        <Route path="/dvr-status" element={<RouteTransition><DvrStatus /></RouteTransition>} />
        <Route path="/dashboard" element={<RouteTransition><Dashboard /></RouteTransition>} />
        <Route path="/hikvision" element={<RouteTransition><Hikvision /></RouteTransition>} />
        <Route path="/samsung" element={<RouteTransition><Samsung /></RouteTransition>} />
        <Route path="/history" element={<RouteTransition><History /></RouteTransition>} />
        <Route path="/ticket" element={<RouteTransition><Ticket /></RouteTransition>} />
        <Route path="/config" element={<RouteTransition><Config /></RouteTransition>} />
        <Route path="/store" element={<RouteTransition><Store /></RouteTransition>} />
        <Route path="/role" element={<RouteTransition><Roles /></RouteTransition>} />
        <Route path="/" element={<RouteTransition><Dashboard /></RouteTransition>} />
        <Route path="*" element={<RouteTransition><NotFound /></RouteTransition>} />
        <Route path="/user" element={<RouteTransition><User /></RouteTransition>} />
      </Route>
      <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} />} />
    </Routes>
  );
};

export default AppRoutes;
