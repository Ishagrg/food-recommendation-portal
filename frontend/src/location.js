// Remembers the chosen point on this device only. It is not saved on the server.
const KEY = "location";

export function loadLocation() {
  try {
    const { lat, lng } = JSON.parse(localStorage.getItem(KEY));
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  } catch {
    return null;
  }
}

export const saveLocation = ({ lat, lng }) => localStorage.setItem(KEY, JSON.stringify({ lat, lng }));
export const forgetLocation = () => localStorage.removeItem(KEY);
