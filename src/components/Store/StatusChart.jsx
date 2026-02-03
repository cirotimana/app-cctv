import { FaCheck, FaTimes, FaMinus } from "react-icons/fa";
import { GrConfigure } from "react-icons/gr";
import { useState, useEffect } from "react";
import Chart from "react-apexcharts";
import PropTypes from "prop-types";

const StatusChart = ({ data }) => {
  const [loading, setLoading] = useState(true);
  const [statusCounts, setStatusCounts] = useState({
    operative: 0,
    inoperative: 0,
    closed: 0,
  });

  useEffect(() => {
    if (data && data.length > 0) {
      const counts = {
        operative: Number(
          data.find((s) => s.status === 1)?.totalstores || 0
        ),
        inoperative: Number(
          data.find((s) => s.status === 2)?.totalstores || 0
        ),
        closed: Number(data.find((s) => s.status === 3)?.totalstores || 0),
      };
      setStatusCounts(counts);
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, [data]);

  // Pie chart options
  const chartOptions = {
    series: [
      statusCounts.operative,
      statusCounts.inoperative,
      statusCounts.closed,
    ],
    options: {
      labels: ["Operativo", "Inoperativo", "Cerrado"],
      legend: {
        show: true,
        position: "bottom",
      },
      theme: {
        palette: "palette3",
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
        Estado de Tiendas
      </p>

      {data.length > 0 ? (
        <>
          <Chart
            options={chartOptions.options}
            series={chartOptions.series}
            type="donut"
          />
          <div>
            <table className="my-4 table table-striped">
              <tbody>
                <tr>
                  <td>
                    <FaCheck className="text-success me-2" />
                    Operativo
                  </td>
                  <td>{statusCounts.operative}</td>
                </tr>
                <tr>
                  <td>
                    <FaMinus className="text-warning me-2" />
                    Inoperativo
                  </td>
                  <td>{statusCounts.inoperative}</td>
                </tr>
                <tr>
                  <td>
                    <FaTimes className="text-danger me-2" />
                    Cerrado
                  </td>

                  <td>{statusCounts.closed}</td>
                </tr>
              </tbody>
            </table>
            <hr />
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
      status: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
        .isRequired,
      totalstores: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
        .isRequired,
    })
  ).isRequired,
};

export default StatusChart;
