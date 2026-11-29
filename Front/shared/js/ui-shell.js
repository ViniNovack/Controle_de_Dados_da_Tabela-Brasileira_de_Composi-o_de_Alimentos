/* ============================================================================
   UI SHELL - NAVEGACAO, STATUS DA SESSAO E NOTIFICACOES COMPARTILHADAS
   ============================================================================ */

(function (global) {
  'use strict';

  function renderHeader(paginaAtiva) {
    const header = document.getElementById('site-header');
    if (!header) return;

    const resumo = global.TacoEngine.sistema.obterResumoGeral();
    const statusClass = resumo.dadosModificados ? 'is-dirty' : 'is-clean';
    const statusTexto = resumo.dadosModificados
      ? `Alterado (${resumo.totalAlimentos} alimentos)`
      : `${resumo.totalAlimentos} alimentos • ${resumo.totalCategorias} categorias`;

    const links = [
      { id: 'inicio', href: '../inicio/inicio.html', icone: '🏠', texto: 'Início' },
      { id: 'categorias', href: '../categorias/categorias.html', icone: '🥗', texto: 'Categorias & Lista' },
      { id: 'arvores', href: '../arvores/arvores.html', icone: '🌳', texto: 'Árvores Binárias' },
      { id: 'gerenciar', href: '../gerenciar/gerenciar.html', icone: '⚙️', texto: 'Gerenciar & Salvar' }
    ];

    header.className = 'topbar';
    header.innerHTML = `
      <div class="topbar-inner">
        <a class="brand" href="../inicio/inicio.html">
          <span class="brand-icon" aria-hidden="true">🍽️</span>
          <span class="brand-text">
            <strong>TACO • NutriData</strong>
            <span>Tabela Brasileira de Composição de Alimentos</span>
          </span>
        </a>
        <nav class="nav-links" aria-label="Navegação principal">
          ${links
            .map(
              (link) => `
              <a class="nav-link ${paginaAtiva === link.id ? 'active' : ''}" href="${link.href}">
                <span aria-hidden="true">${link.icone}</span>
                <span>${link.texto}</span>
              </a>`
            )
            .join('')}
        </nav>
        <div class="topbar-status">
          <span class="status-pill ${statusClass}" id="global-status-pill" title="Fonte: ${escapeHTML(resumo.fonteDados)}">
            <span>${resumo.dadosModificados ? '🟠' : '🟢'}</span>
            <span>${statusTexto}</span>
          </span>
        </div>
      </div>
    `;
  }

  function renderFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    const resumo = global.TacoEngine.sistema.obterResumoGeral();

    footer.className = 'site-footer';
    footer.innerHTML = `
      <span>🥑 Projeto TACO • Estruturas em C (Listas Ligadas + Árvores Binárias de Busca)</span>
      <span>Fonte ativa: <strong>${escapeHTML(resumo.fonteDados)}</strong></span>
    `;
  }

  function atualizarStatusHeader(paginaAtiva) {
    renderHeader(paginaAtiva);
    renderFooter();
  }

  function showToast(mensagem, tipo = 'info') {
    let stack = document.getElementById('toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'toast-stack';
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }

    const toast = document.createElement('div');
    toast.className = `toast is-${tipo}`;
    toast.textContent = mensagem;
    stack.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatarNumero(valor, casas = 1) {
    return Number(valor || 0).toLocaleString('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas
    });
  }

  global.TacoUI = {
    renderHeader,
    renderFooter,
    atualizarStatusHeader,
    showToast,
    escapeHTML,
    formatarNumero
  };
})(window);
