const API_CONFIG = {
  URL: 'http://localhost:3000',
  async checkConnection() {
    try {
      const response = await fetch(this.URL);
      return response.ok;
    } catch {
      return false;
    }
  }
};
