import axios from './axios';

// Crear una prioridad
export const createPriority = async (priorityData) => {
    const { data } = await axios.post('/priorities', priorityData);
    return data;
  };
  
  // Obtener todas las prioridades
  export const getAllPriorities = async () => {
    const { data } = await axios.get('/priorities');
    return data;
  };
  
  // Obtener una prioridad por ID
  export const getPriority = async (id) => {
    const { data } = await axios.get(`/priorities/${id}`);
    return data;
  };
  
  // Actualizar una prioridad por ID
  export const updatePriority = async (id, priorityData) => {
    const { data } = await axios.put(`/priorities/${id}`, priorityData);
    return data;
  };
  
  // Eliminar una prioridad por ID
  export const deletePriority = async (id) => {
    const { data } = await axios.delete(`/priorities/${id}`);
    return data;
  };
  