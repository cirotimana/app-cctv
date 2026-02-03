import { Navigate, Outlet } from "react-router-dom";
import LoaderPage from "../utils/LoaderPage";
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import "./Routes.css";

const ProtectedRoute = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const [loadingPage, setLoadingPage] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoadingPage(false);
    }, 1000);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <>
      {loadingPage ? (
        <LoaderPage />
      ) : (
        <>
          {isAuthenticated ? (
            currentUser?.flag_password === false ? (
              <Navigate to="/change-password" />
            ) : (
              <Outlet />
            )
          ) : (
            <Navigate to="/login" />
          )}
        </>
      )}
    </>
  );
};

export default ProtectedRoute;
