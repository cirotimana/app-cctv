import EventHv from "../../components/Events/Hikvision/EventHv";
import AccessDenied from "../Error/AccessDenied";
import { useAuth } from "../../hooks/useAuth";

const Events = () => {

  const { hasAccessToModule } = useAuth();

  if (!hasAccessToModule('hikvision')) 
    return <AccessDenied />;

  return <EventHv />;
};

export default Events;
