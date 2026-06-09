const BASE = "/api";

const getToken = () => localStorage.getItem("token");

const req = async (method, path, body) => {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Serverfehler");
  return data;
};

export const apiLogin = (username, password) =>
  req("POST", "/auth/login", { username, password });

export const apiRegister = (userData) =>
  req("POST", "/auth/register", userData);

export const apiMe = () => req("GET", "/auth/me");

export const apiLoadWorkLog = (year, month) =>
  req("GET", `/worklog/${year}/${month}`);

export const apiSaveWorkLog = (year, month, rows) =>
  req("POST", `/worklog/${year}/${month}`, { rows });

export const apiGetDrivers = (year, month) =>
  req("GET", `/admin/drivers?year=${year}&month=${month}`);

export const apiGetDriverLog = (id, year, month) =>
  req("GET", `/admin/driver/${id}/${year}/${month}`);

export const apiUpdateUser = (id, data) =>
  req("PUT", `/admin/user/${id}`, data);

export const apiDeleteUser = (id) =>
  req("DELETE", `/admin/user/${id}`);
