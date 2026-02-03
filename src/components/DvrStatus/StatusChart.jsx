import { FaCheck, FaTimes } from "react-icons/fa";
import { GrConfigure } from "react-icons/gr";
import { useState, useEffect } from "react";
import Chart from "react-apexcharts";
import PropTypes from "prop-types";

const StatusChart = ({ data }) => {
  const [loading, setLoading] = useState(true);
  const [statusCounts, setStatusCounts] = useState({
    active: 0,
    inactive: 0,
    total: 0,
  });

  useEffect(() => {
    if (data && data.length > 0) {
      const counts = {
        active: Number(data[0].active || 0),
        inactive: Number(data[0].inactive || 0),
        total: Number(data[0].total || 0),
      };
      setStatusCounts(counts);
      setLoading(false);
    }
  }, [data]);

  // Pie chart options
  const chartOptions = {
    series: [statusCounts.active, statusCounts.inactive],
    options: {
      labels: ["Active", "Inactive"],
      legend: {
        show: true,
        position: "bottom",
      },
      theme: {
        palette: "palette5",
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 300,
            },
            legend: {
              position: "bottom",
            },
          },
        },
      ],
      dataLabels: {
        formatter: function (val) {
          return Math.round(val) + "%";
        },
      },
    },
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="my-3">
      <p className="bg-body-tertiary px-2 py-1 rounded-3">
        <GrConfigure className="me-2" />
        Estado de configuraciones
      </p>

      {data.length > 0 ? (
        <>
          <Chart
            options={chartOptions.options}
            series={chartOptions.series}
            type="pie"
          />
          <div>
            <table className="my-4 table table-striped">
              <tbody>
                <tr>
                  <td>
                    <FaCheck className="text-success me-2" />
                    Activos
                  </td>
                  <td>{statusCounts.active}</td>
                </tr>
                <tr>
                  <td>
                    <FaTimes className="text-danger me-2" />
                    Inactivos
                  </td>
                  <td>{statusCounts.inactive}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div>No data available</div>
      )}
    </div>
  );
};

StatusChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      active: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
        .isRequired,
      inactive: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
        .isRequired,
      total: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
        .isRequired,
    })
  ).isRequired,
};

export default StatusChart;
