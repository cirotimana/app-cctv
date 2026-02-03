import axios from "./axios";

// Crear un nuevo DvrStatus
export const createDvrStatus = async (dvrStatusData) => {
  const { data } = await axios.post('dvr-status', dvrStatusData);
  return data;
};

// Actualizar un DvrStatus por ID
export const updateDvrStatus = async (id, dvrStatusData) => {
  const { data } = await axios.put(`dvr-status/${id}`, dvrStatusData);
  return data;
};

// Actualizar el estado de un DvrStatus
export const updateDvrStatusState = async (id, status) => {
  const { data } = await axios.patch(`dvr-status/${id}/status`, { status });
  return data;
};

// Obtener todos los DvrStatus
export const getAllDvrStatus = async () => {
  const { data } = await axios.get('dvr-status');
  return data;
};

// Obtener un DvrStatus por ID
export const getDvrStatus = async (id) => {
  const { data } = await axios.get(`dvr-status/${id}`);
  return data;
};

// Eliminar un DvrStatus por ID
export const deleteDvrStatus = async (id) => {
  const { data } = await axios.delete(`dvr-status/${id}`);
  return data;
};

// Obtener el estado de los DvrStatus
export const getStatusCounts = async () => {
  const { data } = await axios.get('dvr-status/status/counts');
  return data;
};

