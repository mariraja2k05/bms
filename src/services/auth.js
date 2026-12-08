export function isAuthenticated() {
  return Boolean(localStorage.getItem("sb_token"));
}

export function setToken(token) {
  localStorage.setItem("sb_token", token);
}

export function clearToken() {
  localStorage.removeItem("sb_token");
}
