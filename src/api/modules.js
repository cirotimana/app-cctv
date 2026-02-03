import axios from './axios';

export const createModule = async (moduleData) => {
    const { data } = await axios.post('modules', moduleData);
    return data;
    }

export const updateModule = async (id, moduleData) => {
    const { data } = await axios.put(`modules/${id}`, moduleData);
    return data;
    }

export const getAllModules = async () => {
    const { data } = await axios.get('modules');
    return data;
    }

export const getModule = async (id) => {
    const { data } = await axios.get(`modules/${id}`);
    return data;
    }

export const deleteModule = async (id) => {
    const { data } = await axios.delete(`modules/${id}`);
    return data;
    }



