export const setToken   = (t) => localStorage.setItem('token', t);
export const getToken   = ()  => localStorage.getItem('token');
export const removeToken = () => localStorage.removeItem('token');

function decodeToken() {
  const token = getToken();
  if (!token) return null;
  try { return JSON.parse(atob(token.split('.')[1])); }
  catch { return null; }
}

export const getRole    = () => decodeToken()?.role  || null;
export const isAdmin    = () => getRole() === 'admin';
export const getEmail   = () => decodeToken()?.email || null;
export const getUserName = () => decodeToken()?.name || null;
