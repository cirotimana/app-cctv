import ChartSamsungEvent from "../../components/Events/Samsung/ChartSamsungEvent";
import CardEventSamsung from "../../components/Events/Samsung/CardEventSamsung";
import ChartHvEvent from "../../components/Events/Hikvision/ChartHvEvent";
import CardEventHv from "../../components/Events/Hikvision/CardEventHv";
import AccessDenied from "../Error/AccessDenied";
import { useAuth } from "../../hooks/useAuth";
import { Row, Col } from "react-bootstrap";

const Dashboard = () => {
  const { hasAccessToModule } = useAuth();

  if (!hasAccessToModule("dashboard")) {
    return <AccessDenied />;
  }

  return (
    <>
      <Row className="my-3 mx-2">
        <Col lg={6}>
          <CardEventHv />
        </Col>
        <Col lg={6}>
          <CardEventSamsung />
        </Col>
      </Row>
      <Row className="my-3 mx-2">
        <Col lg={6} className="mb-3">
          <ChartHvEvent />
        </Col>
        <Col lg={6}>
          <ChartSamsungEvent className="mb-3" />
        </Col>
      </Row>
    </>
  );
};

export default Dashboard;
