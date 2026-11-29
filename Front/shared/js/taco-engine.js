/* ============================================================================
   TACO ENGINE - ESPELHO FIEL DAS ESTRUTURAS E ALGORITMOS EM C (P2)
   Estruturas: CategoriaNo (lista ligada), AlimentoNo (lista ligada),
               ArvoreEnergiaNo (ABB), ArvoreProteinaNo (ABB)
   Suporte nativo a leitura/escrita do binario Back/Dados/dados.bin (116 bytes)
   ============================================================================ */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'taco_p2_session_v1';
  const RECORD_SIZE = 116;
  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder('utf-8');

  const CATEGORIAS_META = [
    { id: 0, nome: 'Cereais e derivados', icone: '🌾', cor: '#d97706', fundo: '#fef3c7' },
    { id: 1, nome: 'Verduras, hortaliças e derivados', icone: '🥬', cor: '#15803d', fundo: '#dcfce7' },
    { id: 2, nome: 'Frutas e derivados', icone: '🍍', cor: '#ea580c', fundo: '#ffedd5' },
    { id: 3, nome: 'Gorduras e óleos', icone: '🫒', cor: '#65a30d', fundo: '#ecfccb' },
    { id: 4, nome: 'Pescados e frutos do mar', icone: '🐟', cor: '#0284c7', fundo: '#e0f2fe' },
    { id: 5, nome: 'Carnes e derivados', icone: '🥩', cor: '#be123c', fundo: '#ffe4e6' },
    { id: 6, nome: 'Leite e derivados', icone: '🧀', cor: '#ca8a04', fundo: '#fef9c3' },
    { id: 7, nome: 'Bebidas (alcoólicas e não alcoólicas)', icone: '🍹', cor: '#0d9488', fundo: '#ccfbf1' },
    { id: 8, nome: 'Ovos e derivados', icone: '🥚', cor: '#d97706', fundo: '#fef3c7' },
    { id: 9, nome: 'Produtos açucarados', icone: '🍯', cor: '#db2777', fundo: '#fce7f3' },
    { id: 10, nome: 'Miscelâneas', icone: '🧂', cor: '#7c3aed', fundo: '#ede9fe' },
    { id: 11, nome: 'Outros alimentos industrializados', icone: '🥫', cor: '#e11d48', fundo: '#ffe4e6' },
    { id: 12, nome: 'Alimentos preparados', icone: '🍲', cor: '#c2410c', fundo: '#ffedd5' },
    { id: 13, nome: 'Leguminosas e derivados', icone: '🫘', cor: '#166534', fundo: '#dcfce7' },
    { id: 14, nome: 'Nozes e sementes', icone: '🥜', cor: '#92400e', fundo: '#fef3c7' }
  ];

  function obterMetaCategoria(id) {
    return CATEGORIAS_META.find((item) => item.id === id) || {
      id,
      nome: 'Categoria inválida',
      icone: '🍽️',
      cor: '#5b4f74',
      fundo: '#f3e8ff'
    };
  }

  function obterNomeCategoria(id) {
    return obterMetaCategoria(id).nome;
  }

  function converterCategoriaTexto(texto) {
    const encontrado = CATEGORIAS_META.find((item) => item.nome === String(texto || '').trim());
    return encontrado ? encontrado.id : -1;
  }

  // Equivalente ao strcmp em C para strings UTF-8
  function strcmpUTF8(a, b) {
    const bytesA = textEncoder.encode(a);
    const bytesB = textEncoder.encode(b);
    const limite = Math.min(bytesA.length, bytesB.length);
    for (let i = 0; i < limite; i++) {
      if (bytesA[i] !== bytesB[i]) {
        return bytesA[i] - bytesB[i];
      }
    }
    return bytesA.length - bytesB.length;
  }

  // Parser do formato binario gerado pelo P1/P2 (struct Alimento = 116 bytes)
  function parseDadosBin(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    const totalBytes = arrayBuffer.byteLength;
    const registros = [];

    for (let offset = 0; offset + RECORD_SIZE <= totalBytes; offset += RECORD_SIZE) {
      const numero = view.getInt32(offset, true);
      const descBytes = new Uint8Array(arrayBuffer, offset + 4, 100);
      let fimTexto = descBytes.indexOf(0);
      if (fimTexto === -1) fimTexto = 100;
      const descricao = textDecoder.decode(descBytes.subarray(0, fimTexto));
      const energia = view.getFloat32(offset + 104, true);
      const proteina = view.getFloat32(offset + 108, true);
      const categoria = view.getInt32(offset + 112, true);

      registros.push({
        numero,
        descricao,
        energia: Number(energia.toFixed(4)),
        proteina: Number(proteina.toFixed(4)),
        categoria
      });
    }
    return registros;
  }

  // Parser de fallback do CSV (Back/Dados/alimentos.csv)
  function parseAlimentosCSV(csvText) {
    const linhas = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
    const registros = [];
    for (let i = 1; i < linhas.length; i++) {
      const partes = linhas[i].split(';');
      if (partes.length < 5) continue;
      const numero = parseInt(partes[0], 10);
      const descricao = partes[1].trim();
      const energia = parseFloat(partes[2].replace(',', '.'));
      const proteina = parseFloat(partes[3].replace(',', '.'));
      const categoria = converterCategoriaTexto(partes[4]);
      if (!Number.isNaN(numero) && categoria >= 0) {
        registros.push({ numero, descricao, energia, proteina, categoria });
      }
    }
    return registros;
  }

  // Constrói ArvoreEnergiaNo ou ArvoreProteinaNo exatamente como arvore_energia.c / arvore_proteina.c
  function inserirNoArvore(raiz, alimentoNo, campoChave) {
    const novo = {
      chave: alimentoNo.alimento[campoChave],
      alimentoNo,
      esquerda: null,
      direita: null
    };

    if (!raiz) return novo;

    let atual = raiz;
    while (atual) {
      if (alimentoNo.alimento[campoChave] < atual.chave) {
        if (!atual.esquerda) {
          atual.esquerda = novo;
          break;
        }
        atual = atual.esquerda;
      } else {
        if (!atual.direita) {
          atual.direita = novo;
          break;
        }
        atual = atual.direita;
      }
    }
    return raiz;
  }

  function calcularMetricasArvore(raiz) {
    if (!raiz) return { totalNos: 0, altura: 0 };
    const esq = calcularMetricasArvore(raiz.esquerda);
    const dir = calcularMetricasArvore(raiz.direita);
    return {
      totalNos: 1 + esq.totalNos + dir.totalNos,
      altura: 1 + Math.max(esq.altura, dir.altura)
    };
  }

  class TacoSistema {
    constructor() {
      this.categorias = null;
      this.dadosModificados = false;
      this.fonteDados = 'carregando';
      this.historico = [];
      this.pronto = false;
    }

    // Inserção ordenada na lista encadeada de alimentos e categorias (alimentos_lista.c & categorias_lista.c)
    inserirAlimentoCategoria(alimento) {
      const nomeAlvo = obterNomeCategoria(alimento.categoria);
      let anterior = null;
      let atual = this.categorias;

      while (atual && strcmpUTF8(obterNomeCategoria(atual.categoria), nomeAlvo) < 0) {
        anterior = atual;
        atual = atual.proxima;
      }

      if (!atual || atual.categoria !== alimento.categoria) {
        const novaCategoria = {
          categoria: alimento.categoria,
          alimentos: null,
          proxima: atual,
          arvoreEnergia: null,
          arvoreProteina: null
        };
        if (!anterior) {
          this.categorias = novaCategoria;
        } else {
          anterior.proxima = novaCategoria;
        }
        atual = novaCategoria;
      }

      const novoAlimento = { alimento: { ...alimento }, proximo: null };
      if (!atual.alimentos || strcmpUTF8(alimento.descricao, atual.alimentos.alimento.descricao) < 0) {
        novoAlimento.proximo = atual.alimentos;
        atual.alimentos = novoAlimento;
      } else {
        let pos = atual.alimentos;
        while (pos.proximo && strcmpUTF8(pos.proximo.alimento.descricao, alimento.descricao) <= 0) {
          pos = pos.proximo;
        }
        novoAlimento.proximo = pos.proximo;
        pos.proximo = novoAlimento;
      }
    }

    reconstruirArvoresCategoria(categoriaNo) {
      if (!categoriaNo) return;
      categoriaNo.arvoreEnergia = null;
      categoriaNo.arvoreProteina = null;

      let atual = categoriaNo.alimentos;
      while (atual) {
        categoriaNo.arvoreEnergia = inserirNoArvore(categoriaNo.arvoreEnergia, atual, 'energia');
        categoriaNo.arvoreProteina = inserirNoArvore(categoriaNo.arvoreProteina, atual, 'proteina');
        atual = atual.proximo;
      }
    }

    construirTodasArvores() {
      let cat = this.categorias;
      while (cat) {
        this.reconstruirArvoresCategoria(cat);
        cat = cat.proxima;
      }
    }

    carregarDeRegistros(registros, fonteDados, dadosModificados = false, historico = []) {
      this.categorias = null;
      for (const reg of registros) {
        this.inserirAlimentoCategoria(reg);
      }
      this.construirTodasArvores();
      this.fonteDados = fonteDados;
      this.dadosModificados = dadosModificados;
      this.historico = Array.isArray(historico) ? historico : [];
      this.pronto = true;
    }

    exportarRegistrosPlanos() {
      const lista = [];
      let cat = this.categorias;
      while (cat) {
        let al = cat.alimentos;
        while (al) {
          lista.push({ ...al.alimento });
          al = al.proximo;
        }
        cat = cat.proxima;
      }
      return lista;
    }

    salvarSessaoLocal() {
      try {
        const payload = {
          registros: this.exportarRegistrosPlanos(),
          dadosModificados: this.dadosModificados,
          fonteDados: this.fonteDados,
          historico: this.historico
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (err) {
        console.warn('Não foi possível salvar sessão no localStorage:', err);
      }
    }

    async inicializar(forcarOriginal = false) {
      if (!forcarOriginal) {
        try {
          const salvo = localStorage.getItem(STORAGE_KEY);
          if (salvo) {
            const parsed = JSON.parse(salvo);
            if (Array.isArray(parsed.registros)) {
              this.carregarDeRegistros(
                parsed.registros,
                parsed.dadosModificados ? 'Sessão editada (localStorage)' : (parsed.fonteDados || 'dados.bin'),
                Boolean(parsed.dadosModificados),
                parsed.historico || []
              );
              return this;
            }
          }
        } catch (err) {
          console.warn('Erro ao ler sessão salva:', err);
        }
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }

      try {
        const respBin = await fetch('../../Back/Dados/dados.bin', { cache: 'no-store' });
        if (respBin.ok) {
          const buffer = await respBin.arrayBuffer();
          const registros = parseDadosBin(buffer);
          if (registros.length > 0) {
            this.carregarDeRegistros(registros, 'Back/Dados/dados.bin (ao vivo)', false, []);
            this.salvarSessaoLocal();
            return this;
          }
        }
      } catch (_) {
        // Segue para o próximo método de carga
      }

      try {
        const respCsv = await fetch('../../Back/Dados/alimentos.csv', { cache: 'no-store' });
        if (respCsv.ok) {
          const texto = await respCsv.text();
          const registros = parseAlimentosCSV(texto);
          if (registros.length > 0) {
            this.carregarDeRegistros(registros, 'Back/Dados/alimentos.csv (ao vivo)', false, []);
            this.salvarSessaoLocal();
            return this;
          }
        }
      } catch (_) {
        // Segue para fallback embutido
      }

      if (Array.isArray(global.TACO_FALLBACK_RECORDS)) {
        this.carregarDeRegistros(global.TACO_FALLBACK_RECORDS, 'Base local embutida (file://)', false, []);
        this.salvarSessaoLocal();
        return this;
      }

      this.carregarDeRegistros([], 'Sem dados', false, []);
      return this;
    }

    // Opção 1: Lista todas as categorias na ordem da lista encadeada CategoriaNo
    listarCategorias() {
      const resultado = [];
      let cat = this.categorias;
      let indice = 1;
      while (cat) {
        const alimentos = this.obterAlimentosCategoriaArray(cat);
        const total = alimentos.length;
        const somaKcal = alimentos.reduce((acc, a) => acc + a.energia, 0);
        const somaProt = alimentos.reduce((acc, a) => acc + a.proteina, 0);
        const meta = obterMetaCategoria(cat.categoria);
        resultado.push({
          ordem: indice++,
          id: cat.categoria,
          nome: meta.nome,
          icone: meta.icone,
          cor: meta.cor,
          fundo: meta.fundo,
          totalAlimentos: total,
          mediaEnergia: total ? somaKcal / total : 0,
          mediaProteina: total ? somaProt / total : 0,
          noRef: cat
        });
        cat = cat.proxima;
      }
      return resultado;
    }

    obterCategoriaPorId(categoriaId) {
      let atual = this.categorias;
      while (atual) {
        if (atual.categoria === Number(categoriaId)) return atual;
        atual = atual.proxima;
      }
      return null;
    }

    obterAlimentosCategoriaArray(categoriaNo) {
      const itens = [];
      let al = categoriaNo ? categoriaNo.alimentos : null;
      while (al) {
        itens.push({ ...al.alimento });
        al = al.proximo;
      }
      return itens;
    }

    // Opção 2: Lista todos os alimentos de certa categoria em ordem alfabética (AlimentoNo)
    listarAlimentosCategoria(categoriaId) {
      const cat = this.obterCategoriaPorId(categoriaId);
      return this.obterAlimentosCategoriaArray(cat);
    }

    // Opção 3 e 4: Percurso Direita -> Raiz -> Esquerda na ABB
    listarPorArvoreDecrescente(categoriaId, tipo) {
      const cat = this.obterCategoriaPorId(categoriaId);
      if (!cat) return { itens: [], totalNos: 0, altura: 0, raiz: null };

      const raiz = tipo === 'proteina' ? cat.arvoreProteina : cat.arvoreEnergia;
      const itens = [];
      let nosVisitados = 0;

      function percorrer(no) {
        if (!no) return;
        percorrer(no.direita);
        nosVisitados++;
        if (no.alimentoNo) {
          itens.push({ ...no.alimentoNo.alimento });
        }
        percorrer(no.esquerda);
      }

      percorrer(raiz);
      const metricas = calcularMetricasArvore(raiz);
      return {
        itens,
        nosVisitados,
        ramosPodados: 0,
        totalNos: metricas.totalNos,
        altura: metricas.altura,
        raiz
      };
    }

    // Opção 5 e 6: Busca por faixa [min, max] na ABB com poda de subárvores
    buscarPorFaixaArvore(categoriaId, tipo, valorMin, valorMax) {
      const cat = this.obterCategoriaPorId(categoriaId);
      if (!cat) {
        return {
          itens: [],
          nosVisitados: 0,
          ramosPodados: 0,
          totalNos: 0,
          altura: 0,
          raiz: null,
          min: valorMin,
          max: valorMax,
          ajustado: false,
          idsVisitados: new Set(),
          idsMatch: new Set()
        };
      }

      let min = Number(valorMin);
      let max = Number(valorMax);
      let ajustado = false;
      if (min > max) {
        const tmp = min;
        min = max;
        max = tmp;
        ajustado = true;
      }

      const raiz = tipo === 'proteina' ? cat.arvoreProteina : cat.arvoreEnergia;
      const itens = [];
      let nosVisitados = 0;
      let ramosPodados = 0;
      const idsVisitados = new Set();
      const idsMatch = new Set();

      function buscar(no) {
        if (!no) return;
        nosVisitados++;
        if (no.alimentoNo) idsVisitados.add(no.alimentoNo.alimento.numero);

        if (no.chave > min) {
          buscar(no.esquerda);
        } else if (no.esquerda) {
          ramosPodados++;
        }

        if (no.chave >= min && no.chave <= max && no.alimentoNo) {
          itens.push({ ...no.alimentoNo.alimento });
          idsMatch.add(no.alimentoNo.alimento.numero);
        }

        if (no.chave <= max) {
          buscar(no.direita);
        } else if (no.direita) {
          ramosPodados++;
        }
      }

      buscar(raiz);
      const metricas = calcularMetricasArvore(raiz);
      return {
        itens,
        nosVisitados,
        ramosPodados,
        totalNos: metricas.totalNos,
        altura: metricas.altura,
        raiz,
        min,
        max,
        ajustado,
        idsVisitados,
        idsMatch
      };
    }

    // Opção 7: Remove uma categoria inteira
    removerCategoria(categoriaId) {
      const alvo = Number(categoriaId);
      let anterior = null;
      let atual = this.categorias;

      while (atual && atual.categoria !== alvo) {
        anterior = atual;
        atual = atual.proxima;
      }

      if (!atual) return { sucesso: false, removidos: 0 };

      const qtdAlimentos = this.obterAlimentosCategoriaArray(atual).length;
      const nome = obterNomeCategoria(alvo);

      if (!anterior) {
        this.categorias = atual.proxima;
      } else {
        anterior.proxima = atual.proxima;
      }

      this.dadosModificados = true;
      this.historico.unshift({
        tipo: 'categoria',
        horario: new Date().toLocaleTimeString('pt-BR'),
        descricao: `Categoria "${nome}" removida (${qtdAlimentos} alimentos liberados)`
      });
      this.salvarSessaoLocal();
      return { sucesso: true, nome, removidos: qtdAlimentos };
    }

    // Opção 8: Remove um alimento específico e reconstrói as duas árvores binárias
    removerAlimento(categoriaId, numeroAlimento) {
      const cat = this.obterCategoriaPorId(categoriaId);
      if (!cat || !cat.alimentos) return { sucesso: false };

      const codAlvo = Number(numeroAlimento);
      let anterior = null;
      let atual = cat.alimentos;

      while (atual && atual.alimento.numero !== codAlvo) {
        anterior = atual;
        atual = atual.proximo;
      }

      if (!atual) return { sucesso: false };

      const removido = { ...atual.alimento };
      if (!anterior) {
        cat.alimentos = atual.proximo;
      } else {
        anterior.proximo = atual.proximo;
      }

      this.reconstruirArvoresCategoria(cat);
      this.dadosModificados = true;
      this.historico.unshift({
        tipo: 'alimento',
        horario: new Date().toLocaleTimeString('pt-BR'),
        descricao: `Alimento #${removido.numero} "${removido.descricao}" removido de ${obterNomeCategoria(cat.categoria)} (ABBs reconstruídas)`
      });
      this.salvarSessaoLocal();
      return {
        sucesso: true,
        alimento: removido,
        metricasEnergia: calcularMetricasArvore(cat.arvoreEnergia),
        metricasProteina: calcularMetricasArvore(cat.arvoreProteina)
      };
    }

    // Opção 9: Gera buffer binário exato de 116 bytes por struct Alimento (compatível com Back/C/P2)
    gerarBufferBinario() {
      const registros = this.exportarRegistrosPlanos();
      const buffer = new ArrayBuffer(registros.length * RECORD_SIZE);
      const view = new DataView(buffer);
      const bytes = new Uint8Array(buffer);

      registros.forEach((item, index) => {
        const offset = index * RECORD_SIZE;
        view.setInt32(offset, item.numero, true);

        const encoded = textEncoder.encode(item.descricao || '');
        const maxLen = Math.min(encoded.length, 99);
        bytes.set(encoded.subarray(0, maxLen), offset + 4);
        bytes[offset + 4 + maxLen] = 0;

        view.setFloat32(offset + 104, item.energia, true);
        view.setFloat32(offset + 108, item.proteina, true);
        view.setInt32(offset + 112, item.categoria, true);
      });

      return new Blob([buffer], { type: 'application/octet-stream' });
    }

    gerarCSVAtualizado() {
      const registros = this.exportarRegistrosPlanos();
      const linhas = ['Numero;Descricao;Energia_Kcal;Proteina_g;Categoria'];
      for (const item of registros) {
        linhas.push(`${item.numero};${item.descricao};${item.energia};${item.proteina};${obterNomeCategoria(item.categoria)}`);
      }
      return new Blob(['\uFEFF' + linhas.join('\n')], { type: 'text/csv;charset=utf-8' });
    }

    obterResumoGeral() {
      const cats = this.listarCategorias();
      const todos = this.exportarRegistrosPlanos();
      let maiorEnergia = null;
      let maiorProteina = null;

      for (const a of todos) {
        if (!maiorEnergia || a.energia > maiorEnergia.energia) maiorEnergia = a;
        if (!maiorProteina || a.proteina > maiorProteina.proteina) maiorProteina = a;
      }

      return {
        totalCategorias: cats.length,
        totalAlimentos: todos.length,
        maiorEnergia,
        maiorProteina,
        dadosModificados: this.dadosModificados,
        fonteDados: this.fonteDados
      };
    }
  }

  global.TacoEngine = {
    CATEGORIAS_META,
    obterMetaCategoria,
    obterNomeCategoria,
    parseDadosBin,
    parseAlimentosCSV,
    calcularMetricasArvore,
    sistema: new TacoSistema()
  };
})(window);
