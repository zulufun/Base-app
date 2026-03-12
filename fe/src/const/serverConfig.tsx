const ServerConfig = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000',
  API_TIMEOUT: 10_000,
};

export default ServerConfig;
