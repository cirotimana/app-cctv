import axios from "./axios";

// Crear un tipo de incidente
export const createIncidentType = async (incidentTypeData) => {
    const { data } = await axios.post('/incident-types', incidentTypeData);
    return data;
  };
  
  // Obtener todos los tipos de incidentes
  export const getAllIncidentTypes = async () => {
    const { data } = await axios.get('/incident-types');
    return data;
  };
  
  // Obtener un tipo de incidente por ID
  export const getIncidentType = async (id) => {
    const { data } = await axios.get(`/incident-types/${id}`);
    return data;
  };
  
  // Actualizar un tipo de incidente por ID
  export const updateIncidentType = async (id, incidentTypeData) => {
    const { data } = await axios.put(`/incident-types/${id}`, incidentTypeData);
    return data;
  };
  
  // Eliminar un tipo de incidente por ID
  export const deleteIncidentType = async (id) => {
    const { data } = await axios.delete(`/incident-types/${id}`);
    return data;
  };
  