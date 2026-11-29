/* ============================================================================
   LOGICA DA PAGINA DE GERENCIAMENTO & PERSISTENCIA (OPCOES 7, 8 E 9)
   ============================================================================ */

(function () {
  'use strict';

  const { sistema, obterMetaCategoria, parseDadosBin, parseAlimentosCSV } = window.TacoEngine;
  const { atualizarStatusHeader, showToast, escapeHTML, formatarNumero } = window.TacoUI;

  let categoriaOp7Id = null;
  let categoriaOp8Id = null;

  function dispararDownload(blob, nomeArquivo) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nomeArquivo;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function atualizarSelectsCategorias() {
    const cats = sistema.listarCategorias();
    const sel7 = document.getElementById('rem-cat-select');
    const sel8 = document.getElementById('rem-al-cat-select');

    if (cats.length === 0) {
      sel7.innerHTML = `<option value="">Nenhuma categoria disponível</option>`;
      sel8.innerHTML = `<option value="">Nenhuma categoria disponível</option>`;
      categoriaOp7Id = null;
      categoriaOp8Id = null;
      document.getElementById('btn-remover-categoria').disabled = true;
      renderPreviewCategoriaOp7();
      renderTabelaRemoverAlimento();
      return;
    }

    document.getElementById('btn-remover-categoria').disabled = false;

    if (categoriaOp7Id === null || !cats.some((c) => c.id === categoriaOp7Id)) {
      categoriaOp7Id = cats[0].id;
    }
    if (categoriaOp8Id === null || !cats.some((c) => c.id === categoriaOp8Id)) {
      categoriaOp8Id = cats[0].id;
    }

    sel7.innerHTML = cats
      .map(
        (c) =>
          `<option value="${c.id}" ${c.id === categoriaOp7Id ? 'selected' : ''}>
            ${c.icone} ${escapeHTML(c.nome)} (${c.totalAlimentos} alimentos)
          </option>`
      )
      .join('');

    sel8.innerHTML = cats
      .map(
        (c) =>
          `<option value="${c.id}" ${c.id === categoriaOp8Id ? 'selected' : ''}>
            ${c.icone} ${escapeHTML(c.nome)} (${c.totalAlimentos} alimentos)
          </option>`
      )
      .join('');

    renderPreviewCategoriaOp7();
    renderTabelaRemoverAlimento();
  }

  function renderPreviewCategoriaOp7() {
    const preview = document.getElementById('rem-cat-preview');
    if (categoriaOp7Id === null) {
      preview.textContent = 'Não há categorias restantes para remover.';
      return;
    }
    const meta = obterMetaCategoria(categoriaOp7Id);
    const alimentos = sistema.listarAlimentosCategoria(categoriaOp7Id);
    preview.innerHTML = `
      ⚠️ ATENÇÃO: Todos os <strong>${alimentos.length}</strong> alimentos pertencentes a
      <strong>"${escapeHTML(meta.nome)}"</strong> e suas 2 árvores binárias serão removidos da sessão.
    `;
  }

  function renderTabelaRemoverAlimento() {
    const tbody = document.getElementById('tabela-remover-body');
    if (categoriaOp8Id === null) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Nenhuma categoria disponível.</td></tr>`;
      return;
    }

    const todos = sistema.listarAlimentosCategoria(categoriaOp8Id);
    const filtro = document.getElementById('rem-al-busca').value.trim().toLowerCase();
    const filtrados = filtro
      ? todos.filter((a) => a.descricao.toLowerCase().includes(filtro) || String(a.numero).includes(filtro))
      : todos;

    if (filtrados.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="empty-state">Nenhum alimento encontrado nesta categoria.</td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtrados
      .map(
        (item) => `
        <tr>
          <td><span class="badge-code">#${item.numero}</span></td>
          <td>${escapeHTML(item.descricao)}</td>
          <td><span class="badge-kcal">${formatarNumero(item.energia, 2)} kcal</span></td>
          <td><span class="badge-prot">${formatarNumero(item.proteina, 2)} g</span></td>
          <td>
            <button class="btn btn-berry btn-rem-alimento" type="button" data-cod="${item.numero}">
              Remover
            </button>
          </td>
        </tr>
      `
      )
      .join('');

    tbody.querySelectorAll('.btn-rem-alimento').forEach((btn) => {
      btn.addEventListener('click', () => {
        executarRemocaoAlimento(Number(btn.dataset.cod));
      });
    });
  }

  function executarRemocaoAlimento(codigo) {
    if (categoriaOp8Id === null || Number.isNaN(codigo) || codigo <= 0) {
      showToast('Informe um código numérico válido para remover.', 'danger');
      return;
    }

    const res = sistema.removerAlimento(categoriaOp8Id, codigo);
    const banner = document.getElementById('abb-rebuild-banner');

    if (!res.sucesso) {
      showToast(`Nenhum alimento com código #${codigo} foi encontrado nesta categoria.`, 'danger');
      return;
    }

    banner.innerHTML = `
      ✅ Alimento <strong>#${res.alimento.numero} (${escapeHTML(res.alimento.descricao)})</strong> removido!
      Árvores binárias reconstruídas: <strong>${res.metricasEnergia.totalNos} nós</strong>
      (Altura Energia: ${res.metricasEnergia.altura} | Altura Proteína: ${res.metricasProteina.altura}).
    `;
    banner.classList.remove('hidden');

    showToast(`Alimento #${codigo} removido e árvores reconstruídas!`, 'success');
    atualizarTudo();
  }

  function renderStatusSessao() {
    const box = document.getElementById('sessao-status-box');
    const resumo = sistema.obterResumoGeral();

    box.className = `session-box ${resumo.dadosModificados ? 'is-modified' : ''}`;
    box.innerHTML = resumo.dadosModificados
      ? `
        <div>🟠 <strong>Alterações pendentes detectadas</strong> (<code>dados_modificados = true</code>)</div>
        <div style="margin-top:4px">Registros ativos em memória: <strong>${resumo.totalAlimentos}</strong> em <strong>${resumo.totalCategorias}</strong> categorias.</div>
      `
      : `
        <div>🟢 <strong>Nenhuma alteração realizada na sessão</strong> (<code>dados_modificados = false</code>)</div>
        <div style="margin-top:4px">Base intacta com <strong>${resumo.totalAlimentos}</strong> alimentos em <strong>${resumo.totalCategorias}</strong> categorias.</div>
      `;
  }

  function renderHistorico() {
    const lista = document.getElementById('historico-lista');
    const pill = document.getElementById('log-count-pill');
    pill.textContent = `${sistema.historico.length} ${sistema.historico.length === 1 ? 'alteração' : 'alterações'}`;

    if (sistema.historico.length === 0) {
      lista.innerHTML = `<div class="empty-state" style="padding:20px">Nenhuma remoção realizada até o momento.</div>`;
      return;
    }

    lista.innerHTML = sistema.historico
      .map(
        (item) => `
        <div class="log-item">
          <span class="log-time">${escapeHTML(item.horario)}</span>
          <span>${item.tipo === 'categoria' ? '🗂️' : '🥗'} ${escapeHTML(item.descricao)}</span>
        </div>
      `
      )
      .join('');
  }

  function atualizarTudo() {
    atualizarStatusHeader('gerenciar');
    atualizarSelectsCategorias();
    renderStatusSessao();
    renderHistorico();
  }

  function configurarEventos() {
    document.getElementById('rem-cat-select').addEventListener('change', (e) => {
      categoriaOp7Id = Number(e.target.value);
      renderPreviewCategoriaOp7();
    });

    document.getElementById('rem-al-cat-select').addEventListener('change', (e) => {
      categoriaOp8Id = Number(e.target.value);
      renderTabelaRemoverAlimento();
    });

    document.getElementById('rem-al-busca').addEventListener('input', renderTabelaRemoverAlimento);

    // Opção 7: Modal de confirmação
    const modalCat = document.getElementById('modal-confirmar-cat');
    document.getElementById('btn-remover-categoria').addEventListener('click', () => {
      if (categoriaOp7Id === null) return;
      const meta = obterMetaCategoria(categoriaOp7Id);
      const qtd = sistema.listarAlimentosCategoria(categoriaOp7Id).length;
      document.getElementById('modal-cat-texto').textContent =
        `Deseja realmente remover a categoria "${meta.nome}" e todos os seus ${qtd} alimentos?`;
      modalCat.classList.remove('hidden');
    });

    document.getElementById('btn-cancelar-cat').addEventListener('click', () => {
      modalCat.classList.add('hidden');
      showToast('Operação de remoção cancelada pelo usuário.', 'info');
    });

    document.getElementById('btn-confirmar-cat').addEventListener('click', () => {
      const res = sistema.removerCategoria(categoriaOp7Id);
      modalCat.classList.add('hidden');
      if (res.sucesso) {
        showToast(`Categoria "${res.nome}" (${res.removidos} alimentos) removida!`, 'success');
        atualizarTudo();
      }
    });

    // Opção 8: Remoção por código digitado
    document.getElementById('btn-remover-por-codigo').addEventListener('click', () => {
      const val = Number(document.getElementById('rem-al-codigo-input').value);
      executarRemocaoAlimento(val);
    });

    // Opção 9: Encerrar e gerar dados.bin
    const modalOp9 = document.getElementById('modal-opcao9');
    const btnBaixarModal = document.getElementById('btn-baixar-bin-modal');

    document.getElementById('btn-encerrar-salvar').addEventListener('click', () => {
      const resumo = sistema.obterResumoGeral();
      const conteudo = document.getElementById('modal-opcao9-conteudo');

      if (resumo.dadosModificados) {
        const blob = sistema.gerarBufferBinario();
        dispararDownload(blob, 'dados.bin');
        conteudo.innerHTML = `
          <p><strong>[INFO]</strong> Foram detectadas alterações nos dados em memória.</p>
          <p><strong>[SUCESSO]</strong> Versão atualizada de <code>dados.bin</code> gerada com
          <strong>${resumo.totalAlimentos}</strong> registros (${resumo.totalAlimentos * 116} bytes)!</p>
          <p style="margin-bottom:0; color:var(--acai-muted)">Se desejar substituir a base do programa C, mova o arquivo baixado para <code>Back/Dados/dados.bin</code>.</p>
        `;
        btnBaixarModal.classList.remove('hidden');
        showToast('Versão atualizada de dados.bin gerada!', 'success');
      } else {
        conteudo.innerHTML = `
          <p><strong>[INFO]</strong> Nenhuma alteração foi realizada durante a sessão.</p>
          <p style="margin-bottom:0"><strong>[INFO]</strong> O arquivo original <code>dados.bin</code> foi mantido inalterado.</p>
        `;
        btnBaixarModal.classList.add('hidden');
        showToast('Nenhuma alteração detectada; dados.bin mantido inalterado.', 'info');
      }

      modalOp9.classList.remove('hidden');
    });

    btnBaixarModal.addEventListener('click', () => {
      dispararDownload(sistema.gerarBufferBinario(), 'dados.bin');
    });

    document.getElementById('btn-fechar-opcao9').addEventListener('click', () => {
      modalOp9.classList.add('hidden');
    });

    document.getElementById('btn-exportar-csv').addEventListener('click', () => {
      dispararDownload(sistema.gerarCSVAtualizado(), 'alimentos_atualizado.csv');
      showToast('CSV atualizado exportado com sucesso!', 'success');
    });

    document.getElementById('btn-restaurar-original').addEventListener('click', async () => {
      await sistema.inicializar(true);
      document.getElementById('abb-rebuild-banner').classList.add('hidden');
      showToast('Base original restaurada com sucesso!', 'success');
      atualizarTudo();
    });

    // Importar dados.bin ou alimentos.csv local
    document.getElementById('input-importar-arquivo').addEventListener('change', async (e) => {
      const arquivo = e.target.files && e.target.files[0];
      if (!arquivo) return;

      try {
        let registros = [];
        if (arquivo.name.toLowerCase().endsWith('.bin')) {
          const buffer = await arquivo.arrayBuffer();
          registros = parseDadosBin(buffer);
        } else {
          const texto = await arquivo.text();
          registros = parseAlimentosCSV(texto);
        }

        if (registros.length === 0) {
          showToast('Nenhum registro válido encontrado no arquivo selecionado.', 'danger');
          return;
        }

        sistema.carregarDeRegistros(registros, `Arquivo importado (${arquivo.name})`, false, []);
        sistema.salvarSessaoLocal();
        showToast(`${registros.length} alimentos carregados de ${arquivo.name}!`, 'success');
        atualizarTudo();
      } catch (err) {
        showToast('Falha ao ler o arquivo selecionado.', 'danger');
      }
    });
  }

  async function boot() {
    await sistema.inicializar();

    const params = new URLSearchParams(window.location.search);
    if (params.has('cat')) {
      categoriaOp7Id = Number(params.get('cat'));
      categoriaOp8Id = Number(params.get('cat'));
    }
    if (params.has('cod')) {
      document.getElementById('rem-al-codigo-input').value = params.get('cod');
    }

    configurarEventos();
    atualizarTudo();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
