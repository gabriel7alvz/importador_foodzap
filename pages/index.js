// pages/index.js
import Head from 'next/head';
import { useEffect } from 'react';

export default function Home() {
  useEffect(() => {
    ['imgZone', 'pdfZone'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('dragover'); });
      el.addEventListener('dragleave', () => el.classList.remove('dragover'));
      el.addEventListener('drop', e => {
        e.preventDefault(); el.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (!file) return;
        const type = id === 'imgZone' ? 'img' : 'pdf';
        const input = document.getElementById(type === 'img' ? 'imgFile' : 'pdfFile');
        const dt = new DataTransfer(); dt.items.add(file);
        input.files = dt.files;
        window.handleFile(type, input);
      });
    });
  }, []);

  return (
    <>
      <Head>
        <title>Importador de Cadastro Foodzap</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
      </Head>

      <header>
        <div className="logo-mark">FZ</div>
        <span className="logo-text">Foodzap</span>
        <span className="logo-sub">Importador de Cadastro</span>
      </header>

      <div className="container">

        <div className="steps-bar">
          <button className="step-btn active" onClick={() => window.goStep(0)} id="stepBtn0"><span className="step-num">1</span> Entrada</button>
          <button className="step-btn" onClick={() => window.goStep(1)} id="stepBtn1"><span className="step-num">2</span> Processar</button>
          <button className="step-btn" onClick={() => window.goStep(2)} id="stepBtn2"><span className="step-num">3</span> Revisar</button>
          <button className="step-btn" onClick={() => window.goStep(3)} id="stepBtn3"><span className="step-num">4</span> Exportar</button>
        </div>

        {/* STEP 1: ENTRADA */}
        <div className="panel active" id="panel0">
          <div className="section-title">Como está o cardápio do cliente?</div>
          <div className="section-sub">Envie um ou mais formatos abaixo. A IA vai extrair e estruturar tudo automaticamente.</div>

          <div className="input-grid">
            <div className="input-card">
              <label><span></span>Foto / Imagem</label>
              <div className="drop-zone" id="imgZone">
                <input type="file" accept="image/*" id="imgFile" onChange={e => window.handleFile('img', e.target)} />
                <span className="drop-icon">🖼</span>
                <div className="drop-text">Arraste ou <strong>clique para selecionar</strong><br /><span style={{fontSize:'11px',color:'var(--text-dim)'}}>JPG, PNG, WEBP — boa iluminação e foco</span></div>
              </div>
              <div className="file-preview" id="imgPreview">
                <span>📎</span>
                <span id="imgName" style={{flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}></span>
                <button className="file-remove" onClick={() => window.removeFile('img')}>✕</button>
              </div>
              <div className="quality-warn" id="imgQualityWarn" style={{display:'none'}}>
                ⚠️ <strong>Imagem pequena detectada.</strong> Imagens abaixo de 200×200px podem ter baixa precisão na extração. Prefira fotos nítidas e bem iluminadas.
              </div>
            </div>

            <div className="input-card">
              <label><span></span>PDF / Documento</label>
              <div className="drop-zone" id="pdfZone">
                <input type="file" accept=".pdf" id="pdfFile" onChange={e => window.handleFile('pdf', e.target)} />
                <span className="drop-icon">📄</span>
                <div className="drop-text">Arraste ou <strong>clique para selecionar</strong><br /><span style={{fontSize:'11px',color:'var(--text-dim)'}}>PDF até 10MB — sem senha</span></div>
              </div>
              <div className="file-preview" id="pdfPreview">
                <span>📎</span>
                <span id="pdfName" style={{flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}></span>
                <button className="file-remove" onClick={() => window.removeFile('pdf')}>✕</button>
              </div>
            </div>

            <div className="input-card">
              <label><span></span>Texto / WhatsApp / E-mail</label>
              <textarea className="fz-input" id="textInput" placeholder={"Cole aqui o cardápio em texto...\nEx: X-Burguer 18,90\nX-Salada 21,00\nCoca lata 6,50"}></textarea>
            </div>

            <div className="input-card">
              <label><span></span>Link iFood / Concorrente</label>
              <input className="fz-input" type="url" id="linkInput" placeholder="https://www.ifood.com.br/delivery/..." />
              <div style={{fontSize:'11px',color:'var(--text-dim)',marginTop:'8px'}}>⚠️ Funciona para links públicos. O Claude irá tentar extrair via busca na web.</div>
            </div>
          </div>

          <div className="error-banner" id="err0">
            <strong>⚠ Nenhuma entrada fornecida.</strong> Preencha ao menos um campo antes de continuar: envie uma imagem, PDF, texto ou link do cardápio.
          </div>

          <div className="action-row">
            <button className="btn-primary" onClick={() => window.goToProcess()}>Processar com IA →</button>
          </div>
        </div>

        {/* STEP 2: PROCESSAR */}
        <div className="panel" id="panel1">
          <div className="section-title">Processando o cardápio...</div>
          <div className="section-sub">O Claude está analisando o conteúdo e estruturando os dados.</div>
          <div className="processing-box show" id="procBox">
            <div className="spinner" id="spinner"></div>
            <div id="procStatus" style={{fontWeight:'500',fontSize:'15px'}}>Iniciando análise...</div>
            <div className="processing-log" id="procLog"></div>
          </div>
          {/* Bloco de erro da extração */}
          <div className="error-block" id="extractionError" style={{display:'none'}}>
            <div className="error-block-icon">✕</div>
            <div className="error-block-body">
              <div className="error-block-title" id="extractionErrorTitle">Erro na extração</div>
              <div className="error-block-msg" id="extractionErrorMsg"></div>
              <div className="error-block-tip" id="extractionErrorTip"></div>
            </div>
            <button className="btn-outline" onClick={() => window.goStep(0)} style={{marginTop:'1rem',alignSelf:'flex-start'}}>← Voltar e corrigir</button>
          </div>
        </div>

        {/* STEP 3: REVISAR */}
        <div className="panel" id="panel2">
          <div className="section-title">Revise os dados extraídos</div>
          <div className="section-sub">Edite qualquer célula diretamente na tabela. Linhas em branco serão ignoradas na exportação.</div>

          {/* Alerta de confiança baixa */}
          <div className="warn-banner" id="lowConfidenceBanner" style={{display:'none'}}>
            ⚠️ <strong>Atenção:</strong> <span id="lowConfidenceMsg"></span>
          </div>

          <div className="results-tabs">
            <button className="rtab active" onClick={() => window.switchTab('produtos')} id="tab-produtos">Produtos <span className="badge" id="cnt-produtos">0</span></button>
            <button className="rtab" onClick={() => window.switchTab('adicionais')} id="tab-adicionais">Adicionais <span className="badge" id="cnt-adicionais">0</span></button>
            <button className="rtab" onClick={() => window.switchTab('catAdicionais')} id="tab-catAdicionais">Cat. Adicionais <span className="badge" id="cnt-catAdicionais">0</span></button>
            <button className="rtab" onClick={() => window.switchTab('categorias')} id="tab-categorias">Categorias <span className="badge" id="cnt-categorias">0</span></button>
          </div>

          <div id="view-produtos">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Ord.</th><th>Nome *</th><th>Descrição</th><th>Valor</th><th>Promoção</th><th>Categoria *</th><th>Ativo</th><th>Destaque</th><th>Adicional</th><th></th></tr></thead>
                <tbody id="tbody-produtos"></tbody>
              </table>
            </div>
            <button className="add-row-btn" onClick={() => window.addRow('produtos')}>+ Adicionar produto</button>
          </div>

          <div id="view-adicionais" style={{display:'none'}}>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Ord.</th><th>Nome *</th><th>Descrição</th><th>Categoria *</th><th>Regra</th><th>Valor</th><th>Ativo</th><th></th></tr></thead>
                <tbody id="tbody-adicionais"></tbody>
              </table>
            </div>
            <button className="add-row-btn" onClick={() => window.addRow('adicionais')}>+ Adicionar adicional</button>
          </div>

          <div id="view-catAdicionais" style={{display:'none'}}>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Ord.</th><th>Nome *</th><th>Descrição</th><th>Mínimo</th><th>Máximo</th><th></th></tr></thead>
                <tbody id="tbody-catAdicionais"></tbody>
              </table>
            </div>
            <button className="add-row-btn" onClick={() => window.addRow('catAdicionais')}>+ Adicionar categoria de adicional</button>
          </div>

          <div id="view-categorias" style={{display:'none'}}>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Ord.</th><th>Nome *</th><th>Descrição</th><th>Ícone</th><th>Ativa</th><th></th></tr></thead>
                <tbody id="tbody-categorias"></tbody>
              </table>
            </div>
            <button className="add-row-btn" onClick={() => window.addRow('categorias')}>+ Adicionar categoria</button>
          </div>

          <div className="action-row">
            <button className="btn-primary" onClick={() => window.goStep(3)}>Ir para Exportação →</button>
            <button className="btn-outline" onClick={() => window.goStep(0)}>← Voltar</button>
          </div>
        </div>

        {/* STEP 4: EXPORTAR */}
        <div className="panel" id="panel3">
          <div className="section-title">Exportar CSVs</div>
          <div className="section-sub">Baixe cada arquivo individualmente ou todos de uma vez.</div>
          <div className="download-grid" id="downloadGrid"></div>
          <div className="action-row">
            <button className="btn-primary" onClick={() => window.downloadAll()}>⬇ Baixar todos os CSVs</button>
            <button className="btn-outline" onClick={() => window.goStep(2)}>← Revisar</button>
            <button className="btn-outline" onClick={() => window.resetAll()}>↺ Novo cardápio</button>
          </div>
        </div>

      </div>

      <script dangerouslySetInnerHTML={{ __html: `

// ================================================================
// STATE
// ================================================================
const state = {
  imgFile: null, imgData: null, imgWidth: 0, imgHeight: 0,
  pdfFile: null, pdfData: null,
  text: '', link: '',
  data: { produtos: [], adicionais: [], catAdicionais: [], categorias: [] }
};

// ================================================================
// FILE HANDLING
// ================================================================
window.handleFile = function(type, input) {
  const file = input.files[0];
  if (!file) return;

  // Validação de tamanho (10MB)
  if (file.size > 10 * 1024 * 1024) {
    window.showInputError('O arquivo "' + file.name + '" ultrapassa o limite de 10MB. Compacte a imagem ou divida o PDF em partes menores.');
    input.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = e => {
    if (type === 'img') {
      state.imgFile = file;
      state.imgData = e.target.result.split(',')[1];
      document.getElementById('imgName').textContent = file.name;
      document.getElementById('imgPreview').classList.add('show');
      document.getElementById('imgZone').style.display = 'none';

      // Verificação de dimensões da imagem
      const img = new Image();
      img.onload = () => {
        state.imgWidth = img.width;
        state.imgHeight = img.height;
        const warn = document.getElementById('imgQualityWarn');
        if (img.width < 400 || img.height < 400) {
          warn.style.display = 'block';
        } else {
          warn.style.display = 'none';
        }
      };
      img.src = e.target.result;
    } else {
      state.pdfFile = file;
      state.pdfData = e.target.result.split(',')[1];
      document.getElementById('pdfName').textContent = file.name;
      document.getElementById('pdfPreview').classList.add('show');
      document.getElementById('pdfZone').style.display = 'none';
    }
  };
  reader.readAsDataURL(file);
};

window.removeFile = function(type) {
  if (type === 'img') {
    state.imgFile = null; state.imgData = null; state.imgWidth = 0; state.imgHeight = 0;
    document.getElementById('imgFile').value = '';
    document.getElementById('imgPreview').classList.remove('show');
    document.getElementById('imgZone').style.display = 'block';
    document.getElementById('imgQualityWarn').style.display = 'none';
  } else {
    state.pdfFile = null; state.pdfData = null;
    document.getElementById('pdfFile').value = '';
    document.getElementById('pdfPreview').classList.remove('show');
    document.getElementById('pdfZone').style.display = 'block';
  }
};

window.showInputError = function(msg) {
  const el = document.getElementById('err0');
  el.innerHTML = '<strong>⚠ ' + msg + '</strong>';
  el.classList.add('show');
};

// ================================================================
// NAVIGATION
// ================================================================
window.goStep = function(n) {
  document.querySelectorAll('.panel').forEach((p,i) => p.classList.toggle('active', i===n));
  document.querySelectorAll('.step-btn').forEach((b,i) => b.classList.toggle('active', i===n));
  if (n === 3) window.buildDownloadGrid();
};

window.goToProcess = function() {
  state.text = document.getElementById('textInput').value.trim();
  state.link = document.getElementById('linkInput').value.trim();
  const hasInput = state.imgData || state.pdfData || state.text || state.link;
  if (!hasInput) {
    window.showInputError('Nenhuma entrada fornecida. Envie uma imagem, PDF, texto ou link do cardápio.');
    return;
  }
  document.getElementById('err0').classList.remove('show');

  // Aviso antecipado se imagem pequena
  if (state.imgData && (state.imgWidth < 400 || state.imgHeight < 400)) {
    const ok = confirm(
      'A imagem enviada é pequena (' + state.imgWidth + 'x' + state.imgHeight + 'px) e pode ter baixa qualidade.\\n\\n' +
      'A IA tentará extrair o que for legível, mas o resultado pode ser incompleto.\\n\\n' +
      'Deseja continuar mesmo assim?'
    );
    if (!ok) return;
  }

  // Resetar estado de erro
  document.getElementById('extractionError').style.display = 'none';
  document.getElementById('procLog').innerHTML = '';
  document.getElementById('spinner').style.display = 'block';
  document.getElementById('procStatus').textContent = 'Iniciando análise...';

  window.goStep(1);
  window.runExtraction();
};

// ================================================================
// LOG
// ================================================================
window.log = function(msg, type) {
  type = type || '';
  const el = document.getElementById('procLog');
  el.innerHTML += '<div class="log-line ' + type + '">' + msg + '</div>';
  el.scrollTop = el.scrollHeight;
};

window.setStatus = function(msg) {
  document.getElementById('procStatus').textContent = msg;
};

// ================================================================
// MOSTRAR ERRO DE EXTRAÇÃO (autoexplicativo)
// ================================================================
window.showExtractionError = function(title, msg, tip) {
  document.getElementById('spinner').style.display = 'none';
  document.getElementById('extractionError').style.display = 'flex';
  document.getElementById('extractionErrorTitle').textContent = title;
  document.getElementById('extractionErrorMsg').textContent = msg;
  document.getElementById('extractionErrorTip').textContent = tip || '';
  window.setStatus('Falha na extração.');
  window.log('✗ ' + title, 'err');
};

// ================================================================
// PROMPT PARA A IA — regras rígidas de fidelidade e qualidade
// ================================================================
function buildPrompt() {
  return \`Você é um sistema especializado em extração fiel de dados de cardápios para o sistema Foodzap.

## REGRA PRINCIPAL — FIDELIDADE ABSOLUTA
Você NÃO pode:
- Inventar nomes de produtos que não estejam claramente visíveis/legíveis no conteúdo
- Substituir, corrigir ou "melhorar" palavras do cardápio (ex: se está escrito "X-Salda", mantenha "X-Salda", não corrija para "X-Salada")
- Completar ou supor informações que não aparecem no conteúdo
- Traduzir ou adaptar nomes de produtos
- Adicionar descrições que não existem no original

## SE A IMAGEM OU CONTEÚDO FOR ILEGÍVEL
Se qualquer parte do conteúdo estiver desfocada, muito escura, cortada, ilegível ou de baixa qualidade:
- NÃO tente adivinhar o que está escrito
- Para campos que não conseguir ler com certeza, use string vazia ""
- Inclua no início do JSON um campo especial "_avisos" com um array de strings descrevendo cada problema encontrado (ex: "Preço do produto X-Burguer ilegível — campo deixado em branco", "Categoria da linha 3 cortada na imagem")
- Se o conteúdo inteiro for ilegível e não for possível extrair nenhum dado, retorne: {"_erro": "Imagem ilegível", "_motivo": "descreva aqui o problema específico encontrado", "produtos": [], "adicionais": [], "catAdicionais": [], "categorias": []}

## REGRAS DE FORMATAÇÃO
- Preços: números decimais com ponto (ex: 29.90), sem R$, sem vírgula
- Booleanos: 1 para ativo/sim, 0 para inativo/não
- Campos desconhecidos: string vazia ""
- RETORNE APENAS JSON VÁLIDO — sem texto antes ou depois, sem markdown, sem explicações

## ESTRUTURA JSON OBRIGATÓRIA
{
  "_avisos": [],
  "produtos": [
    {
      "ORDENACAO": 100,
      "NOME_PROD": "Nome exatamente como está no cardápio",
      "DESCRICAO_PROD": "Descrição exatamente como está, ou vazio",
      "VALOR_PROD": 0.00,
      "VALOR_A_PARTIR_DE": "",
      "VALOR_A_PARTIR_DE_ATIVO": 0,
      "PROMOCAO_VALOR_PROD": "",
      "PROMOCAO_ATIVA_PROD": 0,
      "CATEGORIA": "Nome da categoria",
      "IMG": "",
      "PROD_LOCAL": 0,
      "CONTROLE_ESTOQUE_PROD": 0,
      "ESTOQUE_PROD": "",
      "DESTAQUE_PROD": 0,
      "ENCOMENDA": 0,
      "DIAS_PARA_PRODUCAO": "",
      "DIA_DISPONIVEIS_DOMINGO": "",
      "DIA_DISPONIVEIS_SEGUNDA": "",
      "DIA_DISPONIVEIS_TERCA": "",
      "DIA_DISPONIVEIS_QUARTA": "",
      "DIA_DISPONIVEIS_QUINTA": "",
      "DIA_DISPONIVEIS_SEXTA": "",
      "DIA_DISPONIVEIS_SABADO": "",
      "PERMITIR_VENDA_FRACIONADA": 0,
      "ATIVO_PROD": 1,
      "ARQUIVADO": 0,
      "CODIGO_PDV_PROD": "",
      "CODIGO_PDV_TAMANHO": "",
      "NOME_TAMANHO": "",
      "DESCRICAO_TAMANHO": "",
      "VALOR_TAMANHO": "",
      "ATIVO_TAMANHO": "",
      "PROMOCAO_ATIVA_TAMANHO": "",
      "PROMOCAO_VALOR_TAMANHO": "",
      "CONTROLE_ESTOQUE_TAMANHO": "",
      "ESTOQUE_TAMANHO": "",
      "DESTAQUE_TAMANHO": "",
      "ADICIONAL": ""
    }
  ],
  "adicionais": [
    {
      "ORDENACAO": 1,
      "NOME": "Nome exatamente como está",
      "DESCRICAO": "",
      "CATEGORIA": "Categoria do adicional",
      "REGRA": 1,
      "VALOR": 0.00,
      "ATIVO": 1,
      "CODIGO_PDV": ""
    }
  ],
  "catAdicionais": [
    {
      "ORDENACAO": 1,
      "NOME": "Nome exatamente como está",
      "DESCRICAO": "",
      "MINIMO": 0,
      "MAXIMO": 1,
      "CODIGO_PDV": ""
    }
  ],
  "categorias": [
    {
      "ORDENACAO": 100,
      "NOME": "Nome exatamente como está",
      "DESCRICAO": "",
      "ICONE": "",
      "ATIVA": 1,
      "CODIGO_PDV": ""
    }
  ]
}\`;
}

// ================================================================
// AI EXTRACTION
// ================================================================
window.runExtraction = async function() {
  window.log('→ Preparando conteúdo para análise...');

  const userContent = [];

  if (state.imgData) {
    window.log('→ Imagem detectada (' + (state.imgWidth || '?') + 'x' + (state.imgHeight || '?') + 'px)...');
    const mtype = state.imgFile.type || 'image/jpeg';
    userContent.push({ type: 'image', source: { type: 'base64', media_type: mtype, data: state.imgData } });
  }

  if (state.pdfData) {
    window.log('→ PDF detectado (' + (state.pdfFile.name) + ')...');
    userContent.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: state.pdfData } });
  }

  let textPrompt = buildPrompt();

  if (state.text) {
    textPrompt += '\\n\\n--- CARDÁPIO EM TEXTO ---\\n' + state.text;
    window.log('→ Texto incluído na análise...');
  }

  if (state.link) {
    textPrompt += '\\n\\n--- LINK DO CARDÁPIO ---\\n' + state.link + '\\nExtraia os dados encontrados neste link.';
    window.log('→ Link incluído na análise...');
  }

  userContent.push({ type: 'text', text: textPrompt });

  window.setStatus('Analisando com Claude...');
  window.log('→ Enviando para o servidor...');

  try {
    const resp = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userContent }],
        useWebSearch: !!state.link
      })
    });

    let data;
    try {
      data = await resp.json();
    } catch {
      window.showExtractionError(
        'Resposta inválida do servidor',
        'O servidor retornou uma resposta que não pôde ser interpretada.',
        'Verifique se o deploy no Vercel está atualizado e tente novamente.'
      );
      return;
    }

    // Erro retornado pela nossa API route
    if (!resp.ok) {
      window.showExtractionError(
        'Erro ao chamar a API',
        data.error || 'Erro desconhecido.',
        getTipForCode(data.code)
      );
      return;
    }

    window.log('→ Resposta recebida. Processando JSON...', 'ok');

    // Extrai texto da resposta
    let rawText = '';
    for (const block of (data.content || [])) {
      if (block.type === 'text') rawText += block.text;
    }

    if (!rawText.trim()) {
      window.showExtractionError(
        'A IA não retornou nenhum dado',
        'O conteúdo enviado não gerou resposta. Isso pode ocorrer com imagens totalmente ilegíveis, PDFs protegidos ou em branco.',
        'Tente com uma imagem mais nítida, outro arquivo ou adicione o texto do cardápio manualmente.'
      );
      return;
    }

    // Parse do JSON
    let parsed;
    try {
      const jsonMatch = rawText.match(/\\{[\\s\\S]*\\}/);
      if (!jsonMatch) throw new Error('JSON não encontrado na resposta');
      parsed = JSON.parse(jsonMatch[0]);
    } catch (parseErr) {
      window.showExtractionError(
        'Erro ao interpretar a resposta da IA',
        'A IA retornou um formato inesperado que não pôde ser processado.',
        'Isso raramente ocorre. Tente novamente — se persistir, reduza o tamanho do cardápio ou divida em partes.'
      );
      window.log('Raw: ' + rawText.substring(0, 200), 'err');
      return;
    }

    // Verifica se a IA sinalizou erro de ilegibilidade
    if (parsed._erro) {
      window.showExtractionError(
        'Conteúdo ilegível',
        parsed._erro + (parsed._motivo ? ': ' + parsed._motivo : ''),
        'Envie uma foto com melhor iluminação, foco e resolução. Ou copie o texto do cardápio e cole no campo de texto.'
      );
      return;
    }

    state.data.produtos     = parsed.produtos     || [];
    state.data.adicionais   = parsed.adicionais   || [];
    state.data.catAdicionais = parsed.catAdicionais || [];
    state.data.categorias   = parsed.categorias   || [];

    // Exibe avisos de baixa confiança retornados pela IA
    const avisos = parsed._avisos || [];
    if (avisos.length > 0) {
      document.getElementById('lowConfidenceBanner').style.display = 'block';
      document.getElementById('lowConfidenceMsg').textContent =
        'A IA identificou ' + avisos.length + ' campo(s) com baixa legibilidade: ' + avisos.join(' | ');
    } else {
      document.getElementById('lowConfidenceBanner').style.display = 'none';
    }

    // Verifica extração vazia
    const total = state.data.produtos.length + state.data.adicionais.length + state.data.categorias.length;
    if (total === 0) {
      window.showExtractionError(
        'Nenhum item extraído',
        'A IA processou o conteúdo mas não encontrou itens de cardápio reconhecíveis.',
        'Verifique se o arquivo realmente contém um cardápio. Se a imagem estiver embaçada, tente digitando o cardápio no campo de texto.'
      );
      return;
    }

    window.log('✓ ' + state.data.produtos.length + ' produto(s) extraído(s)', 'ok');
    window.log('✓ ' + state.data.adicionais.length + ' adicional(is) extraído(s)', 'ok');
    window.log('✓ ' + state.data.catAdicionais.length + ' categoria(s) de adicionais', 'ok');
    window.log('✓ ' + state.data.categorias.length + ' categoria(s) extraída(s)', 'ok');
    if (avisos.length > 0) {
      window.log('⚠ ' + avisos.length + ' aviso(s) de legibilidade — revise os campos marcados', 'warn');
    }

    window.setStatus('Extração concluída!');
    document.getElementById('spinner').style.display = 'none';
    window.updateCounts();
    window.renderTables();

    setTimeout(() => {
      document.querySelectorAll('.step-btn')[1].classList.add('done');
      window.goStep(2);
    }, 800);

  } catch (err) {
    window.showExtractionError(
      'Erro inesperado no cliente',
      err.message || 'Erro desconhecido.',
      'Recarregue a página e tente novamente.'
    );
    console.error('[runExtraction]', err);
  }
};

// Dicas por código de erro
function getTipForCode(code) {
  const tips = {
    'MISSING_API_KEY':   'Configure a variável ANTHROPIC_API_KEY nas Environment Variables do seu projeto Vercel.',
    'EMPTY_PAYLOAD':     'Verifique se há conteúdo preenchido antes de processar.',
    'CONNECTION_ERROR':  'Verifique a conectividade do servidor Vercel com a internet.',
    'TIMEOUT':           'O arquivo é muito grande. Reduza a resolução da imagem ou divida o PDF.',
    'API_ERROR':         'Verifique se sua chave Anthropic está válida e com crédito disponível.',
  };
  return tips[code] || 'Se o problema persistir, verifique os logs do Vercel para mais detalhes.';
}

// ================================================================
// COUNTS & TABS
// ================================================================
window.updateCounts = function() {
  document.getElementById('cnt-produtos').textContent     = state.data.produtos.length;
  document.getElementById('cnt-adicionais').textContent   = state.data.adicionais.length;
  document.getElementById('cnt-catAdicionais').textContent = state.data.catAdicionais.length;
  document.getElementById('cnt-categorias').textContent   = state.data.categorias.length;
};

let activeTab = 'produtos';
window.switchTab = function(name) {
  activeTab = name;
  ['produtos','adicionais','catAdicionais','categorias'].forEach(t => {
    document.getElementById('view-'+t).style.display = t===name ? 'block' : 'none';
    document.getElementById('tab-'+t).classList.toggle('active', t===name);
  });
};

// ================================================================
// RENDER TABLES
// ================================================================
window.renderTables = function() {
  window.renderProdutos(); window.renderAdicionais();
  window.renderCatAdicionais(); window.renderCategorias();
};

function inp(val, field, idx, type, store) {
  type = type || 'text'; store = store || 'produtos';
  const v = val===undefined||val===null ? '' : val;
  if (type==='bool') {
    return '<select class="bool-select" onchange="window.updateField(\\''+store+'\\','+idx+',\\''+field+'\\',this.value)"><option value="1" '+(v==1?'selected':'')+'>Sim</option><option value="0" '+(v==0||v===''?'selected':'')+'>Não</option></select>';
  }
  return '<input type="text" value="'+String(v).replace(/"/g,'&quot;').replace(/</g,'&lt;')+'" onchange="window.updateField(\\''+store+'\\','+idx+',\\''+field+'\\',this.value)">';
}

window.updateField = function(store, idx, field, val) {
  state.data[store][idx][field] = val;
};

window.renderProdutos = function() {
  const tbody = document.getElementById('tbody-produtos');
  if (!state.data.produtos.length) { tbody.innerHTML = '<tr><td colspan="10"><div class="empty-state">Nenhum produto extraído.</div></td></tr>'; return; }
  tbody.innerHTML = state.data.produtos.map((p,i) => '<tr><td>'+inp(p.ORDENACAO,'ORDENACAO',i,'text','produtos')+'</td><td>'+inp(p.NOME_PROD,'NOME_PROD',i,'text','produtos')+'</td><td>'+inp(p.DESCRICAO_PROD,'DESCRICAO_PROD',i,'text','produtos')+'</td><td>'+inp(p.VALOR_PROD,'VALOR_PROD',i,'text','produtos')+'</td><td>'+inp(p.PROMOCAO_VALOR_PROD,'PROMOCAO_VALOR_PROD',i,'text','produtos')+'</td><td>'+inp(p.CATEGORIA,'CATEGORIA',i,'text','produtos')+'</td><td>'+inp(p.ATIVO_PROD,'ATIVO_PROD',i,'bool','produtos')+'</td><td>'+inp(p.DESTAQUE_PROD,'DESTAQUE_PROD',i,'bool','produtos')+'</td><td>'+inp(p.ADICIONAL,'ADICIONAL',i,'text','produtos')+'</td><td class="td-del"><button class="del-btn" onclick="window.delRow(\\'produtos\\','+i+')">✕</button></td></tr>').join('');
};

window.renderAdicionais = function() {
  const tbody = document.getElementById('tbody-adicionais');
  if (!state.data.adicionais.length) { tbody.innerHTML = '<tr><td colspan="8"><div class="empty-state">Nenhum adicional extraído.</div></td></tr>'; return; }
  tbody.innerHTML = state.data.adicionais.map((a,i) => '<tr><td>'+inp(a.ORDENACAO,'ORDENACAO',i,'text','adicionais')+'</td><td>'+inp(a.NOME,'NOME',i,'text','adicionais')+'</td><td>'+inp(a.DESCRICAO,'DESCRICAO',i,'text','adicionais')+'</td><td>'+inp(a.CATEGORIA,'CATEGORIA',i,'text','adicionais')+'</td><td>'+inp(a.REGRA,'REGRA',i,'text','adicionais')+'</td><td>'+inp(a.VALOR,'VALOR',i,'text','adicionais')+'</td><td>'+inp(a.ATIVO,'ATIVO',i,'bool','adicionais')+'</td><td class="td-del"><button class="del-btn" onclick="window.delRow(\\'adicionais\\','+i+')">✕</button></td></tr>').join('');
};

window.renderCatAdicionais = function() {
  const tbody = document.getElementById('tbody-catAdicionais');
  if (!state.data.catAdicionais.length) { tbody.innerHTML = '<tr><td colspan="6"><div class="empty-state">Nenhuma categoria de adicional extraída.</div></td></tr>'; return; }
  tbody.innerHTML = state.data.catAdicionais.map((c,i) => '<tr><td>'+inp(c.ORDENACAO,'ORDENACAO',i,'text','catAdicionais')+'</td><td>'+inp(c.NOME,'NOME',i,'text','catAdicionais')+'</td><td>'+inp(c.DESCRICAO,'DESCRICAO',i,'text','catAdicionais')+'</td><td>'+inp(c.MINIMO,'MINIMO',i,'text','catAdicionais')+'</td><td>'+inp(c.MAXIMO,'MAXIMO',i,'text','catAdicionais')+'</td><td class="td-del"><button class="del-btn" onclick="window.delRow(\\'catAdicionais\\','+i+')">✕</button></td></tr>').join('');
};

window.renderCategorias = function() {
  const tbody = document.getElementById('tbody-categorias');
  if (!state.data.categorias.length) { tbody.innerHTML = '<tr><td colspan="6"><div class="empty-state">Nenhuma categoria extraída.</div></td></tr>'; return; }
  tbody.innerHTML = state.data.categorias.map((c,i) => '<tr><td>'+inp(c.ORDENACAO,'ORDENACAO',i,'text','categorias')+'</td><td>'+inp(c.NOME,'NOME',i,'text','categorias')+'</td><td>'+inp(c.DESCRICAO,'DESCRICAO',i,'text','categorias')+'</td><td>'+inp(c.ICONE,'ICONE',i,'text','categorias')+'</td><td>'+inp(c.ATIVA,'ATIVA',i,'bool','categorias')+'</td><td class="td-del"><button class="del-btn" onclick="window.delRow(\\'categorias\\','+i+')">✕</button></td></tr>').join('');
};

window.delRow = function(store, idx) {
  state.data[store].splice(idx, 1);
  window.updateCounts(); window.renderTables();
};

window.addRow = function(store) {
  const defaults = {
    produtos: { ORDENACAO:'', NOME_PROD:'', DESCRICAO_PROD:'', VALOR_PROD:'', PROMOCAO_VALOR_PROD:'', CATEGORIA:'', ATIVO_PROD:1, DESTAQUE_PROD:0, ADICIONAL:'', VALOR_A_PARTIR_DE:'', VALOR_A_PARTIR_DE_ATIVO:0, PROMOCAO_ATIVA_PROD:0, IMG:'', PROD_LOCAL:0, CONTROLE_ESTOQUE_PROD:0, ESTOQUE_PROD:'', ENCOMENDA:0, DIAS_PARA_PRODUCAO:'', DIA_DISPONIVEIS_DOMINGO:'', DIA_DISPONIVEIS_SEGUNDA:'', DIA_DISPONIVEIS_TERCA:'', DIA_DISPONIVEIS_QUARTA:'', DIA_DISPONIVEIS_QUINTA:'', DIA_DISPONIVEIS_SEXTA:'', DIA_DISPONIVEIS_SABADO:'', PERMITIR_VENDA_FRACIONADA:0, ARQUIVADO:0, CODIGO_PDV_PROD:'', CODIGO_PDV_TAMANHO:'', NOME_TAMANHO:'', DESCRICAO_TAMANHO:'', VALOR_TAMANHO:'', ATIVO_TAMANHO:'', PROMOCAO_ATIVA_TAMANHO:'', PROMOCAO_VALOR_TAMANHO:'', CONTROLE_ESTOQUE_TAMANHO:'', ESTOQUE_TAMANHO:'', DESTAQUE_TAMANHO:'' },
    adicionais: { ORDENACAO:'', NOME:'', DESCRICAO:'', CATEGORIA:'', REGRA:1, VALOR:0, ATIVO:1, CODIGO_PDV:'' },
    catAdicionais: { ORDENACAO:'', NOME:'', DESCRICAO:'', MINIMO:0, MAXIMO:1, CODIGO_PDV:'' },
    categorias: { ORDENACAO:'', NOME:'', DESCRICAO:'', ICONE:'', ATIVA:1, CODIGO_PDV:'' }
  };
  state.data[store].push(Object.assign({}, defaults[store]));
  window.updateCounts(); window.renderTables();
  setTimeout(() => window.switchTab(store), 10);
};

// ================================================================
// CSV EXPORT
// ================================================================
function toCSV(rows, cols) {
  const header = cols.join(';');
  const lines = rows.map(r => cols.map(c => {
    const v = r[c] === undefined || r[c] === null ? '' : String(r[c]);
    return v.includes(';') || v.includes('"') ? '"' + v.replace(/"/g,'""') + '"' : v;
  }).join(';'));
  return [header, ...lines].join('\\n');
}

const colDefs = {
  produtos: ['ORDENACAO','NOME_PROD','DESCRICAO_PROD','VALOR_PROD','VALOR_A_PARTIR_DE','VALOR_A_PARTIR_DE_ATIVO','PROMOCAO_VALOR_PROD','PROMOCAO_ATIVA_PROD','CATEGORIA','IMG','PROD_LOCAL','CONTROLE_ESTOQUE_PROD','ESTOQUE_PROD','DESTAQUE_PROD','ENCOMENDA','DIAS_PARA_PRODUCAO','DIA_DISPONIVEIS_DOMINGO','DIA_DISPONIVEIS_SEGUNDA','DIA_DISPONIVEIS_TERCA','DIA_DISPONIVEIS_QUARTA','DIA_DISPONIVEIS_QUINTA','DIA_DISPONIVEIS_SEXTA','DIA_DISPONIVEIS_SABADO','PERMITIR_VENDA_FRACIONADA','ATIVO_PROD','ARQUIVADO','CODIGO_PDV_PROD','CODIGO_PDV_TAMANHO','NOME_TAMANHO','DESCRICAO_TAMANHO','VALOR_TAMANHO','ATIVO_TAMANHO','PROMOCAO_ATIVA_TAMANHO','PROMOCAO_VALOR_TAMANHO','CONTROLE_ESTOQUE_TAMANHO','ESTOQUE_TAMANHO','DESTAQUE_TAMANHO','ADICIONAL'],
  adicionais: ['ORDENACAO','NOME','DESCRICAO','CATEGORIA','REGRA','VALOR','ATIVO','CODIGO_PDV'],
  catAdicionais: ['ORDENACAO','NOME','DESCRICAO','MINIMO','MAXIMO','CODIGO_PDV'],
  categorias: ['ORDENACAO','NOME','DESCRICAO','ICONE','ATIVA','CODIGO_PDV']
};

const csvMeta = {
  produtos:      { label: 'Produtos',        filename: 'exemplo_produtos.csv' },
  adicionais:    { label: 'Adicionais',       filename: 'exemplo_adicionais.csv' },
  catAdicionais: { label: 'Cat. Adicionais',  filename: 'exemplo_categoriadeadicionais.csv' },
  categorias:    { label: 'Categorias',       filename: 'exemplo_categoria.csv' }
};

window.downloadCSV = function(store) {
  const csv = toCSV(state.data[store], colDefs[store]);
  const blob = new Blob(['\\uFEFF'+csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = csvMeta[store].filename; a.click();
  URL.revokeObjectURL(url);
};

window.downloadAll = function() {
  ['produtos','adicionais','catAdicionais','categorias'].forEach((s,i) => {
    setTimeout(() => window.downloadCSV(s), i * 300);
  });
};

window.buildDownloadGrid = function() {
  const grid = document.getElementById('downloadGrid');
  grid.innerHTML = ['produtos','adicionais','catAdicionais','categorias'].map(s =>
    '<div class="download-card"><div class="dc-name">'+csvMeta[s].label+'</div><div class="dc-count">'+state.data[s].length+'<span> registros</span></div><button class="btn-outline" onclick="window.downloadCSV(\\''+s+'\\')" style="font-size:13px;padding:9px 16px;">⬇ '+csvMeta[s].filename+'</button></div>'
  ).join('');
};

window.resetAll = function() {
  state.imgFile=null; state.imgData=null; state.imgWidth=0; state.imgHeight=0;
  state.pdfFile=null; state.pdfData=null;
  state.text=''; state.link='';
  state.data = { produtos:[], adicionais:[], catAdicionais:[], categorias:[] };
  ['imgFile','pdfFile','textInput','linkInput'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('imgPreview').classList.remove('show');
  document.getElementById('pdfPreview').classList.remove('show');
  document.getElementById('imgZone').style.display='block';
  document.getElementById('pdfZone').style.display='block';
  document.getElementById('imgQualityWarn').style.display='none';
  document.getElementById('procLog').innerHTML='';
  document.getElementById('spinner').style.display='block';
  document.getElementById('extractionError').style.display='none';
  document.getElementById('lowConfidenceBanner').style.display='none';
  document.getElementById('err0').classList.remove('show');
  document.querySelectorAll('.step-btn').forEach(b => b.classList.remove('done'));
  window.goStep(0);
};
      `}} />
    </>
  );
}
