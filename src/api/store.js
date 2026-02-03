import axios from "./axios";

// Obtener todas las tiendas
export const getAllStores = async () => {
  const { data } = await axios.get("/stores");
  return data;
};

// Obtener una tienda por ID
export const getStore = async (id) => {
  const { data } = await axios.get(`/stores/${id}`);
  return data;
};

// Eliminar una tienda por ID
export const deleteStore = async (id) => {
  const { data } = await axios.delete(`/stores/${id}`);
  return data;
};

// actualizar una tienda por ID

export const updateStore = async (id, storeData) => {
  const { data } = await axios.put(`/stores/${id}`, storeData);
  return data;
};

// Obtener la cantidad de tiendas por estado
export const getStoreStatusCounts = async () => {
  const { data } = await axios.get("/store/counts");
  return data;
};

// Upload a file
export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  console.log(formData);
  const { data } = await axios.post("store/upload", formData);

  console.log(data);
  return data;
};

// Crear una tienda
export const createStore = async (storeData) => {
  const { data } = await axios.post("/stores", storeData);
  return data;
};



