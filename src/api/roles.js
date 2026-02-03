import axios from "./axios";

export const createRole = async (roleData) => {
  const { data } = await axios.post("roles", roleData);
  return data;
};

export const updateRole = async (id, roleData) => {
  const { data } = await axios.put(`roles/${id}`, roleData);
  return data;
};

export const getAllRoles = async () => {
  const { data } = await axios.get("roles");
  return data;
};

export const getRole = async (id) => {
  const { data } = await axios.get(`roles/${id}`);
  return data;
};

export const deleteRole = async (id) => {
  const { data } = await axios.delete(`roles/${id}`);
  return data;
};

export const getRolePermissions = async (id) => {
  const { data } = await axios.get(`roles/${id}/permissions`);
  return data;
};

