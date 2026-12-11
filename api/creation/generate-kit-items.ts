import { processGenerateCreationKitItems } from '../_creationEngine.js';

function parseBody(body: any) {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
}

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Método não permitido. Utilize POST para /api/creation/generate-kit-items.',
    });
  }

  try {
    const result = await processGenerateCreationKitItems(parseBody(req.body));
    return res.status(result.status).json(result.payload);
  } catch (err: any) {
    console.error('[Vercel:/api/creation/generate-kit-items Error]', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Erro interno no endpoint /api/creation/generate-kit-items.',
    });
  }
}
