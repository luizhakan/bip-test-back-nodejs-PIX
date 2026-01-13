import express from 'express';
import pixService from './pix.service.js';

const app = express();

app.get('/pix/participants/:ispb', async (req, res) => {
  try {
    const { ispb } = req.params;

    // Validação básica de entrada
    if (!ispb) {
      return res.status(400).json({ error: 'ISPB inválido.' });
    }

    const participant = await pixService.findParticipant(ispb);

    if (!participant) {
      return res.status(404).json({ error: 'Participante não encontrado.' });
    }

    // Header de Cache para o cliente HTTP (boas práticas)
    res.set('Cache-Control', 'public, max-age=60');
    res.json(participant);

  } catch (error) {
    // Diferencia erro de negócio (503 - BC fora) de erro interno (500)
    const status = error.message === 'Service unavailable' ? 503 : 500;
    res.status(status).json({ error: 'Erro interno no servidor de processamento PIX.' });
  }
});

export default app;