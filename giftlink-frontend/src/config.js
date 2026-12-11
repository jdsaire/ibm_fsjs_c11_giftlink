const envUrl =
  (typeof import.meta !== 'undefined' && import.meta.env?.REACT_APP_BACKEND_URL) ||
  (typeof globalThis !== 'undefined' && globalThis.process?.env?.REACT_APP_BACKEND_URL) ||
  'http://localhost:3060';

const config = {
  backendUrl: envUrl.replace(/\/+$/, ''),
};

export { config as urlConfig };
