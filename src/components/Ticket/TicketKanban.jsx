import { getKanban, updateTicketStatus } from "../../api/ticket";
import { useEffect, useState, useCallback } from "react";
import { HTML5Backend } from "react-dnd-html5-backend";
import { useAuth } from "../../hooks/useAuth";
import TicketColumn from "./TicketColumn";
import { DndProvider } from "react-dnd";
import { Row } from "react-bootstrap";

const TicketKanban = () => {
  const { currentUser } = useAuth();

  const statusColors = {
    pending: "warning",
    inProgress: "primary",
    completed: "success",
    closed: "dark",
  };

  const [tickets, setTickets] = useState({
    pending: [],
    inProgress: [],
    completed: [],
    closed: [],
  });

  const fetchData = useCallback(async () => {
    if (!currentUser || !currentUser.id) {
      console.warn("No se encontró un usuario válido para obtener los datos del Kanban.");
      return;
    }
  
    try {
      const response = await getKanban(currentUser.id);
      if (response) {
        setTickets(response);
      } else {
        console.warn("La respuesta del Kanban está vacía.");
      }
    } catch (error) {
      console.error("Error fetching Kanban data:", error);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchData();
  }, [currentUser.id, fetchData]);

  const handleDrop = async (ticket, newStatus) => {
    const statusMapping = {
      pending: 1,
      inProgress: 2,
      completed: 3,
      closed: 4,
    };

    try {
      const statusId = statusMapping[newStatus];
      await updateTicketStatus(ticket.id, { status_id: statusId });
      fetchData();
    } catch (error) {
      console.error("Error updating ticket status:", error);
    }
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <Row>
        {Object.entries(tickets).map(([status, items]) => (
          <TicketColumn
            key={status}
            status={status}
            // items={items}
            items={items.map((ticket) => ({
              ...ticket,
              status: ticket.status.description, 
            }))}
            handleDrop={handleDrop}
            statusColors={statusColors}
          />
        ))}
      </Row>
    </DndProvider>
  );
};

export default TicketKanban;
