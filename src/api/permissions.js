import axios from "./axios";

export const createPermission = async (permissionData) => {
  const { data } = await axios.post("permissions", permissionData);
  return data;
}

export const updatePermission = async (id, permissionData) => {
  const { data } = await axios.put(`permissions/${id}`, permissionData);
  return data;
}

export const getAllPermissions = async () => {
  const { data } = await axios.get("permissions");
  return data;
}

export const getPermission = async (id) => {
  const { data } = await axios.get(`permissions/${id}`);
  return data;
}

export const deletePermission = async (id) => {
  const { data } = await axios.delete(`permissions/${id}`);
  return data;
}
