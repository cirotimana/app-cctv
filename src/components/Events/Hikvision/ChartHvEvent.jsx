import { eventsHvDataChart } from "../../../api/events";
import  useDarkMode from "../../../hooks/useDarkMode";
import { useState, useEffect } from "react";
import { Card } from "react-bootstrap";
import Chart from "react-apexcharts";

const ChartHvEvent = () => {
  const { darkMode } = useDarkMode();

  const getOptions = (darkMode) => {
    const background = darkMode ? "#323949" : "#fff";
    const mode = darkMode ? "dark" : "light";
    const color = darkMode ? "#fff" : "#000";

    return {
      chart: {
        id: "basic-bar",
        stacked: true,
        toolbar: {
          show: true,
        },
        background,
      },
      xaxis: {
        categories: [],
        labels: {
          rotate: -90,
        },
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              position: "bottom",
              offsetX: -10,
              offsetY: 0,
            },
          },
        },
      ],
      plotOptions: {
        bar: {
          horizontal: false,
          dataLabels: {
            total: {
              enabled: true,
              style: {
                color: color,
              },
            },
          },
        },
      },
      grid: {
        borderColor: darkMode ? "#404b4f" : "#e0e0e0",
      },
      theme: {
        mode,
        palette: "palette3",
        monochrome: {
          enabled: false,
          color: "#255aee",
          shadeTo: "dark",
          shadeIntensity: 0.65,
        },
      },
      legend: {
        position: "top",
      },
      title: {
        text: "Analysis of Events",
        align: "left",
      },
      subtitle: {
        text: "Hikvision Events for the last 30 days",
        align: "left",
      },
    };
  };

  const [state, setState] = useState({
    options: getOptions(darkMode[0]),
    series: [],
  });

  useEffect(() => {
    const fetchData = async () => {
      const newOptions = getOptions(darkMode);
      const data = await eventsHvDataChart();
      const categories = [...new Set(data.map((item) => item.store_name))];
      const eventTypes = [...new Set(data.map((item) => item.event_type))];

      const series = eventTypes.map((type) => {
        return {
          name: type,
          data: categories.map((category) => {
            const item = data.find(
              (item) =>
                item.store_name === category && item.event_type === type
            );
            return item ? Number(item.event_count) : 0;
          }),
        };
      });

      setState((prevState) => ({
        ...prevState,
        options: {
          ...newOptions,
          xaxis: {
            ...newOptions.xaxis,
            categories,
          },
        },
        series,
      }));
    };

    fetchData();
  }, [darkMode]);

  return (
    <>
      <Card className="shadow">
        <Card.Body>
          <Card.Text>Eventos Hikvision</Card.Text>
          <Chart className="text-uppercase" options={state.options} series={state.series} type="bar" height={400} />
        </Card.Body>
      </Card>
    </>
  );
};

export default ChartHvEvent;