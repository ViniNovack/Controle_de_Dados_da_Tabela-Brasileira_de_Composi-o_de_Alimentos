/* ============================================================================
   LOGICA DA PAGINA INICIAL (inicio/inicio.js)
   ============================================================================ */

(function () {
  'use strict';

  const { sistema, obterMetaCategoria } = window.TacoEngine;
  const { renderHeader, renderFooter, escapeHTML, formatarNumero } = window.TacoUI;

  function renderKPIs() {
    const kpiGrid = document.getElementById('kpi-grid');
    const resumo = sistema.obterResumoGeral();

    const maxE = resumo.maiorEnergia;
    const maxP = resumo.maiorProteina;

    kpiGrid.innerHTML = `
      <article class="kpi-card">
        <div class="kpi-top">
          <span>Categorias Ativas</span>
          <span class="kpi-emoji" style="background:#dcfce7">🥗</span>
        </div>
        <div class="kpi-value">${resumo.totalCategorias}</div>
        <div class="kpi-sub">Lista ligada em ordem alfabética</div>
      </article>

      <article class="kpi-card">
        <div class="kpi-top">
          <span>Alimentos Catalogados</span>
          <span class="kpi-emoji" style="background:#ffedd5">🍽️</span>
        </div>
        <div class="kpi-value">${resumo.totalAlimentos}</div>
        <div class="kpi-sub">Registros indexados nas ABBs</div>
      </article>

      <article class="kpi-card">
        <div class="kpi-top">
          <span>Maior Energia (Kcal)</span>
          <span class="kpi-emoji" style="background:#fef3c7">🔥</span>
        </div>
        <div class="kpi-value">${maxE ? formatarNumero(maxE.energia, 1) : '0,0'} <small style="font-size:0.9rem">kcal</small></div>
        <div class="kpi-sub" title="${maxE ? escapeHTML(maxE.descricao) : ''}">${maxE ? escapeHTML(maxE.descricao) : 'Nenhum alimento'}</div>
      </article>

      <article class="kpi-card">
        <div class="kpi-top">
          <span>Maior Proteína (g)</span>
          <span class="kpi-emoji" style="background:#ffe4e6">💪</span>
        </div>
        <div class="kpi-value">${maxP ? formatarNumero(maxP.proteina, 1) : '0,0'} <small style="font-size:0.9rem">g</small></div>
        <div class="kpi-sub" title="${maxP ? escapeHTML(maxP.descricao) : ''}">${maxP ? escapeHTML(maxP.descricao) : 'Nenhum alimento'}</div>
      </article>
    `;
  }

  function renderMosaicoCategorias() {
    const container = document.getElementById('categorias-mosaico');
    const categorias = sistema.listarCategorias();

    if (categorias.length === 0) {
      container.innerHTML = `
        <div class="card empty-state" style="grid-column: 1 / -1;">
          <span class="empty-emoji">🧺</span>
          Nenhuma categoria restante na sessão atual. Restaure a base em <strong>Gerenciar &amp; Salvar</strong>.
        </div>
      `;
      return;
    }

    container.innerHTML = categorias
      .map(
        (cat) => `
        <a class="mosaic-card" href="../categorias/categorias.html?cat=${cat.id}">
          <span class="mosaic-icon" style="background:${cat.fundo}; color:${cat.cor}">${cat.icone}</span>
          <div class="mosaic-info">
            <h3 title="${escapeHTML(cat.nome)}">${cat.ordem}. ${escapeHTML(cat.nome)}</h3>
            <span>${cat.totalAlimentos} alimentos • média ${formatarNumero(cat.mediaEnergia, 0)} kcal</span>
          </div>
        </a>
      `
      )
      .join('');
  }

  function configurarBuscaGlobal() {
    const input = document.getElementById('busca-global-input');
    const caixa = document.getElementById('busca-global-resultados');
    const todos = sistema.exportarRegistrosPlanos();

    input.addEventListener('input', () => {
      const termo = input.value.trim().toLowerCase();
      if (termo.length < 2) {
        caixa.classList.add('hidden');
        caixa.innerHTML = '';
        return;
      }

      const encontrados = todos
        .filter(
          (item) =>
            item.descricao.toLowerCase().includes(termo) ||
            String(item.numero) === termo
        )
        .slice(0, 12);

      if (encontrados.length === 0) {
        caixa.innerHTML = `<div class="empty-state" style="padding:16px">Nenhum alimento encontrado para "${escapeHTML(termo)}".</div>`;
        caixa.classList.remove('hidden');
        return;
      }

      caixa.innerHTML = encontrados
        .map((item) => {
          const meta = obterMetaCategoria(item.categoria);
          return `
            <a class="quick-item" href="../categorias/categorias.html?cat=${item.categoria}&cod=${item.numero}">
              <div class="quick-item-info">
                <strong>#${item.numero} • ${escapeHTML(item.descricao)}</strong>
                <small>${meta.icone} ${escapeHTML(meta.nome)}</small>
              </div>
              <div class="quick-item-badges">
                <span class="badge-kcal">${formatarNumero(item.energia, 1)} kcal</span>
                <span class="badge-prot">${formatarNumero(item.proteina, 1)} g</span>
              </div>
            </a>
          `;
        })
        .join('');
      caixa.classList.remove('hidden');
    });
  }

  async function boot() {
    await sistema.inicializar();
    renderHeader('inicio');
    renderFooter();
    renderKPIs();
    renderMosaicoCategorias();
    configurarBuscaGlobal();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
