import axios from "./axios";

// Crear un ticket
export const createTicket = async (ticketData) => {
  const { data } = await axios.post("/tickets", ticketData);
  return data;
};

// Obtener todos los tickets
export const getAllTickets = async () => {
  const { data } = await axios.get("/tickets");
  return data;
};

// Obtener un ticket por ID
export const getTicket = async (id) => {
  const { data } = await axios.get(`/tickets/${id}`);
  return data;
};

// Actualizar un ticket por ID
export const updateTicket = async (id, ticketData) => {
  const { data } = await axios.put(`/tickets/${id}`, ticketData);
  return data;
};


// Eliminar un ticket por ID
export const deleteTicket = async (id) => {
  const { data } = await axios.delete(`/tickets/${id}`);
  return data;
};

// Actualizar el estado de un ticket
export const updateTicketStatus = async (ticketId, statusData) => {
  const response = await axios.put(`/tickets/${ticketId}/status`, statusData);
  return response.data;
};

// Obtener interacciones de un ticket
export const getInteractions = async (ticketId) => {
  const { data } = await axios.get(`/tickets/${ticketId}/interactions`);
  return data;
};

// Obtener todas las interacciones
export const getAllInteractions = async () => {
  const { data } = await axios.get("/interactions");
  return data;
};


export const addInteraction = async (ticketId, interactionPayload) => {
  try {
    const { data } = await axios.post(`/tickets/${ticketId}/interactions`, interactionPayload);
    return data;
  } catch (error) {
    console.error("Error adding interaction:", error);
    throw error;
  }
};

export const deleteInteraction = async (interactionId) => {
  const { data } = await axios.delete(`/interactions/${interactionId}`);
  return data;
}

export const updateInteraction = async (interactionId, interactionData) => {
  const { data } = await axios.put(`/interactions/${interactionId}`, interactionData);
  return data;
};

export const uploadDocument = async (ticketId, file) => {
  const formData = new FormData();
  formData.append("file", file); 

  try {
    const { data } = await axios.post(`/tickets/${ticketId}/upload`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return data;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw error;
  }
};

export const listAttachments = async (ticketId) => {
  const { data } = await axios.get(`/tickets/${ticketId}/attachments`);
  return data;
};

export const downloadAttachment = async (ticketId, filename) => {
  const { data } = await axios.get(`/tickets/${ticketId}/attachments/${filename}`);
  // El backend ahora devuelve {url: presignedUrl} en lugar de redirigir
  if (data.url) {
    window.open(data.url, '_blank');
  }
  return data;
};


// Dashboard
export const getDashboard = async () => {
  const { data } = await axios.get("/helpdesk/dashboard");
  return data;
};

// Kanban
export const getKanban = async (userId) => {
  try {
    const response = await axios.get(`/helpdesk/kanban/${userId}`);
    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      console.warn("Kanban data not found for user:", userId);
      return null; 
    }
    console.error("Error getting kanban:", error);
    throw error;
  }
};

export const generateTicketCode = async () => {
  try {
    const response = await axios.get('/ticket/generate-code');
    console.log("data desde api de nuevo ticket", response.data);
    return response.data;

  } catch (error) {
    console.error('Error generating ticket code:', error);
    throw error;
  }
}

export const updateTicketCode = async (ticketId, updateData) => {
  try {
    const response = await axios.put(`/tickets/${ticketId}/code`, updateData);
    return response.data;
  } catch (error) {
    console.error('Error updating ticket:', error);
    throw error;
  }
};
