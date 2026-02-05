import DataTable, { createTheme } from "react-data-table-component";
import { IoIosArrowDown } from "react-icons/io";
import LoaderDataTable from "./LoaderDataTable";
import useDarkMode from "../hooks/useDarkMode";
import { useEffect, useState } from "react";

const DataTableBase = (props) => {
  const { darkMode } = useDarkMode();
  const sortIcon = <IoIosArrowDown />;
  const [pending, setPending] = useState(true);

  createTheme(
    "myDarkTheme",
    {
      text: {
        primary: "#ffffff",
        secondary: "#d3d3d3",
      },
      background: {
        default: "#2b2d3",
      },
      context: {
        background: "#cb4b16",
        text: "#FFFFFF",
      },
      divider: {
        default: "#073642",
      },
      action: {
        button: "rgba(0,0,0,.54)",
        hover: "rgba(0,0,0,.08)",
        disabled: "rgba(0,0,0,.12)",
      },
      highlightOnHover: {
        default: "#21242b",
        text: "rgba(255,255,255,0.87)",
      },
      header: {
        background: darkMode ? "#2b2d3" : "#f1f1f1",
      },
    },
    "dark"
  );

  const customStyles = {
    rows: {
      style: {
        fontSize: "10px",
      },
    },
    headCells: {
      style: {
        fontSize: "12px",
        backgroundColor: darkMode ? "#323949" : "#f1f1f1",
      },
    },
    cells: {
      style: {
        fontSize: "11px",
      },
    },
  };

  const paginationComponentOptions = {
    rowsPerPageText: "Filas por página",
    rangeSeparatorText: "de",
    selectAllRowsItem: true,
    selectAllRowsItemText: "Todos",
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setPending(false);
    }, 1000);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <DataTable
      sortIcon={sortIcon}
      highlightOnHover
      pointerOnHover
      responsive
      progressPending={pending}
      progressComponent={<LoaderDataTable />}
      pagination
      paginationComponentOptions={paginationComponentOptions}
      paginationRowsPerPageOptions={[5, 10, 20, 50, 100]}
      theme={darkMode ? "myDarkTheme" : "default"}
      noDataComponent={
        <div className="p-4 text-center text-muted">
          No se encontró información
        </div>
      }
      {...props}
      customStyles={customStyles}
    />
  );
};

export default DataTableBase;
