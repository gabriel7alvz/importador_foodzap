// pages/api/extract.js
// Esta rota roda no servidor (Vercel) e usa a ANTHROPIC_API_KEY configurada
// como variável de ambiente — nunca exposta ao frontend.

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '20mb',
    },
  },
};

// Mapeia códigos de erro da Anthropic para mensagens claras em português
function translateAnthropicError(status, errorBody) {
  const type = errorBody?.error?.type || '';
  const msg  = errorBody?.error?.message || '';

  if (status === 401)
    return 'Chave da API inválida ou expirada. Verifique a variável ANTHROPIC_API_KEY no Vercel.';

  if (status === 403)
    return 'Acesso negado pela API Anthropic. Verifique se a chave tem permissões suficientes.';

  if (status === 429)
    return 'Limite de requisições atingido (rate limit). Aguarde alguns segundos e tente novamente.';

  if (status === 413 || type === 'request_too_large')
    return 'O arquivo enviado é grande demais para ser processado. Tente com uma imagem menor ou um PDF com menos páginas.';

  if (type === 'invalid_request_error') {
    if (msg.includes('image'))
      return 'A imagem enviada não pôde ser processada pela API. Verifique se o formato é JPG, PNG ou WEBP e tente novamente.';
    if (msg.includes('document') || msg.includes('pdf'))
      return 'O PDF enviado não pôde ser processado. Certifique-se de que o arquivo não está corrompido ou protegido por senha.';
    return `Requisição inválida: ${msg}`;
  }

  if (status >= 500)
    return 'Erro interno na API Anthropic. Aguarde alguns minutos e tente novamente.';

  return msg || `Erro desconhecido (HTTP ${status})`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'A variável de ambiente ANTHROPIC_API_KEY não está configurada no Vercel. Acesse as configurações do projeto → Environment Variables e adicione a chave.',
      code: 'MISSING_API_KEY',
    });
  }

  const { messages, useWebSearch } = req.body || {};

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: 'Nenhum conteúdo enviado para análise. Verifique se há ao menos um arquivo ou texto preenchido.',
      code: 'EMPTY_PAYLOAD',
    });
  }

  try {
    const body = {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8000,
      messages,
    };

    if (useWebSearch) {
      body.tools = [{ type: 'web_search_20250305', name: 'web_search' }];
    }

    const anthropicResp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
    });

    let data;
    try {
      data = await anthropicResp.json();
    } catch {
      return res.status(502).json({
        error: 'A API Anthropic retornou uma resposta inválida. Tente novamente em instantes.',
        code: 'INVALID_RESPONSE',
      });
    }

    if (!anthropicResp.ok) {
      const friendlyError = translateAnthropicError(anthropicResp.status, data);
      return res.status(anthropicResp.status).json({
        error: friendlyError,
        code: data?.error?.type || 'API_ERROR',
      });
    }

    if (!data.content || data.content.length === 0) {
      return res.status(200).json({
        ...data,
        _warning: 'A IA não retornou nenhum conteúdo. Isso pode indicar que o arquivo enviado está ilegível ou em branco.',
      });
    }

    return res.status(200).json(data);

  } catch (err) {
    console.error('[extract] Erro inesperado:', err);

    if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
      return res.status(503).json({
        error: 'Não foi possível conectar à API Anthropic. Verifique a conexão do servidor.',
        code: 'CONNECTION_ERROR',
      });
    }

    if (err.name === 'AbortError' || err.message?.includes('timeout')) {
      return res.status(504).json({
        error: 'A requisição demorou demais e foi cancelada. O arquivo pode ser muito pesado. Tente com uma versão menor.',
        code: 'TIMEOUT',
      });
    }

    return res.status(500).json({
      error: `Erro interno inesperado: ${err.message || 'desconhecido'}. Tente novamente.`,
      code: 'INTERNAL_ERROR',
    });
  }
}
