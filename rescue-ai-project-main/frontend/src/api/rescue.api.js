import api from "./axios.js";

export const fetchRescueTeams = async () => {
  const { data } = await api.get("/teams");
  return data;
};

export const fetchDispatchLogs = async () => {
  const { data } = await api.get("/dispatch-logs");
  return data;
};
