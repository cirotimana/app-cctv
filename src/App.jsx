import { AuthProvider } from "./contexts/AuthContext";
import { BrowserRouter } from "react-router-dom";
import Layout from "./layout/Layout";
import AutoLogout from "./components/Logout/AutoLogout";

//Styles
import "bootstrap/dist/css/bootstrap.min.css";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AutoLogout/>
        <Layout />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
