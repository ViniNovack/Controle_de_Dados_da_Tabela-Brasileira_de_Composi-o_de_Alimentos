/* ============================================================================
   LOGICA DA PAGINA DE CATEGORIAS & ALIMENTOS (OPCOES 1 E 2)
   ============================================================================ */

(function () {
  'use strict';

  const { sistema, obterMetaCategoria } = window.TacoEngine;
  const { renderHeader, renderFooter, escapeHTML, formatarNumero } = window.TacoUI;

  let categoriaSelecionadaId = null;
  let codigoDestacado = null;

  function renderListaCategorias() {
    const listaEl = document.getElementById('lista-categorias');
    const selectEl = document.getElementById('select-categoria');
    const totalLabel = document.getElementById('total-categorias-label');

    const categorias = sistema.listarCategorias();
    totalLabel.textContent = String(categorias.length);

    if (categorias.length === 0) {
      listaEl.innerHTML = `<div class="empty-state">Nenhuma categoria disponível.</div>`;
      selectEl.innerHTML = `<option value="">Sem categorias</option>`;
      categoriaSelecionadaId = null;
      renderAlimentosCategoria();
      return;
    }

    if (categoriaSelecionadaId === null || !categorias.some((c) => c.id === categoriaSelecionadaId)) {
      categoriaSelecionadaId = categorias[0].id;
    }

    listaEl.innerHTML = categorias
      .map(
        (cat) => `
        <button
          type="button"
          class="cat-item-btn ${cat.id === categoriaSelecionadaId ? 'active' : ''}"
          data-cat-id="${cat.id}"
        >
          <span class="cat-item-icon" style="background:${cat.fundo}; color:${cat.cor}">${cat.icone}</span>
          <span class="cat-item-text">
            <strong>[${String(cat.ordem).padStart(2, '0')}] ${escapeHTML(cat.nome)}</strong>
            <small>${cat.totalAlimentos} alimentos • ${formatarNumero(cat.mediaEnergia, 0)} kcal méd.</small>
          </span>
        </button>
      `
      )
      .join('');

    selectEl.innerHTML = categorias
      .map(
        (cat) =>
          `<option value="${cat.id}" ${cat.id === categoriaSelecionadaId ? 'selected' : ''}>
            [${cat.ordem}] ${escapeHTML(cat.nome)} (${cat.totalAlimentos})
          </option>`
      )
      .join('');

    listaEl.querySelectorAll('.cat-item-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        categoriaSelecionadaId = Number(btn.dataset.catId);
        codigoDestacado = null;
        renderListaCategorias();
        renderAlimentosCategoria();
      });
    });
  }

  function renderAlimentosCategoria() {
    const tbody = document.getElementById('tabela-alimentos-body');
    const nomeAtual = document.getElementById('cat-nome-atual');
    const iconeAtual = document.getElementById('cat-icone-atual');
    const resumoBar = document.getElementById('resumo-categoria');
    const linkArvore = document.getElementById('link-ir-arvore');

    if (categoriaSelecionadaId === null) {
      nomeAtual.textContent = 'Nenhuma categoria selecionada';
      iconeAtual.textContent = '🧺';
      resumoBar.innerHTML = '';
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">Nenhuma categoria cadastrada.</td></tr>`;
      return;
    }

    const meta = obterMetaCategoria(categoriaSelecionadaId);
    nomeAtual.textContent = meta.nome;
    iconeAtual.textContent = meta.icone;
    iconeAtual.style.background = meta.fundo;
    linkArvore.href = `../arvores/arvores.html?cat=${categoriaSelecionadaId}`;

    const todos = sistema.listarAlimentosCategoria(categoriaSelecionadaId);
    const filtro = document.getElementById('filtro-alimento-texto').value.trim().toLowerCase();

    const filtrados = filtro
      ? todos.filter(
          (a) =>
            a.descricao.toLowerCase().includes(filtro) ||
            String(a.numero).includes(filtro)
        )
      : todos;

    const maxEnergia = Math.max(1, ...todos.map((a) => a.energia));
    const maxProteina = Math.max(1, ...todos.map((a) => a.proteina));
    const mediaKcal = todos.length ? todos.reduce((acc, a) => acc + a.energia, 0) / todos.length : 0;
    const mediaProt = todos.length ? todos.reduce((acc, a) => acc + a.proteina, 0) / todos.length : 0;

    resumoBar.innerHTML = `
      <span class="summary-chip">📋 Listados: <strong>${filtrados.length}</strong> de ${todos.length}</span>
      <span class="summary-chip">🔥 Média de energia: <strong>${formatarNumero(mediaKcal, 1)} kcal</strong></span>
      <span class="summary-chip">💪 Média de proteína: <strong>${formatarNumero(mediaProt, 1)} g</strong></span>
    `;

    if (filtrados.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="empty-state">
            <span class="empty-emoji">🔍</span>
            Nenhum alimento encontrado para o filtro aplicado.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtrados
      .map((item, idx) => {
        const pctKcal = Math.min(100, Math.round((item.energia / maxEnergia) * 100));
        const pctProt = Math.min(100, Math.round((item.proteina / maxProteina) * 100));
        const destaque = codigoDestacado === item.numero ? 'row-highlight' : '';

        return `
          <tr class="${destaque}">
            <td>${idx + 1}</td>
            <td><span class="badge-code">#${item.numero}</span></td>
            <td>${escapeHTML(item.descricao)}</td>
            <td>
              <div class="bar-wrap">
                <div class="mini-bar"><div class="mini-bar-fill-kcal" style="width:${pctKcal}%"></div></div>
                <span class="badge-kcal">${formatarNumero(item.energia, 1)} kcal</span>
              </div>
            </td>
            <td>
              <div class="bar-wrap">
                <div class="mini-bar"><div class="mini-bar-fill-prot" style="width:${pctProt}%"></div></div>
                <span class="badge-prot">${formatarNumero(item.proteina, 1)} g</span>
              </div>
            </td>
            <td>
              <button class="btn btn-soft btn-ficha" type="button" data-cod="${item.numero}">Detalhes</button>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('.btn-ficha').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cod = Number(btn.dataset.cod);
        const alimento = todos.find((a) => a.numero === cod);
        if (alimento) abrirModalFicha(alimento, meta);
      });
    });
  }

  function abrirModalFicha(alimento, meta) {
    const modal = document.getElementById('modal-ficha');
    document.getElementById('ficha-categoria-pill').textContent = `${meta.icone} ${meta.nome}`;
    document.getElementById('ficha-titulo').textContent = alimento.descricao;
    document.getElementById('ficha-codigo').textContent = `#${alimento.numero}`;
    document.getElementById('ficha-energia').textContent = `${formatarNumero(alimento.energia, 2)} kcal`;
    document.getElementById('ficha-proteina').textContent = `${formatarNumero(alimento.proteina, 2)} g`;
    document.getElementById('ficha-ir-arvore').href = `../arvores/arvores.html?cat=${alimento.categoria}`;
    document.getElementById('ficha-ir-gerenciar').href = `../gerenciar/gerenciar.html?cat=${alimento.categoria}&cod=${alimento.numero}#opcao-8`;
    modal.classList.remove('hidden');
  }

  function configurarEventos() {
    document.getElementById('select-categoria').addEventListener('change', (e) => {
      categoriaSelecionadaId = Number(e.target.value);
      codigoDestacado = null;
      renderListaCategorias();
      renderAlimentosCategoria();
    });

    document.getElementById('filtro-alimento-texto').addEventListener('input', () => {
      renderAlimentosCategoria();
    });

    const modal = document.getElementById('modal-ficha');
    document.getElementById('fechar-modal-ficha').addEventListener('click', () => {
      modal.classList.add('hidden');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  }

  async function boot() {
    await sistema.inicializar();

    const params = new URLSearchParams(window.location.search);
    if (params.has('cat')) {
      categoriaSelecionadaId = Number(params.get('cat'));
    }
    if (params.has('cod')) {
      codigoDestacado = Number(params.get('cod'));
    }

    renderHeader('categorias');
    renderFooter();
    renderListaCategorias();
    renderAlimentosCategoria();
    configurarEventos();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
