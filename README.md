# 🥗 TACO • NutriData

> *"Dados bem organizados alimentam boas decisões."*

<p align="center">
  <img src="readme/Infogr%C3%A1fico%20TACO%20de%20Nutri%C3%A7%C3%A3o%20e%20Dados.png" alt="TACO • Controle de Dados da Tabela Brasileira de Composição de Alimentos" width="100%"/>
</p>

<p align="center">
  <a href="https://youtu.be/lNDtr2OM9dA">
    <img src="https://img.youtube.com/vi/lNDtr2OM9dA/maxresdefault.jpg" alt="Assista à demonstração do TACO NutriData no YouTube" width="70%"/>
  </a>
  <br/>
  <a href="https://youtu.be/lNDtr2OM9dA">▶️ <b>Assista à demonstração do projeto</b></a>
</p>

Um sistema que transforma a **Tabela Brasileira de Composição de Alimentos (TACO)** em uma base consultável e viva, com **listas encadeadas e árvores binárias de busca escritas em C** no núcleo e uma **interface web** que permite explorar cada estrutura e cada algoritmo de forma visual. Foram 597 alimentos, 15 categorias, 9 operações e um arquivo binário próprio para guardar tudo.

---

## 📑 Sumário

- [🎯 Visão Geral](#-visão-geral)
- [📊 O Projeto em Números](#-o-projeto-em-números)
- [🧰 Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [🧠 Parte Conceitual](#-parte-conceitual)
- [🧩 Arquitetura](#-arquitetura)
- [🔧 Parte Técnica](#-parte-técnica)
- [💻 Interface Web](#-interface-web)
- [✅ Conferências Realizadas](#-conferências-realizadas)
- [📁 Estrutura do Repositório](#-estrutura-do-repositório)
- [🚀 Como Executar](#-como-executar)
- [⏳ Evolução do Projeto](#-evolução-do-projeto)
- [📋 Regras e Divisão de Tarefas](#-regras-e-divisão-de-tarefas)
- [👥 Autores](#-autores)

---

## 🎯 Visão Geral

O TACO • NutriData organiza a Tabela Brasileira de Composição de Alimentos em uma base que vive inteiramente na memória do programa, estruturada em listas encadeadas e árvores binárias de busca. A partir dessa base, o sistema responde a nove operações, como listar categorias, ordenar alimentos por energia ou por proteína, filtrar por faixas de valores, remover registros e salvar o resultado em um arquivo binário.

O projeto nasceu como trabalho prático (RA2) da disciplina de **Programação Imperativa** da PUCPR, sob orientação do professor Alcides Calsavara, e foi desenvolvido por uma equipe de quatro integrantes. A primeira versão tinha uma interface de menu no terminal. Na versão atual, o repositório combina o núcleo em C, que é a referência de estruturas e algoritmos, com uma interface web que reproduz a mesma lógica em JavaScript para que o funcionamento interno das árvores possa ser visto na tela.

---

## 📊 O Projeto em Números

| 📦 Item | 🔢 Valor |
|---|---|
| Alimentos catalogados | 597 |
| Categorias | 15 |
| Tamanho de cada registro binário | 116 bytes |
| Tamanho do `dados.bin` | 69.252 bytes (597 × 116) |
| Operações do sistema | 9 |
| Estruturas por categoria | 1 sublista de alimentos e 2 árvores binárias de busca |
| Módulos em C | 1 conversor (P1), 4 módulos de estruturas (P2) e 1 de tipos |
| Páginas da interface web | 4 |
| Consultas conferidas contra força bruta | 240, sem nenhuma divergência |
| Maior energia da base | 884 kcal (Azeite, de dendê) |
| Maior proteína da base | 36,5 g (Pintado, assado) |
| Commits | 46 |

---

## 🧰 Tecnologias Utilizadas

![C](https://img.shields.io/badge/C-00599C?style=for-the-badge&logo=c&logoColor=white)
![GCC](https://img.shields.io/badge/GCC-A42E2B?style=for-the-badge&logo=gnu&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![VS Code](https://img.shields.io/badge/VS_Code-007ACC?style=for-the-badge&logo=visual-studio-code&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)

O núcleo foi escrito em **C11** e compilado com `gcc -Wall -Wextra -std=c11 -g3`, usando apenas a biblioteca padrão. A interface web é feita com **HTML, CSS e JavaScript puros**, sem frameworks e sem dependências externas além das fontes do Google Fonts (Nunito e JetBrains Mono).

---

## 🧠 Parte Conceitual

### 🍽️ O problema que o projeto resolve

A TACO reúne centenas de alimentos brasileiros, e cada um deles tem um código, uma descrição, a energia em quilocalorias, a quantidade de proteína em gramas e uma categoria. Na tabela original, esses valores são expressos por 100 g da parte comestível do alimento. Quem consulta uma base assim costuma fazer perguntas como "quais são os alimentos de uma categoria, em ordem alfabética?", "quais têm mais energia?" ou "quais têm entre 15 e 25 gramas de proteína?".

Cada uma dessas perguntas pede uma organização de dados diferente. Guardar tudo em um único vetor e reordenar a cada consulta seria simples, mas desperdiçaria trabalho a cada pergunta. O coração do projeto é escolher **a estrutura certa para cada tipo de pergunta** e deixar a ordem pronta antes de a pergunta chegar.

### 🔄 O caminho do dado

O mesmo conjunto de informações passa por três representações, e cada uma existe por um motivo.

| 🧭 Etapa | 📄 Representação | 💡 Por que existe |
|---|---|---|
| Origem | `alimentos.csv`, texto separado por ponto e vírgula | Legível por pessoas, fácil de transcrever e revisar |
| Persistência | `dados.bin`, registros de tamanho fixo | Leitura direta para a memória, sem precisar interpretar texto |
| Execução | Listas encadeadas e árvores na memória | Consulta rápida, inserção e remoção sem reorganizar tudo |

O programa **P1** faz a ponte entre o texto e o binário uma única vez, e o programa **P2** carrega o binário e monta as estruturas na memória a cada execução.

### 🔗 Listas encadeadas ordenadas

Existem dois níveis de lista. A **lista de categorias** é ordenada pelo nome da categoria, e cada categoria guarda uma **sublista de alimentos** ordenada pela descrição. A ordem alfabética não é resultado de uma ordenação feita depois, e sim uma propriedade da própria inserção, que percorre a lista até encontrar o ponto exato onde o novo elemento deve entrar. Alimentos com a mesma descrição entram depois dos que já existem, o que preserva a ordem de chegada.

As listas foram a escolha natural para esse papel porque crescem sob demanda com `malloc`, aceitam inserção e remoção no meio sem mover os demais elementos e mantêm a ordenação de forma barata, já que cada categoria tem poucas dezenas de alimentos. O preço é o acesso sequencial, e é justamente por isso que as buscas numéricas usam outra estrutura.

### 🌳 Árvores binárias de busca como índices

Cada categoria possui **duas árvores binárias de busca**, uma indexada pela energia e outra pela proteína. Elas funcionam como os índices de um banco de dados. A lista guarda os dados, e cada nó da árvore guarda apenas a chave numérica e um **ponteiro para o nó correspondente da lista**, sem copiar o alimento. Isso evita duplicação, mantém uma única fonte de verdade e explica por que, ao remover um alimento, as árvores da categoria precisam ser refeitas.

A regra de posicionamento é simples. Um valor estritamente menor que o da raiz vai para a subárvore esquerda, e um valor igual ou maior vai para a direita. A inserção é iterativa e usa um ponteiro para ponteiro, que avança pela árvore até encontrar o espaço vazio onde o novo nó deve ser ligado.

### 🔎 Percurso decrescente

O percurso em ordem de uma árvore de busca visita as chaves da menor para a maior. Para obter a ordem decrescente não é preciso ordenar nada, basta inverter o percurso e visitar a **direita, depois a raiz e depois a esquerda**. As opções 3 e 4 do sistema usam exatamente essa ideia, e o custo é proporcional ao número de alimentos da categoria.

### ✂️ Busca por faixa com poda

Nas opções 5 e 6 o usuário informa um valor mínimo e um máximo. Em vez de examinar todos os nós, o algoritmo usa a propriedade da árvore para **podar subárvores inteiras**. Se a chave do nó atual é menor ou igual ao mínimo, nada à esquerda dele pode estar na faixa, e se a chave é maior que o máximo, nada à direita pode estar. Se o usuário digitar os limites invertidos, o sistema os troca automaticamente e avisa.

Um exemplo real da base mostra o efeito. Ao buscar alimentos da categoria *Cereais e derivados* com energia entre 100 e 350 kcal, a árvore tem 63 nós, o algoritmo visita **29** deles, poda 3 ramos e devolve 24 alimentos. Em *Pescados e frutos do mar*, a busca de proteína entre 15 e 25 g visita 35 dos 50 nós e devolve 30 resultados. No pior caso a busca ainda percorre a categoria inteira, mas em faixas estreitas ela evita boa parte do trabalho.

### ⚖️ Quando a árvore não é equilibrada

As árvores deste projeto são **binárias de busca simples, sem balanceamento**, e a altura delas depende da ordem de inserção e da repetição de valores. Os alimentos são inseridos na ordem alfabética dos nomes, que não tem relação com a energia ou a proteína, e por isso o formato das árvores é irregular.

Os dados reais deixam isso muito claro. Em *Verduras, hortaliças e derivados*, com 99 alimentos, a altura mínima possível seria 7, mas a árvore de energia tem altura 14 e a de proteína tem altura 18. O caso mais extremo é o de *Bebidas*, em que 12 dos 14 itens têm proteína igual a zero e existem apenas 3 valores distintos. Como valores iguais sempre vão para a direita, a árvore de proteína dessa categoria virou uma cadeia com 14 nós e altura 14, na prática uma lista encadeada.

Árvores balanceadas, como AVL ou rubro-negras, garantiriam altura proporcional ao logaritmo do número de nós, mas ficam fora do escopo da disciplina. A interface web mostra a altura de cada árvore como telemetria, para que esse comportamento possa ser observado em vez de apenas descrito.

### 💾 Persistência binária

Gravar a `struct Alimento` diretamente em arquivo torna cada registro um bloco de exatos 116 bytes, e carregar a base passa a ser ler blocos desse tamanho um após o outro. O ganho é simplicidade e velocidade. A contrapartida é a portabilidade, porque o layout em bytes depende do compilador e da arquitetura (alinhamento, ordem dos bytes e tamanho do `enum`). Por isso o leitor em JavaScript define explicitamente cada deslocamento e a ordem *little-endian*, o que será detalhado na parte técnica.

### 🧯 Memória sob controle

Toda a memória é alocada dinamicamente, e todo `malloc` tem o resultado verificado. Quando algo falha no meio da carga, as estruturas parciais são liberadas e o ponteiro volta a `NULL`, o que evita deixar a base em um estado pela metade. Ao final do programa, a liberação percorre as categorias e, para cada uma, libera as duas árvores, a sublista de alimentos e o próprio nó da categoria, atendendo ao requisito da disciplina de que toda memória alocada deve ser devolvida.

### 📏 Regras da disciplina e estilo de código

O código foi escrito sob regras definidas pelo professor, e elas moldaram o estilo do projeto inteiro. Não há `break` nem `continue`, e os laços são controlados por **variáveis booleanas**. Cada função tem preferencialmente um único `return`, o que leva ao padrão de declarar uma variável de resultado no início e devolvê-la no fim. A função `main` fica isolada no `p2.c`, limitada a inicializar e chamar a interface, e todo o código é documentado com cabeçalhos que explicam objetivo, parâmetros e requisito atendido.

```c
bool inserir_alimento_categoria(CategoriaNo **inicio, Alimento alimento) {
    bool inserido = false;          /* resultado declarado no início */
    if (inicio != NULL) {
        /* ... corpo da função, sem break nem continue ... */
    }
    return inserido;                /* único ponto de saída */
}
```

### 🖥️ Do terminal para a web

A versão original do sistema era um **menu em terminal**, com as nove opções numeradas. Para a versão final, a equipe criou uma interface web, e a pergunta natural foi como reaproveitar o trabalho em C. Um navegador não executa C, então foi criado o **`taco-engine.js`, um espelho fiel das estruturas e dos algoritmos do núcleo**. Os tipos têm os mesmos nomes e os mesmos campos, as inserções seguem a mesma lógica e as nove operações têm o mesmo comportamento.

O núcleo em C continua sendo a referência. A equivalência entre as duas implementações foi conferida, e as contagens, os nós e as alturas das árvores são idênticos nas 15 categorias.

---

## 🧩 Arquitetura

O fluxo completo do dado, do arquivo de texto até as operações, é este.

```mermaid
flowchart LR
    CSV["alimentos.csv<br/>597 linhas"] -->|"P1 converte"| BIN[("dados.bin<br/>597 x 116 bytes")]
    BIN -->|"carregar_dados_binario"| MEM["Memória do programa"]
    MEM --> CAT["Lista de categorias<br/>ordem alfabética"]
    CAT --> SUB["Sublista de alimentos<br/>ordem alfabética"]
    CAT --> ABBE["ABB de energia"]
    CAT --> ABBP["ABB de proteína"]
    BIN -.->|"fetch no navegador"| WEB["taco-engine.js<br/>interface web"]
```

E a organização na memória, para cada categoria, é esta.

```text
CategoriaNo (lista encadeada, ordenada pelo nome da categoria)
 ├── alimentos ───────► AlimentoNo ──► AlimentoNo ──► ...   (ordem alfabética)
 ├── arvore_energia ──► ArvoreEnergiaNo   (ABB pela energia em kcal)
 │                       └─ cada nó aponta para um AlimentoNo da sublista
 └── arvore_proteina ─► ArvoreProteinaNo  (ABB pela proteína em g)
                         └─ cada nó aponta para um AlimentoNo da sublista
```

---

## 🔧 Parte Técnica

### 🧱 O registro `Alimento`

Toda a base gira em torno de uma estrutura simples, definida em `Back/C/alimento.h`, com um `enum` de 15 categorias.

```c
typedef enum {
    CEREAIS_E_DERIVADOS, VERDURAS_HORTALICAS_E_DERIVADOS, FRUTAS_E_DERIVADOS,
    GORDURAS_E_OLEOS, PESCADOS_E_FRUTOS_DO_MAR, CARNES_E_DERIVADOS,
    LEITE_E_DERIVADOS, BEBIDAS, OVOS_E_DERIVADOS, PRODUTOS_ACUCARADOS,
    MISCELANEAS, OUTROS_ALIMENTOS_INDUSTRIALIZADOS, ALIMENTOS_PREPARADOS,
    LEGUMINOSAS_E_DERIVADOS, NOZES_E_SEMENTES
} Categoria;

typedef struct {
    int numero;
    char descricao[100];
    float energia;
    float proteina;
    Categoria categoria;
} Alimento;
```

Os campos ocupam os 116 bytes do registro da seguinte forma, sem nenhum byte de preenchimento entre eles.

| 📍 Deslocamento | 📏 Tamanho | 🏷️ Campo | 🔤 Tipo |
|---|---|---|---|
| 0 | 4 bytes | `numero` | `int` |
| 4 | 100 bytes | `descricao` | `char[100]` |
| 104 | 4 bytes | `energia` | `float` |
| 108 | 4 bytes | `proteina` | `float` |
| 112 | 4 bytes | `categoria` | `enum` |

As funções `obter_nome_categoria` e `converter_categoria` fazem a tradução entre o `enum` e o texto da categoria usado no CSV, e a segunda devolve `false` quando o texto não corresponde a nenhuma das 15 categorias.

### 🔄 P1, o conversor de CSV para binário

O arquivo `alimentos.csv` usa ponto e vírgula como separador, termina as linhas com CRLF e tem esta aparência.

```text
Numero;Descricao;Energia_Kcal;Proteina_g;Categoria
1;Arroz, integral, cozido;124;2.6;Cereais e derivados
2;Arroz, integral, cru;360;7.3;Cereais e derivados
```

O P1 descarta o cabeçalho e lê cada linha com um único `sscanf`, cujo formato respeita as vírgulas dentro da descrição e os finais de linha do Windows. Cada registro válido é gravado com `fwrite`.

```c
while (fgets(linha, sizeof(linha), arquivo_texto) != NULL) {
    if (sscanf(linha, "%d;%99[^;];%f;%f;%99[^\r\n]",
               &alimento.numero, alimento.descricao,
               &alimento.energia, &alimento.proteina,
               categoria_texto) == 5) {
        if (converter_categoria(categoria_texto, &alimento.categoria)) {
            fwrite(&alimento, sizeof(Alimento), 1, arquivo_binario);
            total_convertidos++;
        }
    }
}
```

Se algum dos arquivos não puder ser aberto, o programa mostra uma mensagem de erro crítico e encerra com `exit(1)`, atendendo ao requisito de tratamento de exceções. Ao terminar com sucesso, ele informa o total gravado, que na base atual é 597.

### 📚 Lista de alimentos

A inserção ordenada compara as descrições com `strcmp` e trata separadamente o início da lista e o meio. O uso de `<= 0` no laço faz com que descrições iguais fiquem depois das já existentes.

```c
if (*inicio == NULL || strcmp(alimento.descricao, (*inicio)->alimento.descricao) < 0) {
    novo->proximo = *inicio;       /* entra no começo da lista */
    *inicio = novo;
} else {
    AlimentoNo *atual = *inicio;
    while (atual->proximo != NULL &&
           strcmp(atual->proximo->alimento.descricao, alimento.descricao) <= 0) {
        atual = atual->proximo;
    }
    novo->proximo = atual->proximo; /* entra no meio ou no fim */
    atual->proximo = novo;
}
```

### 🗂️ Lista de categorias

A lista de categorias é percorrida por um **ponteiro para ponteiro**, o que permite inserir um nó no começo, no meio ou no fim com o mesmo código. A categoria só ganha um nó na primeira vez em que aparece um alimento dela, e se a inserção do alimento falhar, o nó recém-criado é desfeito.

```c
CategoriaNo **posicao = inicio;
const char *nome_categoria = obter_nome_categoria(alimento.categoria);

while (*posicao != NULL &&
       strcmp(obter_nome_categoria((*posicao)->categoria), nome_categoria) < 0) {
    posicao = &(*posicao)->proxima;
}
if (*posicao == NULL || (*posicao)->categoria != alimento.categoria) {
    /* cria o nó da categoria e o liga em *posicao */
}
```

### 🌲 Árvores binárias de busca

As duas árvores têm o mesmo código, trocando apenas o campo usado como chave. O nó guarda a chave e o ponteiro para o `AlimentoNo` da lista.

```c
typedef struct ArvoreEnergiaNo {
    float energia;
    AlimentoNo *alimento;                 /* aponta para o nó da lista */
    struct ArvoreEnergiaNo *esquerda;
    struct ArvoreEnergiaNo *direita;
} ArvoreEnergiaNo;

bool inserir_arvore_energia(ArvoreEnergiaNo **raiz, AlimentoNo *alimento) {
    ArvoreEnergiaNo **posicao = raiz;
    while (*posicao != NULL) {
        if (alimento->alimento.energia < (*posicao)->energia) {
            posicao = &(*posicao)->esquerda;
        } else {
            posicao = &(*posicao)->direita;
        }
    }
    /* aloca o novo nó e o liga em *posicao */
}
```

A liberação usa um percurso recursivo em pós-ordem, que libera as duas subárvores antes de liberar o próprio nó.

### 📥 Carga da base

A função `carregar_dados_binario` lê o arquivo registro por registro, insere cada alimento na estrutura de categorias e só depois constrói as árvores. Se qualquer etapa falhar, tudo o que foi alocado é liberado.

```c
FILE *arquivo = fopen(caminho_arquivo, "rb");
Alimento alimento;
while (sucesso && fread(&alimento, sizeof(Alimento), 1, arquivo) == 1) {
    sucesso = inserir_alimento_categoria(categorias, alimento);
}
if (sucesso) {
    sucesso = construir_arvores(*categorias);   /* percorre cada categoria e cada alimento */
}
if (!sucesso) {
    liberar_categorias(*categorias);            /* desfaz tudo em caso de falha */
    *categorias = NULL;
}
```

### 🔢 As nove operações

| 🔘 Opção | ⚙️ Operação | 🏗️ Estrutura usada | ⏱️ Custo típico |
|---|---|---|---|
| 1 | Listar todas as categorias | Lista de categorias | Proporcional ao número de categorias |
| 2 | Alimentos de uma categoria em ordem alfabética | Sublista de alimentos | Proporcional aos alimentos da categoria (k) |
| 3 | Energia decrescente | ABB de energia, percurso direita, raiz, esquerda | k |
| 4 | Proteína decrescente | ABB de proteína, percurso direita, raiz, esquerda | k |
| 5 | Faixa de energia | ABB de energia com poda | Altura mais resultados, k no pior caso |
| 6 | Faixa de proteína | ABB de proteína com poda | Altura mais resultados, k no pior caso |
| 7 | Remover uma categoria | Lista de categorias e liberação da categoria | Categorias mais k |
| 8 | Remover um alimento | Sublista e reconstrução das duas ABBs | k na busca e k vezes a altura na reconstrução |
| 9 | Encerrar e salvar `dados.bin` | Percorre tudo e grava 116 bytes por alimento | Total de alimentos (n) |

O algoritmo de busca por faixa, em sua versão original em C, tem apenas três decisões, que são podar à esquerda, processar o nó e podar à direita.

```c
void buscar_arvore_proteina_faixa(const ArvoreProteinaNo *raiz,
                                  float valor_minimo, float valor_maximo,
                                  int *contador) {
    if (raiz != NULL) {
        if (raiz->proteina > valor_minimo) {           /* poda a esquerda */
            buscar_arvore_proteina_faixa(raiz->esquerda, valor_minimo, valor_maximo, contador);
        }
        if (raiz->proteina >= valor_minimo && raiz->proteina <= valor_maximo) {
            (*contador)++;                             /* nó dentro da faixa */
            /* imprime o alimento */
        }
        if (raiz->proteina <= valor_maximo) {          /* poda a direita */
            buscar_arvore_proteina_faixa(raiz->direita, valor_minimo, valor_maximo, contador);
        }
    }
}
```

### 📐 Dados reais das estruturas

Medidas feitas sobre o `dados.bin` atual, com as categorias na ordem em que aparecem na lista encadeada. O número de nós de cada árvore é sempre igual ao número de alimentos da categoria, pois cada alimento é indexado uma vez em cada árvore.

| 🥣 Categoria | 🍽️ Alimentos | 🔥 Altura ABB energia | 💪 Altura ABB proteína |
|---|---|---|---|
| Alimentos preparados | 32 | 9 | 7 |
| Bebidas (alcoólicas e não alcoólicas) | 14 | 7 | 14 |
| Carnes e derivados | 123 | 15 | 13 |
| Cereais e derivados | 63 | 13 | 11 |
| Frutas e derivados | 96 | 12 | 15 |
| Gorduras e óleos | 14 | 8 | 13 |
| Leguminosas e derivados | 30 | 9 | 9 |
| Leite e derivados | 24 | 7 | 9 |
| Miscelâneas | 9 | 7 | 6 |
| Nozes e sementes | 11 | 7 | 8 |
| Outros alimentos industrializados | 5 | 3 | 4 |
| Ovos e derivados | 7 | 5 | 5 |
| Pescados e frutos do mar | 50 | 9 | 12 |
| Produtos açucarados | 20 | 8 | 7 |
| Verduras, hortaliças e derivados | 99 | 14 | 18 |
| **Total** | **597** | | |

### 🟨 O motor em JavaScript

O arquivo `Front/shared/js/taco-engine.js` espelha o núcleo em C. A correspondência entre os dois lados é direta.

| 🔗 Conceito | 🅲 Em C | 🟨 Em JavaScript |
|---|---|---|
| Nó de categoria | `CategoriaNo` | `{ categoria, alimentos, proxima, arvoreEnergia, arvoreProteina }` |
| Nó de alimento | `AlimentoNo` | `{ alimento, proximo }` |
| Nó da árvore | `ArvoreEnergiaNo` e `ArvoreProteinaNo` | `{ chave, alimentoNo, esquerda, direita }` |
| Comparação de textos | `strcmp` | `strcmpUTF8`, que compara os bytes UTF-8 |
| Carga do binário | `carregar_dados_binario` | `parseDadosBin` e `carregarDeRegistros` |
| Gravação do binário | `fwrite` | `gerarBufferBinario` |

A leitura do `dados.bin` no navegador usa um `DataView` e define cada deslocamento do registro de 116 bytes, sempre em *little-endian*.

```javascript
const numero   = view.getInt32(offset, true);              // bytes 0 a 3
const descBytes = new Uint8Array(arrayBuffer, offset + 4, 100);
let fimTexto = descBytes.indexOf(0);                       // termina no byte nulo
const descricao = textDecoder.decode(descBytes.subarray(0, fimTexto));
const energia   = view.getFloat32(offset + 104, true);
const proteina  = view.getFloat32(offset + 108, true);
const categoria = view.getInt32(offset + 112, true);
```

O `strcmpUTF8` existe por um detalhe sutil. Para que a ordem alfabética do JavaScript seja idêntica à do `strcmp` em C, os textos são comparados byte a byte em UTF-8, em vez de usar a comparação de idioma do navegador, que ordenaria acentos de outra forma.

**Carga em cascata.** Ao abrir qualquer página, o motor procura os dados em quatro lugares, nesta ordem.

1. A sessão salva no `localStorage`, que guarda as edições feitas pelo usuário.
2. O arquivo `Back/Dados/dados.bin`, buscado com `fetch` (modo "ao vivo").
3. O arquivo `Back/Dados/alimentos.csv`, como alternativa de texto.
4. Um snapshot embutido em `taco-fallback.js`, gerado a partir do `dados.bin`, que permite abrir o site com duplo clique (protocolo `file://`), quando o navegador não deixa usar `fetch`.

A fonte ativa aparece no rodapé de cada página, o que permite saber de onde os dados estão vindo.

**Escrita.** A opção 9 gera um binário com exatamente 116 bytes por alimento, trunca descrições em 99 bytes mais o terminador nulo e oferece o download do `dados.bin`. O sistema também exporta um CSV atualizado, com marca de ordem de bytes UTF-8 para que os acentos abram corretamente em planilhas.

### 🔬 Observações técnicas

Algumas características do projeto merecem registro, pois ajudam a entender o comportamento do sistema.

- **Registro não zerado no P1.** A variável `alimento` não é zerada entre as leituras, então os bytes depois do terminador nulo da descrição podem conter resíduos. Isso não afeta a leitura, porque tudo depois do `\0` é ignorado, mas faz o `dados.bin` não ser idêntico byte a byte entre execuções, mesmo com os mesmos registros.
- **Chaves repetidas.** Como valores iguais vão sempre para a direita, categorias com muitos valores repetidos produzem árvores degeneradas, como visto em *Bebidas* e *Gorduras e óleos*.
- **Sem balanceamento.** A altura das árvores varia conforme os dados, e o pior caso de uma busca é percorrer a categoria inteira.

---

## 💻 Interface Web

A interface se chama **TACO • NutriData** e tem quatro páginas, ligadas por um cabeçalho comum que mostra o estado da sessão, em verde quando os dados estão intactos e em laranja quando foram alterados.

| 📄 Página | ✨ O que oferece |
|---|---|
| **Início** | Busca global de alimentos em toda a tabela, painéis com categorias ativas, alimentos catalogados, maior energia e maior proteína, cartões das 9 operações e mosaico de categorias |
| **Categorias & Lista** | Lista lateral de categorias, filtro por nome ou código, resumo da categoria, tabela em ordem alfabética e uma ficha detalhada de cada alimento com atalhos para as árvores e para a remoção |
| **Árvores Binárias** | Abas para as opções 3, 4, 5 e 6, escolha da categoria, campos de mínimo e máximo, **telemetria da árvore** (total de nós, altura, nós visitados e ramos podados com a economia em porcentagem) e um **mapa SVG da árvore** com os quatro primeiros níveis, destacando os nós visitados e os que atendem à consulta |
| **Gerenciar & Salvar** | Remoção de categoria com confirmação "1 - Sim / 2 - Não", como no menu original, remoção de alimento por código com aviso de reconstrução das árvores, download do `dados.bin` e do CSV, importação de arquivo local, restauração da base original e um registro das alterações da sessão |

A identidade visual segue a ideia de alimentos frescos, com uma paleta inspirada em tangerina, abacate, pitaya, manga e açaí, definida como variáveis CSS em `global.css`. A tipografia combina **Nunito** para os textos e **JetBrains Mono** para códigos e valores.

---

## ✅ Conferências Realizadas

Durante a documentação do projeto, o código foi compilado, executado e comparado em diferentes frentes. Essas conferências foram feitas à parte e não fazem parte do repositório.

| 🔍 O que foi conferido | 📋 Resultado |
|---|---|
| Compilação do P1 com `-Wall -Wextra -std=c11` | Sem nenhum aviso |
| Execução do P1 sobre o `alimentos.csv` | 597 alimentos convertidos, com os mesmos registros do `dados.bin` versionado |
| Módulos de P2 (listas, árvores e carga) sob AddressSanitizer, UndefinedBehaviorSanitizer e LeakSanitizer | Sem erros de memória e sem vazamentos |
| Núcleo em C contra motor em JavaScript | Mesmas contagens, mesmos nós e mesmas alturas nas 15 categorias |
| 240 consultas (percurso decrescente e busca por faixa, 15 categorias, 2 chaves, 8 faixas) contra força bruta | Nenhuma divergência |
| Remoção de um alimento | As duas árvores da categoria passam de 63 para 62 nós |
| Remoção de uma categoria com 11 alimentos | Sistema vai de 15 para 14 categorias e de 597 para 585 alimentos |
| Binário exportado pelo JavaScript lido pelos módulos em C | 14 categorias e 585 alimentos carregados corretamente |
| Páginas e dados servidos por HTTP a partir da raiz do repositório | `dados.bin` e `alimentos.csv` acessíveis pelo caminho esperado |
| Versão de terminal do commit `c941f19` | Compila e exibe o menu, e a opção 1 lista as 15 categorias |

---

## 📁 Estrutura do Repositório

```text
Controle_de_Dados_da_Tabela-Brasileira_de_Composi-o_de_Alimentos/
├── .vscode/
│   └── tasks.json                     # Tarefas de compilação do P1 e do P2
├── Back/
│   ├── C/
│   │   ├── alimento.h / alimento.c    # Enum Categoria, struct Alimento e conversões
│   │   ├── P1/
│   │   │   ├── p1.c                   # Chama o conversor
│   │   │   └── funcoes/               # P1_funcoes.h / P1_funcoes.c (CSV para binário)
│   │   └── P2/
│   │       ├── p2.c                   # main isolada (carrega a base e chama a interface)
│   │       ├── categorias_lista/      # Lista de categorias e carga do binário
│   │       ├── alimentos_lista/       # Lista de alimentos ordenada por descrição
│   │       ├── arvore_energia/        # ABB indexada pela energia (kcal)
│   │       └── arvore_proteina/       # ABB indexada pela proteína (g)
│   └── Dados/
│       ├── alimentos.csv              # Base textual (597 alimentos)
│       └── dados.bin                  # Base binária (597 x 116 bytes)
├── Front/
│   ├── index.html                     # Redireciona para a página inicial
│   ├── inicio/                        # Painel, busca global e cartões das operações
│   ├── categorias/                    # Categorias, lista alfabética e ficha do alimento
│   ├── arvores/                       # Operações 3 a 6, telemetria e mapa SVG da ABB
│   ├── gerenciar/                     # Operações 7 a 9, histórico e importação
│   └── shared/
│       ├── css/global.css             # Sistema visual
│       └── js/
│           ├── taco-engine.js         # Espelho das estruturas e algoritmos em C
│           ├── taco-fallback.js       # Snapshot da base para abrir via file://
│           └── ui-shell.js            # Cabeçalho, rodapé, avisos e formatação
├── docs/
│   └── pagina_inicial.png             # Captura da página inicial
└── README.md
```

---

## 🚀 Como Executar

### 🌐 Interface web

Para que o navegador consiga ler o `dados.bin` diretamente, sirva a **raiz do repositório** por HTTP.

```bash
git clone https://github.com/ViniNovack/Controle_de_Dados_da_Tabela-Brasileira_de_Composi-o_de_Alimentos.git
cd Controle_de_Dados_da_Tabela-Brasileira_de_Composi-o_de_Alimentos

python -m http.server 8000
```

Em seguida, abra `http://localhost:8000/Front/index.html`. A fonte ativa, mostrada no rodapé, será `Back/Dados/dados.bin (ao vivo)`.

Também é possível abrir o `Front/index.html` com duplo clique. Nesse caso o navegador não permite o `fetch`, e o sistema usa o snapshot embutido, indicado no rodapé como `Base local embutida (file://)`.

### 🔄 P1, conversão do CSV para binário

O P1 usa caminhos relativos, então deve ser executado de dentro de `Back/C/P1`.

```bash
cd Back/C/P1
gcc -Wall -Wextra -std=c11 -g3 p1.c funcoes/P1_funcoes.c ../alimento.c -o p1
./p1
```

A saída esperada é a confirmação da conversão com o total de 597 alimentos gravados em `Back/Dados/dados.bin`. No VS Code, o mesmo resultado sai com `Ctrl + Shift + B` e a tarefa **Compilar Projeto P1**.

### 🖥️ P2 com menu de terminal

O `p2.c` ainda inclui `Front/front.h`, que continha o menu de terminal e foi removido no commit `9c1cd86`, quando a interface web passou a ocupar a pasta `Front`. Por isso, a versão de terminal deve ser compilada a partir do último commit que a contém, o `c941f19`.

```bash
git checkout c941f19

mkdir -p Back/C/P2/output
gcc -Wall -Wextra -std=c11 -g3 \
    Back/C/P2/p2.c \
    Back/C/P2/categorias_lista/categorias_lista.c \
    Back/C/P2/alimentos_lista/alimentos_lista.c \
    Back/C/P2/arvore_energia/arvore_energia.c \
    Back/C/P2/arvore_proteina/arvore_proteina.c \
    Back/C/alimento.c \
    Front/front.c \
    -o Back/C/P2/output/p2

cd Back/C/P2
./output/p2

git checkout main   # para voltar à versão atual
```

Como o `p2.c` busca `../../Dados/dados.bin`, o executável precisa ser rodado de dentro de `Back/C/P2`.

---

## ⏳ Evolução do Projeto

O histórico de commits mostra o caminho entre a primeira versão e a interface atual.

| 📅 Data | 🚩 Marco |
|---|---|
| 30/10/2026 | Primeiro commit do repositório |
| 14 a 17/11/2026 | Desenvolvimento intenso do núcleo, com a organização das funções do P1 e o início do P2 |
| 18/11/2026 | Integração do menu de terminal com as opções 1 a 3, depois 7 a 9, `main` isolada no `p2.c` e documentação em todos os arquivos |
| 28/11/2026 | O front de terminal é substituído pela interface web em HTML, CSS e JavaScript |

---

## 📋 Regras e Divisão de Tarefas

### 📏 Regras de implementação seguidas

| 🔢 Regra | 📝 Como foi atendida |
|---|---|
| Sem `break` ou `continue` | Laços controlados por variáveis booleanas |
| Retorno único | Variável de resultado devolvida ao final de cada função |
| Documentação | Cabeçalhos com objetivo, parâmetros e requisito atendido, e nomes significativos |
| `main` isolada | O `p2.c` contém só a inicialização e a chamada da interface |
| Liberação de memória | Toda memória alocada é liberada antes do término do programa |
| Tratamento de exceções | Falhas de abertura de arquivo e de alocação são verificadas e tratadas |

### 🧑‍🤝‍🧑 Divisão original das tarefas

| 👤 Integrante | 🛠️ Responsabilidade |
|---|---|
| **Vinícius** | Transcrição dos dados, criação do binário `dados.bin`, listas encadeadas ordenadas e geração das árvores binárias |
| **Gabriel** | Opções 1 (categorias), 2 (alimentos por categoria) e 3 (energia decrescente via árvore) |
| **Guilherme** | Opções 4 (proteína decrescente), 5 (faixa de energia) e 6 (faixa de proteína), todas via árvore |
| **Carolina** | Opções 7 (remover categoria), 8 (remover alimento) e 9 (encerrar e salvar `dados.bin`) |

---

## 👥 Autores

<div align="center">

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/ViniNovack">
        <img src="https://github.com/ViniNovack.png" width="100px" style="border-radius: 50%;" alt="ViniNovack"/>
        <br/>
        <sub><b>Vinícius Jimenez Novack</b></sub>
      </a>
      <br/>
      <a href="https://github.com/ViniNovack">
        <img src="https://img.shields.io/badge/ViniNovack-181717?style=flat-square&logo=github&logoColor=white"/>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/carolinacassaro">
        <img src="https://github.com/carolinacassaro.png" width="100px" style="border-radius: 50%;" alt="carolinacassaro"/>
        <br/>
        <sub><b>Carolina Faria Cassaro</b></sub>
      </a>
      <br/>
      <a href="https://github.com/carolinacassaro">
        <img src="https://img.shields.io/badge/carolinacassaro-181717?style=flat-square&logo=github&logoColor=white"/>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/Guilherme-Bettio">
        <img src="https://github.com/Guilherme-Bettio.png" width="100px" style="border-radius: 50%;" alt="Guilherme-Bettio"/>
        <br/>
        <sub><b>Guilherme Landolfi Bettio</b></sub>
      </a>
      <br/>
      <a href="https://github.com/Guilherme-Bettio">
        <img src="https://img.shields.io/badge/Guilherme--Bettio-181717?style=flat-square&logo=github&logoColor=white"/>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/Gabriel-Kulik">
        <img src="https://github.com/Gabriel-Kulik.png" width="100px" style="border-radius: 50%;" alt="Gabriel-Kulik"/>
        <br/>
        <sub><b>Gabriel Kulik</b></sub>
      </a>
      <br/>
      <a href="https://github.com/Gabriel-Kulik">
        <img src="https://img.shields.io/badge/Gabriel--Kulik-181717?style=flat-square&logo=github&logoColor=white"/>
      </a>
    </td>
  </tr>
</table>

*Feito com muita dedicação ⚙️*

</div>
