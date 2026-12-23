
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// SMTP Configuration
export const saveSMTPConfig = async (data) => {
  const response = await API.post("/smtp/save", data);
  return response.data;
};

export const getSMTPConfig = async () => {
  const response = await API.get("/smtp/config");
  return response.data;
};

// Dashboard Email Sending
export const sendSingleEmail = async (data) => {
  const response = await API.post("/email/send-one", data);
  return response.data;
};

export const sendAllEmails = async (recipients) => {
  const response = await API.post("/email/send-all", {
    recipients,
  });
  return response.data;
};

// API Key Management
export const generateAPIKey = async (data) => {
  const response = await API.post("/keys/generate", data);
  return response.data;
};

export const getAllAPIKeys = async () => {
  const response = await API.get("/keys");
  return response.data;
};

export const deleteAPIKey = async (id) => {
  const response = await API.delete(`/keys/${id}`);
  return response.data;
};
