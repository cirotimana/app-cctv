import { FaEdit, FaTrash, FaFilter, FaTimes, FaPlus } from "react-icons/fa";
import { Button, Col, Row, Card, Form, InputGroup } from "react-bootstrap";
import UploadStore from "../../components/Store/UploadStore";
import StoreChart from "../../components/Store/StatusChart";
import StoreModal from "../../components/Store/StoreModal";
import withReactContent from "sweetalert2-react-content";
import AccessDenied from "../Error/AccessDenied";
import DataTableBase from "../../utils/DataTable";
import ExcelExport from "../../utils/ExcelExport";
import { useAuth } from "../../hooks/useAuth";
import { useEffect, useState } from "react";
import * as storeApi from "../../api/store";
import { MdApps } from "react-icons/md";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const Store = () => {
  const { hasPermission, hasAccessToModule } = useAuth();
  const MySwal = withReactContent(Swal);

  const [stores, setSrores] = useState([]);
  const [statusCounts, setStatusCounts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);

  // Filtros
  const [filtCompany, setfiltCompany] = useState("");
  const [filtAreaMgr, setfiltAreaMgr] = useState("");
  const [filtSupName, setfiltSupName] = useState("");
  const [filtStore, setfiltStore] = useState("");
  const [filtZone, setfiltZone] = useState("");

  const fetchData = async () => {
    const data = await storeApi.getAllStores();

    const deserializedData = data.map((control) => ({
      ...control,
      supervisor: JSON.parse(control.supervisor),
    }));
    setSrores(deserializedData);
  };

  const fetchStatusCounts = async () => {
    const data = await storeApi.getStoreStatusCounts();
    setStatusCounts(data);
  };

  useEffect(() => {
    fetchData();
    fetchStatusCounts();
  }, []);

  const handleDeleteStore = async (id) => {
    try {
      await storeApi.deleteStore(id);
      setSrores(stores.filter((s) => s.id !== id));
      fetchStatusCounts();
    } catch (error) {
      console.error("Error eliminando tienda:", error);
    }
  };

  const confirmDeleteStore = (id) => {
    MySwal.fire({
      title: "¿Estás seguro?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    }).then((result) => {
      if (result.isConfirmed) {
        handleDeleteStore(id);
        MySwal.fire("Eliminado!", "La tienda ha sido eliminada.", "success");
      }
    });
  };

  const handleCreateOrUpdate = async (data) => {
    try {
      if (selectedStore) {
        const updatedStore = await storeApi.updateStore(selectedStore.id, data);
        toast.success("Tienda actualizada correctamente!");
        console.log("updatedStore", updatedStore);
        fetchData();
      } else {
        const newStore = await storeApi.createStore(data);
        toast.success("Tienda creada correctamente!");
        fetchData();
        console.log("newStore", newStore);
      }
      setShowModal(false);
      setSelectedStore(null);
      fetchStatusCounts();
    } catch (error) {
      console.error("Error guardando tienda:", error);
    }
  };

  const handleEditStore = (store) => {
    setSelectedStore(store);
    setShowModal(true);
  };

  const columns = [
    {
      cell: () => <MdApps style={{ fill: "#43a047" }} />,
      width: "50px",
      style: { marginBottom: "-1px" },
    },
    {
      name: "Ceco",
      selector: (row) => row.ceco,
      sortable: true,
      maxWidth: "50px",
      style: { fontSize: "11px" },
    },
    {
      name: "Tienda",
      selector: (row) => row.name,
      sortable: true,
      minWidth: "250px",
      style: { fontSize: "11px" },
    },
    {
      name: "Empresa",
      selector: (row) => row.company.name,
      sortable: true,
      style: { fontSize: "11px" },
    },
    {
      name: "Zona",
      selector: (row) => row.supervisor.zone,
      sortable: true,
    },
    {
      name: "Supervisor",
      selector: (row) => row.supervisor.name,
      sortable: true,
      style: { fontSize: "11px" },
    },

    {
      name: "Jefe Comercial",
      selector: (row) => row.supervisor.area_manager,
      sortable: true,
    },
    {
      name: "Status",
      cell: (row) => (
        <div>
          <span
            className={`badge ${
              row.status === 1
                ? "bg-success"
                : row.status === 2
                ? "bg-warning"
                : "bg-secondary"
            }`}
          >
            {row.status === 1
              ? "Operativo"
              : row.status === 2
              ? "Inoperativo"
              : "Cerrado"}
          </span>
        </div>
      ),
    },
    {
      name: "Actions",
      cell: (row) => (
        <>
          <Button
            href="#"
            variant="primary"
            size="sm"
            onClick={() => handleEditStore(row)}
            className="me-2 my-1 py-1 px-2 rounded-circle"
            disabled={!hasPermission('update.store')}
          >
            <FaEdit />
          </Button>
          <Button
            href="#"
            variant="danger"
            size="sm"
            onClick={() => confirmDeleteStore(row.id)}
            className="me-2 my-1 py-1 px-2 rounded-circle"
            disabled={!hasPermission('delete.store')}
          >
            <FaTrash />
          </Button>
        </>
      ),
    },
  ];

  const handleExportToExcel = () => {
    const data = stores.map((store) => ({
      ceco: store.ceco,
      tienda: store.name,
      empresa: store.company.name,
      zona: store.supervisor.zone,
      supervisor: store.supervisor.name,
      jefe_comercial: store.supervisor.area_manager,
      telefono_sup: store.supervisor.phone,
      subzona: store.supervisor.subzone,
      usuario_ezviz_samsung: store.supervisor.connection_user,
      status:
        store.status === 1
          ? "Operativo"
          : store.status === 2
          ? "Inoperativo"
          : "Cerrado",
    }));

    return data;
  };

  const handlefiltStoreChange = (e) => {
    setfiltStore(e.target.value);
  };

  const handlefiltCompanyChange = (e) => {
    setfiltCompany(e.target.value);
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

  const handleUploadSuccess = () => {
    fetchData();
    fetchStatusCounts();
  };

  const filteredStores = stores.filter((control) => {
    const filtAreaMgrLower = filtAreaMgr.toLowerCase();
    const filtSupNameLower = filtSupName.toLowerCase();
    const filtCompanyLower = filtCompany.toLowerCase();
    const filtStoreLower = filtStore.toLowerCase();
    const filtZoneLower = filtZone.toLowerCase();

    const storeNameLower = control.name ? control.name.toLowerCase() : "";
    const companyLower = control.company.name
      ? control.company.name.toLowerCase()
      : "";

    const supervisorNameLower =
      control.supervisor && control.supervisor.name
        ? control.supervisor.name.toLowerCase()
        : "";
    const supervisorZoneLower =
      control.supervisor && control.supervisor.zone
        ? control.supervisor.zone.toLowerCase()
        : "";
    const supervisorAreaManagerLower =
      control.supervisor && control.supervisor.area_manager
        ? control.supervisor.area_manager.toLowerCase()
        : "";

    return (
      (!filtStoreLower || storeNameLower.includes(filtStoreLower)) &&
      (!filtCompanyLower || companyLower.includes(filtCompanyLower)) &&
      (!filtZoneLower || supervisorZoneLower.includes(filtZoneLower)) &&
      (!filtSupNameLower || supervisorNameLower.includes(filtSupNameLower)) &&
      (!filtAreaMgrLower ||
        supervisorAreaManagerLower.includes(filtAreaMgrLower))
    );
  });

  if (!hasAccessToModule("store")) {
    return <AccessDenied />;
  }

  return (
    <Row className="p-4">
      <Col className="px-4 mb-3 bg-dark-subtle rounded-3" md={3}>
        <StoreChart data={statusCounts} />
        <Button
          className="w-100 mb-3"
          size="sm"
          onClick={() => {
            setShowModal(true);
          }}
          disabled={!hasPermission("create.store")}
        >
          <FaPlus className="me-2" />
          Agregar Tienda
        </Button>
        <UploadStore onUploadSuccess={handleUploadSuccess} />
      </Col>
      <Col className="px-4" md={9}>
        <Card className="bg-body-tertiary mb-4">
          <Card.Body>
            <Card.Title>
              <p className="d-flex align-items-center">
                <MdApps className="me-2" />
                Tiendas
              </p>
            </Card.Title>
            <Row>
              <Col md={4}>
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

              <Col md={4}>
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

              <Col md={4}>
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

              <Col md={4}>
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

              <Col md={4}>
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

              <Col md={4}>
                <div className="my-1">
                  <ExcelExport data={handleExportToExcel()} fileName="stores" />
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
        <DataTableBase columns={columns} data={filteredStores} />
      </Col>
      <StoreModal
        show={showModal}
        onHide={() => {
          setShowModal(false);
          setSelectedStore(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initialData={selectedStore}
      />
    </Row>
  );
};

export default Store;
