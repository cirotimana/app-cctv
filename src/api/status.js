import axios from "./axios";

// Crear un estado
export const createStatus = async (statusData) => {
  const { data } = await axios.post("/statuses", statusData);
  return data;
};

// Obtener todos los estados
export const getAllStatuses = async () => {
  const { data } = await axios.get("/statuses");
  return data;
};

// Obtener un estado por ID
export const getStatus = async (id) => {
  const { data } = await axios.get(`/statuses/${id}`);
  return data;
};

// Actualizar un estado por ID
export const updateStatus = async (id, statusData) => {
  const { data } = await axios.put(`/statuses/${id}`, statusData);
  return data;
};

// Eliminar un estado por ID
export const deleteStatus = async (id) => {
  const { data } = await axios.delete(`/statuses/${id}`);
  return data;
};

