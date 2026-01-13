import axios from 'axios';
import { MOCK_PARTICIPANTES } from './mocks/participants.js';

class PixService {
  constructor() {
    this.cache = null;
    this.lastFetch = 0;
    this.ttl = (process.env.CACHE_TTL_SECONDS || 60) * 1000;
  }

  /**
   * Busca dados do Banco Central.
   * Estratégia de Fallback: API -> Cache Antigo -> Mock Estático
   */
  async fetchFromBCB() {
    try {
      // 1. Tenta buscar da API oficial
      const { data } = await axios.get(process.env.BCB_PIX_URL);
      return Array.isArray(data) ? data : (data.value || []);
      
    } catch (error) {
      console.error('[PixService] Erro ao buscar dados do BCB:', error.message);
      
      // 2. Tenta usar cache stale (mesmo vencido)
      if (this.cache && !this.isMockData(this.cache)) {
        console.warn('[PixService] Fallback: Usando cache expirado.');
        return this.cache;
      }
      
      // 3. Último recurso: Usa o MOCK
      console.warn('[PixService] Critical Fallback: Usando MOCKS estáticos.');
      return this.getMockDataWithFlag();
    }
  }

  /**
   * Retorna os mocks marcados com a flag isMock: true
   */
  getMockDataWithFlag() {
    return MOCK_PARTICIPANTES.map(p => ({
      ...p,
      isMock: true
    }));
  }

  isMockData(data) {
    return data.length > 0 && data[0].isMock === true;
  }

  async getParticipants() {
    const now = Date.now();
    
    // Atualiza se não tiver cache OU se o tempo expirou
    if (!this.cache || (now - this.lastFetch > this.ttl)) {
      this.cache = await this.fetchFromBCB();
      this.lastFetch = now;
      
      // Log diferenciado dependendo da fonte
      if (this.isMockData(this.cache)) {
        console.log(`[PixService] Cache atualizado com MOCKS em: ${new Date().toISOString()}`);
      } else {
        console.log(`[PixService] Cache atualizado com API REAL em: ${new Date().toISOString()}`);
      }
    }

    return this.cache;
  }

  async findParticipant(ispb) {
    const participants = await this.getParticipants();
    return participants.find(p => String(p.ispb) === String(ispb));
  }
}

export default new PixService();