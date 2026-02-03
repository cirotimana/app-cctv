import axios from './axios';

// Crear una conclusión
export const createConclusion = async (conclusionData) => {
    const { data } = await axios.post('/conclusions', conclusionData);
    return data;
  };
  
  // Obtener todas las conclusiones
  export const getAllConclusions = async () => {
    const { data } = await axios.get('/conclusions');
    return data;
  };
  
  // Obtener una conclusión por ID
  export const getConclusion = async (id) => {
    const { data } = await axios.get(`/conclusions/${id}`);
    return data;
  };
  
  // Actualizar una conclusión por ID
  export const updateConclusion = async (id, conclusionData) => {
    const { data } = await axios.put(`/conclusions/${id}`, conclusionData);
    return data;
  };
  
  // Eliminar una conclusión por ID
  export const deleteConclusion = async (id) => {
    const { data } = await axios.delete(`/conclusions/${id}`);
    return data;
  };
  