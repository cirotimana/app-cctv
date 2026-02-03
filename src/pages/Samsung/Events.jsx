import EventSamsung from "../../components/Events/Samsung/EventSamsung";
import AccessDenied from "../Error/AccessDenied";
import { useAuth } from "../../hooks/useAuth";

const Events = () => {

  const { hasAccessToModule } = useAuth();
  
  if (!hasAccessToModule('samsung')) {
    return <AccessDenied />;
  }

  return <EventSamsung />;
};

export default Events;
