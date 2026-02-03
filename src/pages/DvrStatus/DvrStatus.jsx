import DvrFormModal from "../../components/DvrStatus/DvrFormModal";
import StatusChart from "../../components/DvrStatus/StatusChart";
import withReactContent from "sweetalert2-react-content";
import ExcelExport from "../../utils/ExcelExport";
import DataTableBase from "../../utils/DataTable";
import *  as dvrStatus from "../../api/dvrStatus";
import AccessDenied from "../Error/AccessDenied"
import { useAuth } from "../../hooks/useAuth";
import { useState, useEffect } from "react";
import { MdApps } from "react-icons/md";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import {
  InputGroup,
  Button,
  Alert,
  Form,
  Card,
  Row,
  Col,
} from "react-bootstrap";
import {
  FaUserTie,
  FaFilter,
  FaCircle,
  FaTimes,
  FaTrash,
  FaPlus,
  FaEdit,
} from "react-icons/fa";

const DvrControl = () => {

  const { hasPermission, hasAccessToModule } = useAuth();
  const MySwal = withReactContent(Swal);

  const [selectedDvrStatus, setSelectedDvrStatus] = useState(null);
  const [statusCounts, setStatusCounts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [data, setData] = useState([]);

  // Filtros
  const [filtStatus, setfiltStatus] = useState("true");
  const [filtCompany, setfiltCompany] = useState("");
  const [filtAreaMgr, setfiltAreaMgr] = useState("");
  const [filtSupName, setfiltSupName] = useState("");
  const [filtStore, setfiltStore] = useState("");
  const [filtZone, setfiltZone] = useState("");
  const [filtDvr, setfiltDvr] = useState("");

  useEffect(() => {
    fetchdvrStatus();
    fetchStatusCounts();
  }, []);

  const fetchdvrStatus = async () => {
    try {
      const data = await dvrStatus.getAllDvrStatus();
      const deserializedData = data.map((control) => {
        let supervisorData;
        try {
          supervisorData = JSON.parse(control.store.supervisor);
        } catch (error) {
          console.error("Error parsing supervisor data:", error);
          supervisorData = control.store.supervisor;
        }

        return {
          ...control,
          store: {
            ...control.store,
            supervisor: supervisorData,
          },
        };
      });

      setData(deserializedData);
    } catch (error) {
      console.error("Error fetching DVR controls:", error);
    }
  };

  const fetchStatusCounts = async () => {
    try {
      const data = await dvrStatus.getStatusCounts();
      setStatusCounts(data);
    } catch (error) {
      console.error("Error fetching status counts:", error);
    }
  };

  const handleEditDvrStatus = (dvr) => {
    setSelectedDvrStatus(dvr);
    setShowModal(true);
  };

  const handleSaveDvrStatus = async (dvrStatusData) => {
    try {
      if (selectedDvrStatus) {
        console.log(selectedDvrStatus);
        await dvrStatus.updateDvrStatus(selectedDvrStatus.id, dvrStatusData);
      } else {
        console.log(dvrStatusData);
        await dvrStatus.createDvrStatus(dvrStatusData);
      }
      fetchdvrStatus();
      fetchStatusCounts();
      setShowModal(false);
    } catch (error) {
      console.error("Error saving DVR status:", error);
    }
  };

  const confirmStatusChange = (dvrControl) => {
    MySwal.fire({
      title: "¿Estas seguro?",
      text: `¿Quiere cambiar el estado del DVR?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Si, cambialo",
    }).then((result) => {
      if (result.isConfirmed) {
        handleToggleActive(dvrControl);
        MySwal.fire(
          "Estado Actualizado",
          "Actualizado el estado del DVR",
          "success"
        );
      }
    });
  };

  const handleToggleActive = async (dvrControl) => {
    try {
      const updatedDvrControl = await dvrStatus.updateDvrStatusState(
        dvrControl.id,
        !dvrControl.status
      );
      console.log("updatedDvrControl", updatedDvrControl);
      fetchdvrStatus();
      fetchStatusCounts();
    } catch (error) {
      console.error("Error updating DVR control status:", error);
    }
  };

  const confirmDeleteDvrStatus = (id) => {
    MySwal.fire({
      title: "¿Estas seguro?",
      text: "No podrás revertir esto!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Si, eliminarlo",
    }).then((result) => {
      if (result.isConfirmed) {
        handleDeleteDvrStatus(id);
        MySwal.fire("Eliminado!", "El DVR ha sido eliminado.", "success");
      }
    });
  };

  const handleDeleteDvrStatus = async (id) => {
    try {
      await dvrStatus.deleteDvrStatus(id);
      fetchdvrStatus();
      fetchStatusCounts();
    } catch (error) {
      console.error("Error deleting DVR status:", error);
    }
  };

  const handlefiltStatusChange = (e) => {
    setfiltStatus(e.target.value);
  };

  const handlefiltStoreChange = (e) => {
    setfiltStore(e.target.value);
  };

  const handlefiltCompanyChange = (e) => {
    setfiltCompany(e.target.value);
  };

  const handlefiltDvrChange = (e) => {
    setfiltDvr(e.target.value);
  };

  const handlefiltSupNameChange = (e) => {
    setfiltSupName(e.target.value);
  };

  const handlefiltZoneChange = (e) => {
    setfiltZone(e.target.value);
  };

  const handlefiltAreaMgrChange = (e) => {
    setfiltAreaMgr(e.target.value);
  };

  const filteredDvrStatus = data.filter((control) => {
    const filtAreaMgrLower = filtAreaMgr.toLowerCase();
    const filtSupNameLower = filtSupName.toLowerCase();
    const filtCompanyLower = filtCompany.toLowerCase();
    const filtStatusLower = filtStatus.toLowerCase();
    const filtStoreLower = filtStore.toLowerCase();
    const filtZoneLower = filtZone.toLowerCase();
    const filtDvrLower = filtDvr.toLowerCase();

    // Control data
    const storeNameLower = control.store.name
      ? control.store.name.toLowerCase()
      : "";
    const statusLower = control.status ? "true" : "false";
    const companyLower = control.store.company.name
      ? control.store.company.name.toLowerCase()
      : "";
    const dvrNameLower = control.dvr_name ? control.dvr_name.toLowerCase() : "";

    // Supervisor data
    const supervisorNameLower =
      control.store.supervisor && control.store.supervisor.name
        ? control.store.supervisor.name.toLowerCase()
        : "";
    const supervisorZoneLower =
      control.store.supervisor && control.store.supervisor.zone
        ? control.store.supervisor.zone.toLowerCase()
        : "";
    const supervisorAreaManagerLower =
      control.store.supervisor && control.store.supervisor.area_manager
        ? control.store.supervisor.area_manager.toLowerCase()
        : "";

    return (
      (!filtStatusLower || statusLower.includes(filtStatusLower)) &&
      (!filtStoreLower || storeNameLower.includes(filtStoreLower)) &&
      (!filtCompanyLower || companyLower.includes(filtCompanyLower)) &&
      (!filtDvrLower || dvrNameLower.includes(filtDvrLower)) &&
      (!filtZoneLower || supervisorZoneLower.includes(filtZoneLower)) &&
      (!filtSupNameLower || supervisorNameLower.includes(filtSupNameLower)) &&
      (!filtAreaMgrLower ||
        supervisorAreaManagerLower.includes(filtAreaMgrLower))
    );
  });

  const columns = [
    {
      cell: () => <MdApps style={{ fill: "#43a047" }} />,
      width: "50px",
      style: { marginBottom: "-1px" },
    },
    {
      name: "Ceco",
      selector: (row) => row.store_ceco,
      sortable: true,
      maxWidth: "50px",
      style: { fontSize: "11px" },
    },
    {
      name: "Tienda",
      selector: (row) => row.store.name,
      sortable: true,
      minWidth: "250px",
      style: { fontSize: "11px" },
    },
    {
      name: "Empresa",
      selector: (row) => row.store.company.name,
      sortable: true,
      style: { fontSize: "11px" },
    },
    {
      name: "DVR",
      selector: (row) => row.dvr_name,
      sortable: true,
      style: { fontSize: "11px" },
    },
    {
      name: "Email de Salida",
      selector: (row) => row.notification_email_out,
      sortable: true,
      style: { fontSize: "11px" },
    },
    {
      name: "Conexión Remota",
      selector: (row) => row.remote_connection_tool,
      sortable: true,
      style: { fontSize: "11px" },
    },
    {
      name: "Configurado",
      cell: (row) => (
        <Form.Check
          type="switch"
          id={`is-active-switch-${row.id}`}
          checked={row.status}
          onChange={() => confirmStatusChange(row)}
        />
      ),
      sortable: true,
    },
    {
      name: "Actions",
      cell: (row) => (
        <>
          <Button
            href="#"
            variant="primary"
            size="sm"
            onClick={() => handleEditDvrStatus(row)}
            className="me-2 my-1 py-1 px-2 rounded-circle"
            disabled={!hasPermission(`update.dvrstatus`)}
          >
            <FaEdit />
          </Button>
          <Button
            href="#"
            variant="danger"
            size="sm"
            onClick={() => confirmDeleteDvrStatus(row.id)}
            className="me-2 my-1 py-1 px-2 rounded-circle"
            disabled={!hasPermission(`delete.dvrstatus`)}
          >
            <FaTrash />
          </Button>
        </>
      ),
    },
  ];

  // Componente expandido
  const ExpandedComponent = ({ data }) => {
    let supervisorData = data.store.supervisor;

    console.log("supervisorData", supervisorData);
    if (!supervisorData || supervisorData.length === 0 || !supervisorData) {
      return (
        <div className="m-3">
          <Alert variant="warning">
            <p>No Información del Supervisor</p>
          </Alert>
        </div>
      );
    }

    return (
      <div className="m-3">
        <Alert variant="primary" style={{ width: "350px" }}>
          <div className="d-flex flex-wrap align-items-center">
            <div className="me-4">
              <FaUserTie size={30} />
            </div>
            <div>
              <p className="mb-2">
                <strong>
                  <FaCircle className="me-2" />
                  SUPERVISOR
                </strong>
              </p>
              <p className="mb-1">
                <strong>Nombre:</strong>&nbsp; {supervisorData.name}
              </p>
              <p className="mb-1">
                <strong>Telefono:</strong>&nbsp; {supervisorData.phone}
              </p>
              <p className="mb-1">
                <strong>Zona:</strong>&nbsp; {supervisorData.zone}
              </p>
              <p className="mb-1">
                <strong>Jefe Comercial:</strong>&nbsp;{" "}
                {supervisorData.area_manager}
              </p>
            </div>
          </div>
        </Alert>
      </div>
    );
  };

  // Exportar a Excel
  const handleExportToExcel = () => {
    const exportData = data.map((control) => ({
      ceco: control.store_ceco,
      tienda: control.store.name,
      mmpresa: control.store.company.name,
      dvr_camara: control.dvr_name,
      email_de_entrada: control.notification_email_in,
      email_de_salida: control.notification_email_out,
      conexion_remota: control.remote_connection_tool,
      estado: control.status ? "Activado" : "Desactivado",
      notas: control.notes,
      supervisor: control.store.supervisor.name,
      telefono_sup: control.store.supervisor.phone,
      jefe_comercial: control.store.supervisor.area_manager,
      zona: control.store.supervisor.zone,
      subzona: control.store.supervisor.subzone,
      usuario_ezviz_samsung: control.store.supervisor.connection_user,
    }));

    return exportData;
  };
  
  if (!hasAccessToModule("dvrstatus")) {
    return <AccessDenied />;
  }

  return (
    <Row className="p-4">
      <Col className="px-4 mb-3 bg-dark-subtle rounded-3" md={3}>
        <StatusChart data={statusCounts} />

        <Button
          className="w-100 mb-3"
          size="sm"
          onClick={() => {
            setShowModal(true);
            setSelectedDvrStatus(null);
          }}
          disabled={!hasPermission('create.dvrstatus')}
        >
          <FaPlus className="me-2" />
          Agregar Control DVR
        </Button>
      </Col>

      <Col className="px-4" md={9}>
        <Card className="bg-body-tertiary mb-4">
          <Card.Body>
            <Row>
              <Col md={3}>
                <InputGroup className="my-1">
                  <Form.Control
                    as="select"
                    value={filtStatus}
                    onChange={handlefiltStatusChange}
                    placeholder="Filtrar por estado"
                  >
                    <option value="">Estado</option>
                    <option value="true">Activo</option>
                    <option value="false">Inactivo</option>
                  </Form.Control>
                  <InputGroup.Text>
                    {filtStatus ? (
                      <FaTimes onClick={() => setfiltStatus("")} />
                    ) : (
                      <FaFilter />
                    )}
                  </InputGroup.Text>
                </InputGroup>
              </Col>

              <Col md={3}>
                <InputGroup className="my-1">
                  <Form.Control
                    type="text"
                    value={filtStore}
                    onChange={handlefiltStoreChange}
                    placeholder="Tienda"
                  />
                  <InputGroup.Text>
                    {filtStore ? (
                      <FaTimes onClick={() => setfiltStore("")} />
                    ) : (
                      <FaFilter />
                    )}
                  </InputGroup.Text>
                </InputGroup>
              </Col>

              <Col md={3}>
                <InputGroup className="my-1">
                  <Form.Control
                    type="text"
                    value={filtCompany}
                    onChange={handlefiltCompanyChange}
                    placeholder="Empresa"
                  />
                  <InputGroup.Text>
                    {filtCompany ? (
                      <FaTimes onClick={() => setfiltCompany("")} />
                    ) : (
                      <FaFilter />
                    )}
                  </InputGroup.Text>
                </InputGroup>
              </Col>

              <Col md={3}>
                <InputGroup className="my-1">
                  <Form.Control
                    type="text"
                    value={filtDvr}
                    onChange={handlefiltDvrChange}
                    placeholder="DVR (Marca)"
                  />
                  <InputGroup.Text>
                    {filtDvr ? (
                      <FaTimes onClick={() => setfiltDvr("")} />
                    ) : (
                      <FaFilter />
                    )}
                  </InputGroup.Text>
                </InputGroup>
              </Col>

              <Col md={3}>
                <InputGroup className="my-1">
                  <Form.Control
                    type="text"
                    value={filtSupName}
                    onChange={handlefiltSupNameChange}
                    placeholder="Supervisor"
                  />
                  <InputGroup.Text>
                    {filtSupName ? (
                      <FaTimes onClick={() => setfiltSupName("")} />
                    ) : (
                      <FaFilter />
                    )}
                  </InputGroup.Text>
                </InputGroup>
              </Col>

              <Col md={3}>
                <InputGroup className="my-1">
                  <Form.Control
                    type="text"
                    value={filtZone}
                    onChange={handlefiltZoneChange}
                    placeholder="Zona"
                  />
                  <InputGroup.Text>
                    {filtZone ? (
                      <FaTimes onClick={() => setfiltZone("")} />
                    ) : (
                      <FaFilter />
                    )}
                  </InputGroup.Text>
                </InputGroup>
              </Col>

              <Col md={3}>
                <InputGroup className="my-1">
                  <Form.Control
                    type="text"
                    value={filtAreaMgr}
                    onChange={handlefiltAreaMgrChange}
                    placeholder="Jefe Comercial"
                  />
                  <InputGroup.Text>
                    {filtAreaMgr ? (
                      <FaTimes onClick={() => setfiltAreaMgr("")} />
                    ) : (
                      <FaFilter />
                    )}
                  </InputGroup.Text>
                </InputGroup>
              </Col>

              <Col md={3}>
                <div className="my-1">
                  <ExcelExport
                    data={handleExportToExcel()}
                    fileName="dvr_controls"
                  />
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
        <DataTableBase
          columns={columns}
          data={filteredDvrStatus}
          expandableRowsComponent={ExpandedComponent}
          expandableRows
        />
      </Col>

      <DvrFormModal
        show={showModal}
        onHide={() => setShowModal(false)}
        initialData={selectedDvrStatus}
        onSubmit={handleSaveDvrStatus}
      />
    </Row>
  );
};

DvrControl.propTypes = {
  data: PropTypes.array,
};

export default DvrControl;
