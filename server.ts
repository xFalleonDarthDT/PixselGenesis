import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const BASE64_REGEX = /^[A-Za-z0-9+/=]+$/;

const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || '';
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  app.post('/api/moderate-avatar', async (req, res) => {
    const body = req.body as { imageBase64?: unknown; mimeType?: unknown } | undefined;
    const imageBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';
    const mimeType = typeof body?.mimeType === 'string' ? body.mimeType.trim() : '';

    if (
      !ALLOWED_MIME_TYPES.has(mimeType) ||
      imageBase64.length < 16 ||
      imageBase64.length > 32768 ||
      !BASE64_REGEX.test(imageBase64)
    ) {
      res.status(400).json({ error: 'INVALID_IMAGE_PAYLOAD' });
      return;
    }

    if (!ai) {
      res.status(503).json({ error: 'MODERATION_UNAVAILABLE' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You classify user-uploaded game avatar images. ' +
          'Return blocked=true ONLY if the image contains explicit 18+ nudity, exposed genitalia, ' +
          'pornography, or explicit sexual acts. ' +
          'Return blocked=false for anime characters, swimsuits, bikinis, shirtless stylized heroes, ' +
          'portraits, armor, pets, or regular everyday photos.',
        input: [
          {
            type: 'image',
            mime_type: mimeType as 'image/png' | 'image/jpeg' | 'image/webp',
            data: imageBase64,
          },
          {
            type: 'text',
            text: 'Does this image contain explicit 18+ nudity or pornography? Respond strictly in JSON.',
          },
        ],
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              blocked: { type: 'boolean' },
            },
            required: ['blocked'],
          },
        },
      });

      const rawText = interaction.output_text?.trim() || '{"blocked":false}';
      const parsed = JSON.parse(rawText) as { blocked?: unknown };
      res.json({ blocked: parsed.blocked === true });
    } catch {
      res.status(502).json({ error: 'MODERATION_UPSTREAM_ERROR' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
