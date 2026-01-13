import { jest } from '@jest/globals';
import { MOCK_PARTICIPANTES } from '../src/mocks/participants.js'; // Reutiliza o arquivo

// 1. Configuração do Mock do Axios (Hoisting manual via unstable_mockModule)
await jest.unstable_mockModule('axios', () => ({
  default: {
    get: jest.fn(),
  },
}));

// 2. Imports Dinâmicos (Pós-Mock)
const { default: axios } = await import('axios');
const { default: request } = await import('supertest');
const { default: app } = await import('../src/app.js');
const { default: pixService } = await import('../src/pix.service.js');

describe('PIX Service Integration Tests', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
    pixService.cache = null;
    pixService.lastFetch = 0;
  });

  test('Deve retornar dados corretos da API (Sem flag de mock)', async () => {
    // Sucesso na API
    axios.get.mockResolvedValue({ data: MOCK_PARTICIPANTES });

    const res = await request(app).get('/pix/participants/18236120');

    expect(res.status).toBe(200);
    expect(res.body.nomeReduzido).toBe('NUBANK');
    expect(res.body.isMock).toBeUndefined(); // API real não tem a flag
  });

  test('CRITICAL FALLBACK: Deve retornar dados do MOCK com flag se a API falhar', async () => {
    // Simula API fora do ar
    axios.get.mockRejectedValue(new Error('Network Error'));

    const res = await request(app).get('/pix/participants/18236120');

    expect(res.status).toBe(200); // 200 OK graças ao mock
    expect(res.body.nomeReduzido).toBe('NUBANK');
    expect(res.body.isMock).toBe(true); // Flag presente!
  });

  test('Deve retornar 404 para ISPB inexistente (mesmo no Mock)', async () => {
    // Mesmo com fallback de mock, validação deve funcionar
    axios.get.mockRejectedValue(new Error('Network Error'));

    const res = await request(app).get('/pix/participants/99999999');

    expect(res.status).toBe(404);
  });
});