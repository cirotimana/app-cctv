import { useState, useEffect, createContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as authApi from "../api/auth";
import PropTypes from "prop-types";
import cookie from "js-cookie";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [modules, setModules] = useState([]);
  const [roles, setRoles] = useState([]);
  const navigate = useNavigate();

  const loginUser = async (email, password) => {
    try {
      const data = await authApi.login(email, password);
      // console.log("Datos recibidos del backend:", data);

      if (data) {
        const { user, token } = data;
        // console.log("Usuario autenticado:", user);

        const roles = user.Roles.map((role) => role.name);
        const permissions = user.Roles.flatMap((role) =>
          role.Permissions.map((permission) => permission.name)
        );
        const modules = user.Roles.flatMap((role) =>
          role.Permissions.map((permission) => permission.Module.name)
        );

        setRoles(roles);
        setPermissions(permissions);
        setModules(modules);
        setCurrentUser(user);
        setIsAuthenticated(true);
        cookie.set("token", token);
        toast.success("¡Bienvenido!");
      }
    } catch (error) {
      toast.error("Error al iniciar sesión. Por favor, inténtalo de nuevo.");
      console.error("Error durante login", error);
    }
  };

  const logoutUser = async () => {
    try {
      await authApi.logout();
      setCurrentUser(null);
      setRoles([]);
      setPermissions([]);
      setModules([]);
      setIsAuthenticated(false);
      navigate("/login");
    } catch (error) {
      console.error("Error al cerrar sesión: ", error);
    }
  };

  useEffect(() => {
    const checkLoginStatus = async () => {
      const cookies = cookie.get();
      if (!cookies.token) {
        setIsAuthenticated(false);
        setCurrentUser(null);
        return;
      }

      try {
        const res = await authApi.verifyToken(cookies.token);
        if (!res.user || !res.token) {
          setIsAuthenticated(false);
          return;
        }

        const { user } = res;
        const roles = user.Roles.map((role) => role.name);
        const permissions = user.Roles.flatMap((role) =>
          role.Permissions.map((permission) => permission.name)
        );
        const modules = user.Roles.flatMap((role) =>
          role.Permissions.map((permission) => permission.Module.name)
        );

        setRoles(roles);
        setPermissions(permissions);
        setModules(modules);
        setIsAuthenticated(true);
        setCurrentUser(user);
      } catch (error) {
        console.log(error);
        setIsAuthenticated(false);
        setCurrentUser(null);
      }
    };

    checkLoginStatus();
  }, []);

  const hasPermission = (permission) => permissions.includes(permission);
  const hasAccessToModule = (moduleName) => modules.includes(moduleName);
  const hasRole = (role) => roles.includes(role);



  useEffect(() => {
    return () => {
      console.log("AuthProvider se ha desmontado");
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        permissions,
        currentUser,
        modules,
        roles,
        hasAccessToModule,
        hasPermission,
        logoutUser,
        loginUser,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};


AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
