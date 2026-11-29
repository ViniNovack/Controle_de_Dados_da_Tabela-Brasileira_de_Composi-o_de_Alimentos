/* ============================================================================
   LOGICA DA PAGINA DE ARVORES BINARIAS (OPCOES 3, 4, 5 E 6)
   ============================================================================ */

(function () {
  'use strict';

  const { sistema, obterMetaCategoria } = window.TacoEngine;
  const { renderHeader, renderFooter, escapeHTML, formatarNumero } = window.TacoUI;

  let modoAtual = '3';
  let categoriaAtualId = null;

  function popularSelectCategorias() {
    const select = document.getElementById('arvore-categoria');
    const categorias = sistema.listarCategorias();

    if (categorias.length === 0) {
      select.innerHTML = `<option value="">Nenhuma categoria disponível</option>`;
      categoriaAtualId = null;
      return;
    }

    if (categoriaAtualId === null || !categorias.some((c) => c.id === categoriaAtualId)) {
      categoriaAtualId = categorias[0].id;
    }

    select.innerHTML = categorias
      .map(
        (cat) =>
          `<option value="${cat.id}" ${cat.id === categoriaAtualId ? 'selected' : ''}>
            ${cat.icone} ${escapeHTML(cat.nome)} (${cat.totalAlimentos} alimentos)
          </option>`
      )
      .join('');
  }

  function atualizarControlesModo() {
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.modo === modoAtual);
    });

    const faixaWrap = document.getElementById('faixa-inputs');
    const labelMin = document.getElementById('label-min');
    const labelMax = document.getElementById('label-max');
    const inputMin = document.getElementById('input-min');
    const inputMax = document.getElementById('input-max');

    if (modoAtual === '5') {
      faixaWrap.classList.remove('hidden');
      labelMin.textContent = 'Energia Mínima (Kcal)';
      labelMax.textContent = 'Energia Máxima (Kcal)';
      if (Number(inputMax.value) < 50) {
        inputMin.value = '100';
        inputMax.value = '350';
      }
    } else if (modoAtual === '6') {
      faixaWrap.classList.remove('hidden');
      labelMin.textContent = 'Proteína Mínima (g)';
      labelMax.textContent = 'Proteína Máxima (g)';
      if (Number(inputMax.value) > 100) {
        inputMin.value = '5';
        inputMax.value = '25';
      }
    } else {
      faixaWrap.classList.add('hidden');
    }
  }

  function renderMapaSVG(raiz, idsVisitados, idsMatch, modoFaixa, tipo) {
    const wrap = document.getElementById('svg-tree-wrap');
    if (!raiz) {
      wrap.innerHTML = `<div class="empty-state" style="padding:24px">Árvore vazia para esta categoria.</div>`;
      return;
    }

    const nos = [];
    const arestas = [];
    const largura = 680;
    const profMax = 4;

    function coletar(no, nivel, x, span, parentPos) {
      if (!no || nivel > profMax) return;
      const y = 34 + (nivel - 1) * 52;
      const cod = no.alimentoNo ? no.alimentoNo.alimento.numero : -1;
      const nome = no.alimentoNo ? no.alimentoNo.alimento.descricao : '';

      let cor = '#cbd5e1';
      let textoCor = '#334155';
      if (!modoFaixa) {
        cor = tipo === 'proteina' ? '#fb7185' : '#ff8a3d';
        textoCor = '#ffffff';
      } else if (idsMatch && idsMatch.has(cod)) {
        cor = '#16a34a';
        textoCor = '#ffffff';
      } else if (idsVisitados && idsVisitados.has(cod)) {
        cor = '#f59e0b';
        textoCor = '#ffffff';
      }

      nos.push({ x, y, chave: no.chave, cor, textoCor, nome, cod });
      if (parentPos) {
        arestas.push({ x1: parentPos.x, y1: parentPos.y, x2: x, y2: y });
      }

      const nextSpan = span / 2;
      if (no.esquerda) coletar(no.esquerda, nivel + 1, x - nextSpan, nextSpan, { x, y });
      if (no.direita) coletar(no.direita, nivel + 1, x + nextSpan, nextSpan, { x, y });
    }

    coletar(raiz, 1, largura / 2, largura / 4, null);

    const unidade = tipo === 'proteina' ? 'g' : 'kcal';
    const svgLines = arestas
      .map(
        (a) =>
          `<line x1="${a.x1}" y1="${a.y1}" x2="${a.x2}" y2="${a.y2}" stroke="#e8c7a3" stroke-width="2" />`
      )
      .join('');

    const svgNodes = nos
      .map(
        (n) => `
        <g>
          <title>#${n.cod} ${escapeHTML(n.nome)} (${formatarNumero(n.chave, 1)} ${unidade})</title>
          <circle cx="${n.x}" cy="${n.y}" r="18" fill="${n.cor}" stroke="#ffffff" stroke-width="2.5" />
          <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${n.textoCor}">
            ${Number(n.chave).toFixed(0)}
          </text>
        </g>`
      )
      .join('');

    wrap.innerHTML = `<svg viewBox="0 0 ${largura} 230" role="img" aria-label="Visualização da Árvore Binária">${svgLines}${svgNodes}</svg>`;
  }

  function executarConsulta() {
    const aviso = document.getElementById('aviso-ajuste');
    aviso.classList.add('hidden');

    if (categoriaAtualId === null) {
      renderMapaSVG(null);
      document.getElementById('telemetry-stats').innerHTML = '';
      document.getElementById('tabela-arvore-body').innerHTML =
        `<tr><td colspan="5" class="empty-state">Nenhuma categoria disponível para consulta.</td></tr>`;
      return;
    }

    const meta = obterMetaCategoria(categoriaAtualId);
    const tipo = modoAtual === '4' || modoAtual === '6' ? 'proteina' : 'energia';
    const ehFaixa = modoAtual === '5' || modoAtual === '6';

    document.getElementById('badge-tipo-arvore').textContent =
      tipo === 'proteina' ? 'ArvoreProteinaNo' : 'ArvoreEnergiaNo';

    let resultado;
    if (ehFaixa) {
      const vMin = parseFloat(document.getElementById('input-min').value || '0');
      const vMax = parseFloat(document.getElementById('input-max').value || '0');
      resultado = sistema.buscarPorFaixaArvore(categoriaAtualId, tipo, vMin, vMax);
      if (resultado.ajustado) {
        document.getElementById('input-min').value = String(resultado.min);
        document.getElementById('input-max').value = String(resultado.max);
        aviso.textContent = `[INFO] Valores ajustados automaticamente: Min = ${formatarNumero(resultado.min, 1)}, Max = ${formatarNumero(resultado.max, 1)}.`;
        aviso.classList.remove('hidden');
      }
    } else {
      resultado = sistema.listarPorArvoreDecrescente(categoriaAtualId, tipo);
    }

    const taxaEconomia =
      resultado.totalNos > 0
        ? Math.max(0, Math.round(((resultado.totalNos - resultado.nosVisitados) / resultado.totalNos) * 100))
        : 0;

    document.getElementById('telemetry-stats').innerHTML = `
      <div class="stat-box">
        <span>Total de Nós na ABB</span>
        <strong>${resultado.totalNos}</strong>
      </div>
      <div class="stat-box">
        <span>Altura da Árvore</span>
        <strong>${resultado.altura}</strong>
      </div>
      <div class="stat-box">
        <span>Nós Visitados</span>
        <strong style="color:#d97706">${resultado.nosVisitados}</strong>
      </div>
      <div class="stat-box">
        <span>${ehFaixa ? 'Subárvores Podadas' : 'Percurso Completo'}</span>
        <strong style="color:#16a34a">${ehFaixa ? `${resultado.ramosPodados} (${taxaEconomia}% econom.)` : '100% (O(N))'}</strong>
      </div>
    `;

    renderMapaSVG(resultado.raiz, resultado.idsVisitados, resultado.idsMatch, ehFaixa, tipo);

    const titulos = {
      '3': `Opção 3 • Energia Decrescente em "${meta.nome}"`,
      '4': `Opção 4 • Proteína Decrescente em "${meta.nome}"`,
      '5': `Opção 5 • Faixa de Energia [${formatarNumero(resultado.min, 1)} a ${formatarNumero(resultado.max, 1)} kcal] em "${meta.nome}"`,
      '6': `Opção 6 • Faixa de Proteína [${formatarNumero(resultado.min, 2)} a ${formatarNumero(resultado.max, 2)} g] em "${meta.nome}"`
    };

    document.getElementById('resultados-titulo').textContent = titulos[modoAtual];
    document.getElementById('resultados-subtitulo').textContent = ehFaixa
      ? 'Busca em intervalo com poda de subárvores fora dos limites.'
      : 'Percurso recursivo Direita → Raiz → Esquerda na árvore indexada.';
    document.getElementById('resultados-total-pill').textContent = `${resultado.itens.length} encontrados`;

    const thead = document.getElementById('tabela-arvore-head');
    if (tipo === 'proteina') {
      thead.innerHTML = `<th>#</th><th>COD</th><th>Descrição do Alimento</th><th>Proteína (Chave ABB)</th><th>Energia</th>`;
    } else {
      thead.innerHTML = `<th>#</th><th>COD</th><th>Descrição do Alimento</th><th>Energia (Chave ABB)</th><th>Proteína</th>`;
    }

    const tbody = document.getElementById('tabela-arvore-body');
    if (resultado.itens.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="empty-state">
            <span class="empty-emoji">🌱</span>
            Nenhum alimento encontrado nesta faixa ou categoria.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = resultado.itens
      .map((item, idx) => {
        const colPrincipal =
          tipo === 'proteina'
            ? `<td><span class="badge-prot">${formatarNumero(item.proteina, 2)} g</span></td><td><span class="badge-kcal">${formatarNumero(item.energia, 2)} kcal</span></td>`
            : `<td><span class="badge-kcal">${formatarNumero(item.energia, 2)} kcal</span></td><td><span class="badge-prot">${formatarNumero(item.proteina, 2)} g</span></td>`;

        return `
          <tr>
            <td>${idx + 1}</td>
            <td><span class="badge-code">#${item.numero}</span></td>
            <td>${escapeHTML(item.descricao)}</td>
            ${colPrincipal}
          </tr>
        `;
      })
      .join('');
  }

  function configurarEventos() {
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        modoAtual = btn.dataset.modo;
        atualizarControlesModo();
        executarConsulta();
      });
    });

    document.getElementById('arvore-categoria').addEventListener('change', (e) => {
      categoriaAtualId = Number(e.target.value);
      executarConsulta();
    });

    document.getElementById('btn-executar-arvore').addEventListener('click', executarConsulta);
  }

  async function boot() {
    await sistema.inicializar();

    const params = new URLSearchParams(window.location.search);
    if (params.has('modo') && ['3', '4', '5', '6'].includes(params.get('modo'))) {
      modoAtual = params.get('modo');
    }
    if (params.has('cat')) {
      categoriaAtualId = Number(params.get('cat'));
    }

    renderHeader('arvores');
    renderFooter();
    popularSelectCategorias();
    atualizarControlesModo();
    configurarEventos();
    executarConsulta();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
