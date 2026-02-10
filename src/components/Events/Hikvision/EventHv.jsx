import { Button, Form, InputGroup, Col, Row, Alert } from "react-bootstrap";
import { FaEye, FaFilter, FaTimes, FaUndo, FaPlus } from "react-icons/fa";
import * as dateUtils from "../../../utils/DateUtils";
import ExcelExport from "../../../utils/ExcelExport";
import useDarkMode from "../../../hooks/useDarkMode";
import DataTableBase from "../../../utils/DataTable";
import ObservationModal from "../ObservationsModal";
import DetailHikvision from "./DetailHikvision";
import * as eventsApi from "../../../api/events";
import RemoveDuplicate from "./RemoveDuplicate";
import { useAuth } from "../../../hooks/useAuth";
import { useState, useEffect } from "react";
import { FaComment } from "react-icons/fa";
import { MdCircle } from "react-icons/md";
import PropTypes from "prop-types";
import EventHvModal from "./EventHvModal";

// Iconos y recursos
import logoDarkHv from "../../../assets/img/hikvision_dark.png";
import logoHikvision from "../../../assets/img/hikvision.png";
import { toast } from "react-toastify";

const EventHv = () => {
  const { hasPermission, currentUser } = useAuth();
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

  // Estados
  const [currentObservation, setCurrentObservation] = useState(null);
  const [toggledClearRows, setToggleClearRows] = useState(false);
  const [showModalDetail, setShowModalDetail] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("new");
  const [selectedRowsId, setSelectedRowsId] = useState([]);
  const [showModalObs, setShowModalObs] = useState(false);
  const [testsCountData, setTestsCountData] = useState(0);
  const [currentDetail, setCurrentDetail] = useState({});
  const [selectedRow, setSelectedRow] = useState("");
  const [eventsData, setEventsData] = useState([]);
  const { darkMode } = useDarkMode();

  //crear evento nuevo

  const [showEventModal, setShowEventModal] = useState(false);

  // Filtros
  const [startDate, setStartDate] = useState(dateUtils.getYesterdayDate());
  const [endDate, setEndDate] = useState(dateUtils.getTomorrowDate());
  const [filterEventType, setFilterEventType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterName, setFilterName] = useState("");

  const [filterZone, setFilterZone] = useState("");
  const [filterSubzone, setFilterSubzone] = useState("");
  const [filterConnectionUser, setFilterConnectionUser] = useState("");

  useEffect(() => {
    handleFetchTestsCount();
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      handleFetchEvents(startDate, endDate);
    }
  }, [startDate, endDate]);

  // Eventos
  const handleFetchEvents = async (startDate, endDate) => {
    try {
      if (new Date(startDate) > new Date(endDate)) {
        alert("La fecha de inicio no puede ser mayor a la fecha final");
        return;
      }

      if (!dateUtils.validateDateRange(startDate, endDate)) {
        alert("El rango de fechas no puede ser mayor a 120 días");
        return;
      }

      const data = await eventsApi.eventsHv(startDate, endDate);
      setEventsData(data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  // Hikvision Count Events distinct name
  const handleFetchTestsCount = async () => {
    try {
      const data = await eventsApi.distinctNameHvCount();
      setTestsCountData(data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  // Funciones
  const handleFilterChange = (filterFunction) => (e) => {
    filterFunction(e.target.value);
    console.log(e.target.value);
  };

  // Funciones de filtro
  const handleEventTypeFilterChange = handleFilterChange(setFilterEventType);
  const handleStatusFilterChange = handleFilterChange(setFilterStatus);
  const handleNameFilterChange = handleFilterChange(setFilterName);

  const handleZoneFilterChange = handleFilterChange(setFilterZone);
  const handleSubzoneFilterChange = handleFilterChange(setFilterSubzone);
  const handleConnectionUserFilterChange = handleFilterChange(
    setFilterConnectionUser
  );

  const filteredEventsData = eventsData.filter((event) => {
    const filterEventTypeLower = filterEventType.toLowerCase();
    const eventTypeLower = event.event_type.toLowerCase();
    const filterStatusLower = filterStatus.toLowerCase();
    const filterNameLower = filterName.toLowerCase();
    const statusLower = event.status.toLowerCase();
    const nameLower = event.store.name.toLowerCase();
    const supervisor = JSON.parse(event.store.supervisor);
    const zoneLower = supervisor.zone.toLowerCase();
    const subzoneLower = supervisor.subzone.toString().toLowerCase();
    const connectionUserLower = supervisor.connection_user.toLowerCase();

    return (
      (filterStatusLower ? statusLower.includes(filterStatusLower) : true) &&
      (filterEventTypeLower
        ? eventTypeLower.includes(filterEventTypeLower)
        : true) &&
      (filterNameLower ? nameLower.includes(filterNameLower) : true) &&
      (filterZone ? zoneLower.includes(filterZone.toLowerCase()) : true) &&
      (filterSubzone
        ? subzoneLower.includes(filterSubzone.toLowerCase())
        : true) &&
      (filterConnectionUser
        ? connectionUserLower.includes(filterConnectionUser.toLowerCase())
        : true)
    );
  });

  // Obtener detalles del evento
  const getEventHvDetails = (row) => {
    setShowModalDetail(true);
    setCurrentDetail(row);
  };

  // Obtener nombre del estado
  const getStatusName = (status) => {
    const statusNames = {
      new: "Nuevo",
      pending: "Pendiente",
      completed: "Completado",
      associated: "Asociado",
    };
    return statusNames[status];
  };

  const getStatusNameStore = (status) => {
    const statusNamesStores = {
      1: "Abierto",
      2: "Inopertivo",
      3: "Cerrado",
    };
    return statusNamesStores[status];
  };

  // Columnas de la tabla
  const columns = [
    {
      name: "Tienda",
      selector: (row) => row.store.name,
      sortable: true,
      minWidth: "150px",
      maxWidth: "200px",
      conditionalCellStyles: [
        {
          when: (row) => row.store?.status === 1,
          style: {
            color: "green",
            fontSize: "11px",
          },
        },
        {
          when: (row) => row.store?.status === 2,
          style: {
            color: "yellow",
            fontSize: "11px",
          },
        },
        {
          when: (row) => row.store?.status === 3,
          style: {
            color: "red",
            fontSize: "11px",
          },
        },
      ],
    },
    {
      name: "Estado de Tienda",
      cell: (row) => getStatusNameStore(row.store.status),
      conditionalCellStyles: [
        { when: (row) => row.store.status === 1, 
          classNames: ["status-open"] 
        },
        {
          when: (row) => row.store.status === 2,
          classNames: ["status-inoperative"],
        },
        {
          when: (row) => row.store.status === 3,
          classNames: ["status-closed"],
        },
        
      ],
      sortable: true,
      minWidth: "80px",
      maxWidth: "150px",
      style: { fontSize: "11px" },
    },
    {
      name: "Evento",
      selector: (row) => row.event_type,
      sortable: true,
      minWidth: "150px",
      maxWidth: "200px",
      style: { fontSize: "11px" },
    },
    {
      name: "Fecha Evento(DVR)",
      selector: (row) => {
        const eventTime = new Date(row.event_time);
        const inboxDate = new Date(row.inbox_date);
        const timeDifference = Math.abs(eventTime - inboxDate) / 1000 / 60;
        const isMatch = timeDifference <= 2;
        const className = isMatch
          ? "text-success bg-success-subtle "
          : "text-danger bg-danger-subtle";
        return (
          <span className={`${className} d-block p-1 rounded-2`}>
            {dateUtils.formatDate(row.event_time)}
          </span>
        );
      },
      sortable: true,
      minWidth: "150px",
      maxWidth: "180px",
      style: { fontSize: "11px" },
    },
    {
      name: "Fecha del correo",
      selector: (row) => dateUtils.formatDate(row.inbox_date),
      sortable: true,
      minWidth: "150px",
      maxWidth: "180px",
      style: { fontSize: "11px" },
    },
    {
      name: "Zona/Subzona",
      selector: (row) => {
        const supervisor = JSON.parse(row.store.supervisor);
        return `${supervisor.zone} [${supervisor.subzone}]`;
      },
      sortable: true,
      style: { fontSize: "11px" },
    },
    {
      name: "Usuario Ezviz/Samsung",
      selector: (row) => {
        const supervisor = JSON.parse(row.store.supervisor);
        return `${supervisor.connection_user}`;
      },
      sortable: true,
      style: { fontSize: "11px" },
    },
    {
      name: "Estado",
      cell: (row) => getStatusName(row.status),
      conditionalCellStyles: [
        { when: (row) => row.status === "new", classNames: ["status-new"] },
        {
          when: (row) => row.status === "pending",
          classNames: ["status-pending"],
        },
        {
          when: (row) => row.status === "completed",
          classNames: ["status-completed"],
        },
        {
          when: (row) => row.status === "associated",
          classNames: ["status-associated"],
        },
      ],
      sortable: true,
      minWidth: "80px",
      maxWidth: "120px",
      style: { fontSize: "11px" },
    },
    {
      name: "",
      cell: (row) => (
        <>
          <a
            href="#!"
            className="me-2 py-1 px-2 bg-secondary-subtle rounded-3"
            onClick={() => handleShowModal(row)}
          >
            <FaComment
              className={row.observations ? "text-warning" : "text-primary"}
            />
          </a>
          <a
            href="#!"
            className="me-2 py-1 px-2 bg-danger-subtle rounded-3"
            onClick={() => getEventHvDetails(row)}
          >
            <FaEye />
          </a>
        </>
      ),
      sortable: true,
      minWidth: "50px",
      maxWidth: "80px",
    },
  ];

  // Funciones de actualización
  const handleStatusChange = (event) => {
    setSelectedStatus(event.target.value);
  };

  // Funciones de selección
  const handleRowSelection = ({ selectedRows }) => {
    setSelectedRowsId(selectedRows.map((row) => row.id));
  };

  // Funciones de actualización
  const handleClearRows = () => {
    setToggleClearRows(!toggledClearRows);
  };

  // Actualizar estado
  const updateStatus = async (status) => {
    try {
      const data = await Promise.all(
        selectedRowsId.map((id) =>
          eventsApi.updateEventHvStatus(id, status, currentUser.id)
        )
      );
      handleFetchEvents(startDate, endDate);
      handleClearRows();
      console.log("Status updated eventhv:", data);
      toast.success("Estado actualizado correctamente");
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Error al actualizar el estado");
    }
  };

  // Observaciones
  const handleShowModal = (row) => {
    setSelectedRow(row);
    setCurrentObservation(row.observations);
    setShowModalObs(true);
  };

  const handleSaveObservation = async (updatedObservation) => {
    if (selectedRow) {
      console.log("Saving observation:", updatedObservation);
      console.log("Selected row ID:", selectedRow.id);
      try {
        await eventsApi.updateAddObservations(
          selectedRow.id,
          updatedObservation
        );
        handleFetchEvents(startDate, endDate);
        setCurrentObservation("");
        handleCloseModalObs();
        //setShowModalObs(false);
      } catch (error) {
        console.error("Error updating observation:", error);
      }
    }
  };

  const handleCloseModalObs = () => {
    setShowModalObs(false);
  };
  const handleCloseModalDetail = () => {
    setShowModalDetail(false);
  };

  // Componente expandido
  const ExpandedComponent = ({ data }) => {
    let attachments = data.attachment;

    if (!attachments || attachments.length === 0 || !attachments === "") {
      return (
        <div className="m-3">
          <Alert variant="warning">
            <p>No hay archivos adjuntos</p>
          </Alert>
        </div>
      );
    }

    attachments = JSON.parse(attachments);

    return (
      <div className="m-3">
        <Alert variant="info">
          <div className="d-flex flex-wrap">
            {Array.isArray(attachments) &&
              attachments.map((file, index) => (
                <div key={index} className="mt-3 p-2">
                  <p>{file.filename}</p>
                  <img
                    src={`${apiBaseUrl}/api/v1/attachments/hv/${file.filename}`}
                    alt={file.filename}
                    width={250}
                  />
                </div>
              ))}
          </div>
        </Alert>
      </div>
    );
  };

  // Exportar a Excel
  const handleExportToExcel = () => {
    const exportData = eventsData.map((control) => ({
      tienda: control.store.name,
      evento: control.event_type,
      camaras: control.camera_name,
      fecha_evento: dateUtils.formatDate(control.event_time),
      fecha_creacion: dateUtils.formatDate(control.created_at),
      estado: getStatusName(control.status),
    }));

    return exportData;
  };

  return (
    <Row className="p-4">
      <Col md={2} className="p-4 mb-4 bg-dark-subtle rounded-3">
        <div>
          <img
            className="mb-3"
            src={darkMode ? logoDarkHv : logoHikvision}
            alt="Hikvision"
            width="120"
          />
        </div>

        <div className="mb-3">
          <MdCircle className="text-success" />
          &nbsp; Connected DVR: {testsCountData}
        </div>

        <hr className="mb-3" />

        <RemoveDuplicate
          onUpdate={() => handleFetchEvents(startDate, endDate)}
        />

        <hr className="mb-3" />

        {/* <Button
          className="w-100 mb-3"
          size="sm"
        >
          <FaPlus className="me-2" />
          Agregar Evento
        </Button> */}

        <Button
          className="w-100 mb-3"
          size="sm"
          onClick={() => setShowEventModal(true)} 
        >
          <FaPlus className="me-2" />
          Agregar Evento
        </Button>
      </Col>

      <Col md={10} className="px-4">
        <Row className="d-flex justify-content-between align-items-center bg-body-tertiary p-3 mb-4 rounded-3">
          <Col md={4}>
            <InputGroup className="my-1">
              <Form.Control
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="Fecha inicial"
              />
              <Form.Control
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="Fecha final"
              />
              <InputGroup.Text>
                {startDate || endDate ? (
                  <FaTimes
                    onClick={() => {
                      setStartDate("");
                      setEndDate("");
                    }}
                  />
                ) : (
                  <FaFilter />
                )}
              </InputGroup.Text>
            </InputGroup>
          </Col>

          <Col md={3}>
            <InputGroup className="my-1">
              <Form.Control
                as="select"
                value={filterStatus}
                onChange={handleStatusFilterChange}
                placeholder="Filter by status"
              >
                <option value="">Estado</option>
                <option value="new">Nuevo</option>
                <option value="pending">Pendiente</option>
                <option value="completed">Completado</option>
                <option value="associated">Asociado</option>
              </Form.Control>
              <InputGroup.Text>
                {filterStatus ? (
                  <FaTimes
                    onClick={() =>
                      handleStatusFilterChange({ target: { value: "" } })
                    }
                  />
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
                value={filterName}
                onChange={handleNameFilterChange}
                placeholder="Tienda"
              />
              <InputGroup.Text>
                {filterName ? (
                  <FaTimes
                    onClick={() =>
                      handleNameFilterChange({ target: { value: "" } })
                    }
                  />
                ) : (
                  <FaFilter />
                )}
              </InputGroup.Text>
            </InputGroup>
          </Col>

          <Col md={2}>
            <ExcelExport data={handleExportToExcel()} fileName="hikvision" />
          </Col>

          {/* Botón de Actualizar Estado */}

          <Col md={3}>
            <InputGroup className="my-1">
              <Form.Control
                as="select"
                value={selectedStatus}
                onChange={handleStatusChange}
              >
                <option value="" disabled>
                  Elegir un Estado
                </option>
                <option value="new">Nuevo</option>
                <option value="pending">Pendiente</option>
                <option value="completed">Completado</option>
                <option value="associated">Asociado</option>
              </Form.Control>
              <Button
                size="sm"
                variant="success"
                onClick={() => updateStatus(selectedStatus)}
                className="ml-2"
                disabled={!hasPermission("update.hikvision")}
              >
                <FaUndo className="me-2" />
                Actualizar
              </Button>
            </InputGroup>
          </Col>

          <Col md={3}>
            <InputGroup className="my-1">
              <Form.Control
                type="text"
                value={filterEventType}
                onChange={handleEventTypeFilterChange}
                placeholder="Evento"
              />
              <InputGroup.Text>
                {filterEventType ? (
                  <FaTimes
                    onClick={() =>
                      handleEventTypeFilterChange({ target: { value: "" } })
                    }
                  />
                ) : (
                  <FaFilter />
                )}
              </InputGroup.Text>
            </InputGroup>
          </Col>

          <Col md={2}>
            <InputGroup className="my-1">
              <Form.Control
                type="text"
                value={filterZone}
                onChange={handleZoneFilterChange}
                placeholder="Zona"
              />
              <InputGroup.Text>
                {filterZone ? (
                  <FaTimes
                    onClick={() =>
                      handleZoneFilterChange({ target: { value: "" } })
                    }
                  />
                ) : (
                  <FaFilter />
                )}
              </InputGroup.Text>
            </InputGroup>
          </Col>

          <Col md={2}>
            <InputGroup className="my-1">
              <Form.Control
                type="text"
                value={filterSubzone}
                onChange={handleSubzoneFilterChange}
                placeholder="Subzona"
              />
              <InputGroup.Text>
                {filterSubzone ? (
                  <FaTimes
                    onClick={() =>
                      handleSubzoneFilterChange({ target: { value: "" } })
                    }
                  />
                ) : (
                  <FaFilter />
                )}
              </InputGroup.Text>
            </InputGroup>
          </Col>

          <Col md={2}>
            <InputGroup className="my-1">
              <Form.Control
                type="text"
                value={filterConnectionUser}
                onChange={handleConnectionUserFilterChange}
                placeholder="Usuario de Conexión"
              />
              <InputGroup.Text>
                {filterConnectionUser ? (
                  <FaTimes
                    onClick={() =>
                      handleConnectionUserFilterChange({
                        target: { value: "" },
                      })
                    }
                  />
                ) : (
                  <FaFilter />
                )}
              </InputGroup.Text>
            </InputGroup>
          </Col>
        </Row>

        <DataTableBase
          columns={columns}
          data={filteredEventsData}
          paginationPerPage={10}
          expandableRowsComponent={ExpandedComponent}
          expandableRows
          selectableRows
          onSelectedRowsChange={handleRowSelection}
          clearSelectedRows={toggledClearRows}
        />
      </Col>

      <ObservationModal
        show={showModalObs}
        handleClose={handleCloseModalObs}
        observation={currentObservation}
        setObservation={setCurrentObservation}
        handleSave={handleSaveObservation}
      />

      <DetailHikvision
        show={showModalDetail}
        handleClose={handleCloseModalDetail}
        detail={currentDetail}
      />

      <EventHvModal
        show={showEventModal}
        onHide={() => setShowEventModal(false)}
        onEventCreated={() => {
          setShowEventModal(false);
          handleFetchEvents(startDate, endDate);
        }}
      />
    </Row>
  );
};

EventHv.propTypes = {
  data: PropTypes.array,
};

export default EventHv;
