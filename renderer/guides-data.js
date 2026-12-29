/* global RES, modules */

// Strategic metadata + actionable study guides for all 13 modules (0..12)
const moduleMeta = [
  {
    track: 'core',
    trackLabel: 'Foco Principal · Fundamentos',
    size: 'Mini',
    stack: ['Python 3', 'VS Code / Colab', 'Git & GitHub', 'WSL2 (intro)'],
    guide: {
      setup: 'Instale Python 3.11+, VS Code e Git (e ative o WSL2 no Windows se quiser já treinar terminal Linux). Crie sua conta no GitHub e um repositório público `computational-biology-learning`.',
      chapters: [
        'Khan Academy: Biologia → Estrutura de uma célula (Lições 1 e 2: Introdução às células e Organelas eucarióticas).',
        'Khan Academy: DNA como material genético → Visão geral do Dogma Central.',
        'Harvard CS50P: Lecture 0 (Functions, Variables) — apenas a primeira hora para destravar.',
        'NCBI Gene: Páginas oficiais dos genes humanos COL1A1 (ID 1277) e MMP1 (ID 4312).'
      ],
      steps: [
        'Crie a pasta do projeto, inicialize o Git (`git init`) e configure um ambiente virtual (`python -m venv .venv`).',
        'Escreva `01-cell-basics.ipynb` mapeando 4 organelas em um dicionário Python e iterando com `for`.',
        'Escreva `dna_basics.py` com funções puras `count_bases(seq)` e `gc_content(seq)` + 2 `assert` de teste.',
        'Monte um CSV comparando `COL1A1` vs `MMP1` (símbolo, Gene ID, função, URL) e carregue com o módulo `csv` do Python.'
      ],
      pitfalls: [
        'Tentar decorar nomes de biologia em vez de criar analogias e consultar fontes oficiais.',
        'Copiar código pronto de IA sem conseguir explicar cada linha em voz alta.',
        'Afirmar que presença/função de um gene prova eficácia clínica ou cosmética.'
      ]
    }
  },
  {
    track: 'core',
    trackLabel: 'Foco Principal · Base Computacional',
    size: 'Médio',
    stack: ['Python', 'Biopython', 'pytest', 'argparse / CLI', 'venv / Conda'],
    guide: {
      setup: 'Crie o repo `dna-toolkit` com estrutura `src/`, `tests/`, `data/`, `README.md` e `requirements.txt`. Instale `biopython` e `pytest` dentro do ambiente virtual.',
      chapters: [
        'Khan Academy: Transcrição e tradução (mRNA, tRNA, códons e tabela do código genético).',
        'Harvard CS50P: Lectures 1 a 5 (Conditionals, Loops, Exceptions, Libraries, Unit Tests).',
        'Rosalind: Python Village (6 problemas) + primeiros 4 problemas do Bioinformatics Stronghold (DNA, RNA, REVC, GC).',
        'Biopython Tutorial: Capítulos 2 (Quick Start) e 3 (Sequence objects).'
      ],
      steps: [
        'Implemente `sequence_stats.py` para validar sequências (rejeitar caracteres fora de A/T/C/G/N e strings vazias).',
        'Implemente transcrição (DNA→RNA), complemento reverso e leitura de FASTA na mão antes de comparar com `Bio.Seq`.',
        'Escreva testes unitários com `pytest` cobrindo entradas vazias, minúsculas e inválidas.',
        'Empacote tudo em uma CLI com `argparse` (`python -m dna_toolkit stats sample.fasta`) e publique a Release v1.0.'
      ],
      pitfalls: [
        'Esquecer de normalizar letras maiúsculas/minúsculas ou espaços/quebras de linha em arquivos FASTA.',
        'Não escrever testes automatizados — testes são o que diferencia código amador de engenharia científica.'
      ]
    }
  },
  {
    track: 'core',
    trackLabel: 'Foco Principal · Dados Biológicos',
    size: 'Médio',
    stack: ['Python', 'Biopython Entrez', 'UniProt API', 'CSV / JSON', 'Cache local'],
    guide: {
      setup: 'Crie o repo `human-gene-explorer`. Configure `Entrez.email` (exigência do NCBI) e prepare uma pasta local `.cache/` para não bombardear APIs públicas.',
      chapters: [
        'OpenStax Biology 2e: Capítulos 12 (Mendel) e 14 (DNA Structure and Function — seções de genes e cromossomos).',
        'EMBL-EBI Introductory Bioinformatics Pathway: Módulo "Biological data resources" (identificadores persistentes).',
        'Biopython Tutorial: Capítulo 9 (Accessing NCBI’s Entrez databases).'
      ],
      steps: [
        'Selecione 5 genes humanos de referência (ex.: COL1A1, MMP1, TP53, ELN, SIRT1) e documente seus Gene IDs oficiais.',
        'Crie um cliente Python com `Bio.Entrez` + tratamento de `HTTPError` / timeout + cache em JSON.',
        'Consulte UniProt via REST (`requests`) para cruzar Gene ID → UniProt Accession, sinalizando explicitamente campos ausentes.',
        'Construa uma CLI de busca (`gene-explorer search COL1A1`) com saída formatada e links oficiais.'
      ],
      pitfalls: [
        'Usar apenas o nome popular do gene em vez de Gene ID / Ensembl ID (símbolos mudam e geram ambiguidade).',
        'Fazer requisições em loop sem `time.sleep()` ou cache — o NCBI bloqueia IPs que excedem o limite.'
      ]
    }
  },
  {
    track: 'core',
    trackLabel: 'Foco Principal · Bioestatística',
    size: 'Médio',
    stack: ['NumPy', 'Pandas', 'Matplotlib / Seaborn', 'SciPy', 'NCBI GEO'],
    guide: {
      setup: 'Crie `gene-expression-visualizer` com `pandas`, `numpy`, `matplotlib`, `seaborn` e `scipy`. Baixe uma matriz processada pequena do NCBI GEO.',
      chapters: [
        'Khan Academy Estatística: Resumo de dados quantitativos (média, mediana, IQR, desvio-padrão) e Distribuições.',
        'Khan Academy Estatística: Gráficos de dispersão, correlação e regressão + Desenho de estudos (observacional vs experimental).',
        'Nature Methods "Points of Significance": Artigos curtos sobre Error bars, P values e Sample size.'
      ],
      steps: [
        'Calcule média, mediana, variância e IQR manualmente em Python e compare com `numpy`/`pandas`.',
        'Carregue uma matriz de expressão real do GEO, gere um dicionário de dados e audite valores nulos (`isna().sum()`).',
        'Plote boxplots, histogramas e scatterplots com unidades, tamanho amostral (`n=...`) e outliers identificados.',
        'Consolide em um script/notebook parametrizado que gera relatório visual + limitações metodológicas.'
      ],
      pitfalls: [
        'Tratar várias amostras do mesmo doador como se fossem observações independentes (pseudorreplicação).',
        'Apresentar gráfico sem legenda de unidade (TPM, FPKM, log2 counts) ou sem tamanho amostral.'
      ]
    }
  },
  {
    track: 'core',
    trackLabel: 'Foco Principal · Genômica & Ômicas',
    size: 'Grande',
    stack: ['Galaxy', 'WSL2 / Linux', 'Conda / Mamba', 'FASTQ / RNA-seq', 'Python'],
    guide: {
      setup: 'Crie conta gratuita no usegalaxy.org (ou usegalaxy.eu) e instale o Miniforge (Conda/Mamba) dentro do WSL2/Windows para rodar scripts de pós-processamento em ambiente isolado.',
      chapters: [
        'Galaxy Training Network: "Reference-based RNA-Seq data analysis" (seções: QC com FastQC, Alinhamento STAR/HISAT2, Contagem featureCounts e DESeq2).',
        'Documentação WSL2 + comandos essenciais de terminal (`ls`, `head`, `grep`, `wc -l`, pipes `|`).',
        'Conceito de correção de múltiplos testes (Benjamini–Hochberg / FDR).'
      ],
      steps: [
        'Inspecione arquivos FASTQ de ensino via Python/Biopython e terminal Linux (contagem de reads e distribuição Phred).',
        'Execute o pipeline de QC + alinhamento + expressão diferencial no Galaxy salvando todos os parâmetros.',
        'Exporte a tabela de resultados (log2FoldChange, p-value, padj) e o histórico do workflow.',
        'Escreva um script Python local com `environment.yml` que lê a tabela exportada e gera Volcano Plot + MA Plot reproduzíveis.'
      ],
      pitfalls: [
        'Filtrar genes apenas por `p-value < 0.05` sem usar `padj` (FDR) — em 20.000 genes isso gera ~1.000 falsos positivos.',
        'Confundir níveis de mRNA (transcriptômica) com quantidade ativa de proteína.'
      ]
    }
  },
  {
    track: 'core',
    trackLabel: 'Foco Principal · ML em Longevidade',
    size: 'Grande',
    stack: ['Scikit-learn', 'Pandas', 'Ridge / Random Forest', 'GroupKFold', 'OSF'],
    guide: {
      setup: 'Crie `skinage-ai`. Baixe os dados processados e metadados do `GSE113957` (Fleischer et al., 2018) e leia o artigo original antes de escrever uma linha de ML.',
      chapters: [
        'Google Machine Learning Crash Course: Regressão Linear, Loss, Generalização e Overfitting.',
        'Scikit-learn User Guide: "Cross-validation" e "Pipelines and composite estimators" (`Pipeline`, `StandardScaler`).',
        'Artigo Fleischer et al. (2018, Genome Biology): Seções Abstract, Results e Methods.'
      ],
      steps: [
        'Escreva `protocol.md` definindo pergunta, critérios de exclusão (separar doadores saudáveis de progeria) e métrica principal (MAE).',
        'Implemente um baseline ingênuo (predizer sempre a mediana de idade do treino) para ter referência real.',
        'Construa um `Pipeline` do Scikit-learn (normalização + seleção + Ridge) com validação cruzada estrita *dentro* de cada fold.',
        'Compare Ridge vs Random Forest, plote Idade Real vs Predita + resíduos e publique o Model Card com limitações.'
      ],
      pitfalls: [
        'Normalizar ou selecionar os top genes usando o dataset inteiro antes de dividir treino/teste (data leakage clássico!).',
        'Vender um preditor de idade cronológica como "teste clínico de idade biológica".'
      ]
    }
  },
  {
    track: 'explore',
    trackLabel: 'Exploração Estratégica · Ecologia & Microbioma',
    size: 'Médio',
    stack: ['Python', 'SciPy / Scikit-bio', 'Diversidade Alfa/Beta', 'Visualização'],
    guide: {
      setup: 'Crie `microbiome-explorer` usando tabelas públicas de ensino do Galaxy Training (abundância por táxon + metadados).',
      chapters: [
        'OpenStax Biology 2e: Capítulo 22 (Prokaryotes: Bacteria and Archaea) — diversidade e papéis ecológicos.',
        'Galaxy Training Microbiome Track: Conceitos de OTU/ASV, dados composicionais, diversidade alfa (Shannon/Simpson) e beta (Bray–Curtis).'
      ],
      steps: [
        'Valide a tabela de abundâncias: verifique se as colunas somam contagens ou proporções (dados composicionais).',
        'Implemente riqueza, índice de Shannon e Simpson em funções puras Python com testes unitários.',
        'Calcule matriz de distância Bray–Curtis e visualize via heatmap / PCoA exploratório.',
        'Crie um painel/relatório interativo com filtros por grupo e discussão de viés de amostragem.'
      ],
      pitfalls: [
        'Interpretar abundância relativa (%) como quantidade absoluta de microrganismos.',
        'Inferir causalidade entre microbioma e fenótipo a partir de dados observacionais.'
      ]
    }
  },
  {
    track: 'core',
    trackLabel: 'Foco Principal · IA Estrutural & Proteínas',
    size: 'Grande',
    stack: ['Biopython PDB', 'AlphaFold DB', 'ESM-2 (Hugging Face)', 'PyTorch', '3D / Plots'],
    guide: {
      setup: 'Crie `protein-structure-explorer`. Instale `biopython`, `transformers`, `torch` (CPU ou Colab GPU) e `matplotlib`.',
      chapters: [
        'OpenStax Biology 2e: Capítulo 3.4 (Proteins — estruturas primária, secundária, terciária e quaternária).',
        'EMBL-EBI AlphaFold Course: Como ler pLDDT, PAE e limitações de regiões desordenadas.',
        'Hugging Face ESM-2 Docs: Como carregar `facebook/esm2_t6_8M_UR50D` (modelo leve!) para gerar embeddings de proteínas.'
      ],
      steps: [
        'Selecione 3–5 proteínas humanas benignas conhecidas (ex.: hemoglobina, insulina, colágeno parcial, lisozima) no UniProt e RCSB PDB.',
        'Use `Bio.PDB` para carregar arquivos `.pdb`/`.cif`, contar cadeias, resíduos observados e extrair metadados experimentais.',
        'Baixe predições do AlphaFold DB, plote o perfil de confiança `pLDDT` por resíduo e destaque regiões de baixa confiança.',
        'Use o modelo leve `ESM-2` (8M) para gerar embeddings das sequências e calcular similaridade cosseno entre elas.'
      ],
      pitfalls: [
        'Equiparar resolução experimental em Ångströms (PDB) com confiança pLDDT (AlphaFold) — são métricas completamente diferentes.',
        'Tentar rodar modelos ESM-2 gigantes (650M/3B) sem GPU; comece pelo `esm2_t6_8M_UR50D` que roda até em CPU.'
      ]
    }
  },
  {
    track: 'explore',
    trackLabel: 'Exploração Estratégica · Deep Learning & Visão',
    size: 'Grande',
    stack: ['Álgebra Linear', 'PyTorch', 'MedMNIST', 'CNNs', 'Model Cards'],
    guide: {
      setup: 'Crie `cellvision-ai`. Instale `torch`, `torchvision`, `medmnist` e `scikit-learn`. Use Google Colab (GPU T4 gratuita) para treinar rápido.',
      chapters: [
        '3Blue1Brown — Essence of Linear Algebra: Episódios 1 a 4 (Vetores, Combinações Lineares, Matrizes como transformações).',
        '3Blue1Brown — Neural Networks: Episódios 1 a 3 (O que é uma rede, Gradiente Descendente e Backpropagation).',
        'PyTorch Learn the Basics: Tensors, Datasets & DataLoaders, Build Model, Autograd e Optimization Loop.'
      ],
      steps: [
        'Carregue um dataset leve do MedMNIST (ex.: `BloodMNIST` ou `PathMNIST` 28x28) mantendo os splits oficiais (train/val/test).',
        'Inspecione formatos de tensores, canais RGB e desbalanceamento de classes.',
        'Treine primeiro um baseline simples (Regressão Logística/MLP) e depois uma CNN enxuta em PyTorch registrando loss de treino e validação.',
        'Avalie UMA única vez no conjunto de teste: matriz de confusão, acurácia balanceada, galeria de erros e Model Card.'
      ],
      pitfalls: [
        'Ajustar hiperparâmetros olhando o conjunto de teste (use sempre validação para decidir mudanças).',
        'Olhar apenas acurácia global quando há classes raras — use F1 macro e acurácia balanceada.'
      ]
    }
  },
  {
    track: 'core',
    trackLabel: 'Foco Principal · Single-Cell em Python',
    size: 'Grande',
    stack: ['Scanpy', 'AnnData', 'Python', 'Single-Cell Best Practices', 'UMAP / Leiden'],
    guide: {
      setup: 'Crie `singlecell-atlas` em um ambiente Conda dedicado com `scanpy`, `anndata`, `leidenalg`, `igraph` e `matplotlib`.',
      chapters: [
        'Scanpy Official Tutorial: "Preprocessing and clustering 3k PBMCs" (seu roteiro prático principal).',
        'Single-Cell Best Practices: Capítulos de Quality Control, Normalization e Dimensionality Reduction.',
        'Revisão de PCA (Álgebra Linear) para entender por que rodamos PCA antes do UMAP.'
      ],
      steps: [
        'Carregue PBMC 3k no Scanpy (`sc.datasets.pbmc3k()`), inspecione matriz esparsa e metadados de genes mitocondriais (`MT-`).',
        'Aplique QC (violin plots de `n_genes_by_counts`, `total_counts`, `pct_counts_mt`), filtre e registre quantas células restaram.',
        'Execute `normalize_total` → `log1p` → `highly_variable_genes` → `pca` → `neighbors` → `leiden` → `umap`.',
        'Extraia genes marcadores (`rank_genes_groups`), plote dotplots e anote clusters de forma cautelosa documentando incertezas.'
      ],
      pitfalls: [
        'Interpretar distâncias entre ilhas no UMAP como distâncias biológicas absolutas (UMAP preserva vizinhança local, não global).',
        'Decretar tipo celular usando um único marcador sem checar literatura e controle de qualidade.'
      ]
    }
  },
  {
    track: 'core',
    trackLabel: 'Foco Principal · LLMs Científicos & RAG',
    size: 'Grande',
    stack: ['Hugging Face', 'Embeddings', 'PubMed API', 'RAG', 'Avaliação Humana'],
    guide: {
      setup: 'Crie `bioevidence-ai`. Instale `sentence-transformers`, `biopython` (PubMed/Entrez), `rank-bm25` e uma interface simples (`streamlit` ou CLI).',
      chapters: [
        'Hugging Face LLM Course (PT): Capítulos 1 (Modelos Transformer), 2 (Tokenizers) e 5 (Embeddings / Busca Semântica).',
        'Guia de Níveis de Evidência Científica: in vitro vs in vivo vs observacional vs ensaio clínico randomizado vs revisão sistemática.'
      ],
      steps: [
        'Defina uma pergunta não clínica sobre fibroblastos/envelhecimento e colete 15–30 abstracts públicos do PubMed com PMID.',
        'Compare busca lexical (BM25) vs busca semântica (Sentence Transformers) em 10 perguntas de avaliação com gabarito (Recall@k).',
        'Implemente um pipeline RAG que exige PMID em cada frase e recusa responder quando nenhum trecho sustenta a pergunta.',
        'Faça auditoria humana das citações geradas (Sustenta / Não sustenta / Incerto) e publique o relatório de erros.'
      ],
      pitfalls: [
        'Confiar na resposta só porque o LLM citou um PMID real — modelos frequentemente distorcem a conclusão do artigo citado.',
        'Não separar perguntas de teste das perguntas usadas para ajustar o prompt/busca.'
      ]
    }
  },
  {
    track: 'explore',
    trackLabel: 'Exploração Estratégica · Química Computacional',
    size: 'Médio',
    stack: ['RDKit', 'PubChem PUG REST', 'SMILES', 'Descritores', 'Python'],
    guide: {
      setup: 'Crie `molecule-intelligence` em ambiente Conda (`conda install -c conda-forge rdkit`) — instalar RDKit via Conda evita dores de cabeça no Windows.',
      chapters: [
        'OpenStax Biology 2e: Capítulo 2 (The Chemical Foundation of Life) e Capítulo 3 (Biological Macromolecules).',
        'RDKit Getting Started in Python: Leitura de SMILES, sanitização, cálculo de descritores (MW, LogP, TPSA) e desenho 2D.',
        'PubChem PUG REST Tutorial: Consulta programática por CID/nome.'
      ],
      steps: [
        'Monte uma tabela curada de 10 moléculas comuns conhecidas (água, glicose, cafeína, ácido ascórbico, ácido cítrico, etc.) com CIDs do PubChem.',
        'Valide os SMILES no RDKit, calcule descritores físico-químicos e sinalize explicitamente que são *calculados*, não medidos.',
        'Renderize cartões 2D limpos com legenda de unidade, fonte e data da consulta.',
        'Empacote um explorador local com validação de entradas e testes para SMILES inválidos.'
      ],
      pitfalls: [
        'Misturar valores experimentais medidos com descritores computacionais na mesma coluna sem indicar o método.',
        'Extrapolar segurança ou eficácia biológica apenas a partir de descritores estruturais.'
      ]
    }
  },
  {
    track: 'core',
    trackLabel: 'Foco Principal · Capstone Integrador',
    size: 'Capstone',
    stack: ['Pipeline Integrado', 'Docker / Conda', 'OSF', 'Zenodo', 'Relatório Científico'],
    guide: {
      setup: 'Crie `regenera-intelligence` integrando componentes maduros dos meses anteriores (dados de expressão, proteínas/estruturas e evidência bibliográfica).',
      chapters: [
        'Artigo López-Otín et al. (2023, Cell): "Hallmarks of aging: An expanding universe" (contexto científico de alto nível).',
        'Docker Getting Started: Criar um `Dockerfile` mínimo para rodar seu pipeline em ambiente limpo.',
        'OSF & Zenodo Guides: Pré-registro de protocolo e arquivamento de release com DOI.'
      ],
      steps: [
        'Defina uma pergunta exploratória pequena e falsificável sobre envelhecimento celular e registre o protocolo no OSF antes de rodar.',
        'Integre gene → proteína → expressão (GSE113957) → evidência (PubMed) com tabela de proveniência completa.',
        'Crie `environment.yml` e/ou `Dockerfile` + GitHub Actions para validar reprodutibilidade em ambiente limpo.',
        'Escreva o relatório científico completo (Resumo, Métodos, Resultados, Limitações), peça feedback na comunidade e publique Release + Zenodo.'
      ],
      pitfalls: [
        'Escopo megalomaníaco: um capstone pequeno, 100% reproduzível e honesto vale 10x mais que uma "plataforma" quebrada.',
        'Esconder resultados negativos — em ciência real, mostrar o que NÃO funcionou constrói enorme credibilidade.'
      ]
    }
  }
];

// 52 ready-to-use content posts (4 per module across all 13 modules) to build public authority
const contentPosts = [
  // Month 0: Semana de início
  { id: 'post-00-1', month: 0, week: 0, format: 'Build in Public', title: 'Por que decidi construir uma carreira em IA & Biotecnologia do zero em 2027', hook: 'A próxima revolução da tecnologia não é só mais um app — é programar a biologia com rigor científico.', outline: ['Meu ponto de partida hoje e por que escolhi IA + Biotech.', 'Como estruturei minha rotina prática (teoria + código + GitHub toda semana).', 'O compromisso com honestidade científica: zero hype, 100% código aberto.'], cta: 'Link para o repositório inicial `computational-biology-learning` no GitHub.' },
  { id: 'post-00-2', month: 0, week: 1, format: 'LinkedIn · Analogia', title: 'O que uma célula tem em comum com uma arquitetura de software?', hook: 'Se você entende sistemas distribuídos, já tem meio caminho andado para entender biologia celular (mas cuidado onde a analogia quebra).', outline: ['Núcleo, membrana, mitocôndria e ribossomos explicados em linguagem de engenharia.', 'O limite da analogia: biologia é ruidosa, adaptativa e evolutiva, não código determinístico.', 'Print do meu primeiro notebook `01-cell-basics.ipynb`.'], cta: 'Pergunte para a rede: qual analogia mais te ajudou a estudar biologia?' },
  { id: 'post-00-3', month: 0, week: 2, format: 'LinkedIn · Demo + Código', title: 'Minha primeira função de bioinformática: calculando conteúdo GC em Python', hook: 'Da letra A, C, G, T ao primeiro teste unitário em menos de 48 horas.', outline: ['O que é conteúdo GC e por que ele aparece em toda introdução de genômica.', 'Por que escrevi testes automatizados já no segundo dia.', 'Limitação importante: GC alto sozinho não define a função de um gene.'], cta: 'Compartilhe o trecho de código limpo + link do commit no GitHub.' },
  { id: 'post-00-4', month: 0, week: 3, format: 'LinkedIn · Mini Estudo', title: 'COL1A1 vs MMP1: meu primeiro mini estudo comparando dados oficiais do NCBI', hook: 'Um gene constrói colágeno, o outro degrada. E por que isso NÃO prova que um cosmético funciona.', outline: ['O que encontrei nos registros oficiais do NCBI para COL1A1 e MMP1.', 'Como estruturei os dados em CSV e li em Python com rastreabilidade.', 'A lição de rigor: função gênica != evidência clínica.'], cta: 'Link para o mini relatório em Markdown no GitHub.' },

  // Month 1: Janeiro
  { id: 'post-01-1', month: 1, week: 0, format: 'LinkedIn · Analogia', title: 'Por que comparar DNA a código-fonte é útil — mas perigoso se levado ao pé da letra', hook: 'DNA não é um arquivo `.py` rodando em uma CPU silenciosa.', outline: ['Onde a metáfora ajuda iniciantes de tech a entrar em biologia molecular.', 'Onde ela falha: regulação epigenética, contexto celular e ruído estocástico.', 'O glossário autoral que criei esta semana.'], cta: 'Link para `cell_glossary.py`.' },
  { id: 'post-01-2', month: 1, week: 1, format: 'LinkedIn · Demo + Código', title: 'Validando sequências de DNA como engenheiro de software', hook: 'Dados biológicos do mundo real vêm sujos. Meu script agora sabe lidar com isso.', outline: ['Tratamento de entradas vazias, letras minúsculas e caracteres inválidos.', 'Como usei `pytest` para garantir confiança no cálculo de nucleotídeos.', 'Aprendizados dos primeiros problemas no Rosalind.'], cta: 'Link para `sequence_stats.py` no repo `dna-toolkit`.' },
  { id: 'post-01-3', month: 1, week: 2, format: 'LinkedIn · Carrossel/Texto', title: 'Transcrição vs Tradução: implementando na mão antes de usar Biopython', hook: 'Só usar biblioteca pronta esconde a biologia. Implementei do zero e comparei com o Biopython.', outline: ['Diferença clara entre DNA → RNA (transcrição) e RNA → proteína (tradução).', 'Tabela comparando minha implementação manual com `Bio.Seq`.', 'Por que validar sua lógica contra bibliotecas padrão acelera o aprendizado.'], cta: 'Link para `sequence_ops.py` e desafio `codon-learning-game`.' },
  { id: 'post-01-4', month: 1, week: 3, format: 'Release · Portfólio', title: 'Release v1.0 do `dna-toolkit`: minha primeira CLI de bioinformática em Python', hook: '30 dias, 1 projeto principal + 4 mini-projetos no GitHub. Eis o que construí em Janeiro.', outline: ['Demo rápida (print/GIF) da CLI rodando no terminal.', 'Estrutura profissional: `src/`, `tests/`, `requirements.txt` e README em inglês.', 'O que aprendi sobre reprodutibilidade e limitações didáticas.'], cta: 'Link para a Release v1.0 do `dna-toolkit`.' },

  // Month 2: Fevereiro
  { id: 'post-02-1', month: 2, week: 0, format: 'LinkedIn · Conceito', title: 'Gene, variante, proteína e fenótipo: o erro que quase todo iniciante comete', hook: 'Ter um gene não significa expressá-lo o tempo todo, nem determina sozinho uma característica.', outline: ['Diferença prática entre os 4 conceitos com exemplos humanos reais.', 'Como estruturei minha primeira tabela de 5 genes de referência com URLs oficiais.', 'Por que rastreabilidade de fonte começa no dia 1.'], cta: 'Link para `genes.csv` no repo `human-gene-explorer`.' },
  { id: 'post-02-2', month: 2, week: 1, format: 'LinkedIn · Demo + Código', title: 'Consultando a API do NCBI com Python (sem ser bloqueado)', hook: 'Nomes de genes mudam. Identificadores persistentes (Gene ID) salvam sua análise.', outline: ['Como usei `Bio.Entrez` com cache local e tratamento de erros.', 'Por que nunca confiar apenas no nome textual do gene.', 'Boas práticas de engenharia ao consumir APIs científicas.'], cta: 'Link para o script de consulta e `gene-id-resolver`.' },
  { id: 'post-02-3', month: 2, week: 2, format: 'LinkedIn · Bastidores', title: 'Cruzando NCBI Gene e UniProt: o que fazer quando os dados NÃO batem?', hook: 'Na vida real, bases biológicas têm lacunas, isoformas e mapeamentos imperfeitos.', outline: ['O desafio de mapear genes para proteínas sem inventar correspondências.', 'Por que explicitar `NA` / campos ausentes é mais científico do que "preencher".', 'Lição prática do desafio de ortólogos Humano–Camundongo.'], cta: 'Link para a tabela de mapeamento no GitHub.' },
  { id: 'post-02-4', month: 2, week: 3, format: 'Release · Portfólio', title: 'Release `human-gene-explorer`: buscador local de genes humanos com fontes oficiais', hook: 'Mês 2 concluído: um buscador de genes com cache, validação e vídeo-demo.', outline: ['Vídeo curto (30–45s) buscando COL1A1 e mostrando metadados oficiais.', 'Separação clara entre o que vem da base e o que é anotação.', 'Resumo dos 4 mini-projetos de Fevereiro no GitHub.'], cta: 'Link para o repositório `human-gene-explorer`.' },

  // Month 3: Março
  { id: 'post-03-1', month: 3, week: 0, format: 'LinkedIn · Conceito', title: 'Por que a média pode mentir feio em dados de expressão gênica', hook: 'Um único outlier biológico pode distorcer toda a sua conclusão se você só olhar a média.', outline: ['Comparação visual: média vs mediana e IQR em distribuições assimétricas.', 'Simulação em Python mostrando o impacto do tamanho amostral.', 'Por que bioestatística é o filtro entre ciência e ruído.'], cta: 'Link para o notebook `experimental-data-simulator`.' },
  { id: 'post-03-2', month: 3, week: 1, format: 'LinkedIn · Demo + Código', title: 'Auditando uma matriz real do NCBI GEO antes de rodar qualquer modelo', hook: 'Antes de IA, vem auditoria de dados. Criei um QA automático para datasets biológicos.', outline: ['Como ler metadados do GEO e identificar amostras incompletas.', 'O perigo oculto da pseudorreplicação (múltiplas amostras do mesmo doador).', 'Ferramenta CLI que gera relatório de qualidade em Markdown.'], cta: 'Link para `biological-dataset-qa`.' },
  { id: 'post-03-3', month: 3, week: 2, format: 'LinkedIn · Carrossel/Texto', title: 'Correlação ≠ Causalidade: simulei um fator de confusão em Python para provar', hook: 'Dois genes com correlação 0.92 podem não ter nenhuma relação causal entre si.', outline: ['Como um confundidor (ex.: idade ou lote técnico) cria correlações falsas.', 'Gráfico antes e depois de controlar o confundidor.', 'Como apresentar resultados exploratórios sem exagerar conclusões.'], cta: 'Link para o notebook `confounding-simulator`.' },
  { id: 'post-03-4', month: 3, week: 3, format: 'Artigo Técnico / Dev.to', title: 'Relatório Trimestral Q1: 90 dias indo do zero a análises reais de expressão gênica', hook: '3 projetos principais, 12 desafios práticos e o que eu faria diferente se começasse hoje.', outline: ['Panorama real do que entreguei em Jan–Mar (`dna-toolkit`, `human-gene-explorer`, `gene-expression-visualizer`).', 'Maiores dificuldades em biologia e estatística.', 'Próximo trimestre: entrando em RNA-seq e Machine Learning aplicado ao envelhecimento.'], cta: 'Link para a Release `gene-expression-visualizer` e relatório Q1.' },

  // Month 4: Abril
  { id: 'post-04-1', month: 4, week: 0, format: 'LinkedIn · Conceito', title: 'Do arquivo FASTQ à expressão gênica: o que realmente acontece no RNA-seq?', hook: 'RNA-seq não mede proteína diretamente — e entender a qualidade Phred evita lixo no pipeline.', outline: ['Diferença prática entre FASTA e FASTQ (onde entra a pontuação de qualidade).', 'Histograma de qualidade gerado pelo meu `fastq-quality-inspector`.', 'Por que cada etapa do pré-processamento muda o resultado final.'], cta: 'Link para `fastq-quality-inspector`.' },
  { id: 'post-04-2', month: 4, week: 1, format: 'LinkedIn · Bastidores', title: 'Controlando qualidade e alinhamento no Galaxy + validando metadados em Python', hook: 'Metade dos erros em bioinformática acontece na planilha de amostras antes do algoritmo rodar.', outline: ['O que significa uma leitura que não alinha à referência.', 'Como construí um `sample-sheet-validator` em Python para pegar IDs duplicados.', 'A importância de salvar versões e parâmetros exatos.'], cta: 'Link para `sample-sheet-validator`.' },
  { id: 'post-04-3', month: 4, week: 2, format: 'LinkedIn · Demo + Código', title: 'Volcano Plot na prática: por que p-valor < 0.05 NÃO basta em genômica', hook: 'Se você testar 20.000 genes sem correção estatística, vai "descobrir" 1.000 falsos positivos por puro acaso.', outline: ['Explicação simples de Fold Change e FDR (`padj`).', 'Visualização do meu `volcano-plot-studio` destacando genes segundo critérios explícitos.', 'Por que nunca esconder resultados negativos.'], cta: 'Link para `volcano-plot-studio`.' },
  { id: 'post-04-4', month: 4, week: 3, format: 'Release · Portfólio', title: 'Release `rna-seq-analysis-pipeline`: reproduzindo um fluxo de RNA-seq com ambiente isolado', hook: 'Galaxy + WSL2 + Conda + Python: como tornei meu primeiro pipeline de transcriptômica reproduzível.', outline: ['Arquitetura do fluxo exportado + scripts locais de figuras.', 'Por que aprender terminal Linux e Conda mudou meu jogo.', 'Atribuição transparente ao tutorial de ensino do Galaxy.'], cta: 'Link para o repo `rna-seq-analysis-pipeline`.' },

  // Month 5: Maio
  { id: 'post-05-1', month: 5, week: 0, format: 'Thread / Resenha de Paper', title: 'Destrinchando Fleischer et al. (2018): dá para prever idade pelo transcriptoma de fibroblastos?', hook: 'Li o paper original do dataset GSE113957 antes de escrever uma linha de ML. Eis o que importa.', outline: ['Contexto biológico: fibroblastos, colágeno e senescência celular.', 'Como desenhei meu `protocol.md` separando doadores saudáveis de progeria.', 'A pergunta-chave: idade cronológica != idade biológica.'], cta: 'Link para o `protocol.md` no repo `skinage-ai`.' },
  { id: 'post-05-2', month: 5, week: 1, format: 'LinkedIn · Demo + Código', title: 'Data Leakage em Bioinformática: como um erro de 2 linhas infla falsamente seu modelo de IA', hook: 'Simulei vazamento de dados propositalmente para mostrar como é fácil se enganar com métricas perfeitas.', outline: ['O erro clássico: selecionar genes ou escalar dados antes do split de validação cruzada.', 'Como usar `Pipeline` do Scikit-learn + baseline de idade mediana.', 'Resultados reais fora da amostra no `data-leakage-playground`.'], cta: 'Link para `data-leakage-playground`.' },
  { id: 'post-05-3', month: 5, week: 2, format: 'LinkedIn · Bastidores', title: 'Ridge Regression vs Random Forest em dados de expressão gênica: quem vence?', hook: 'Em dados ômicos (muitos genes, poucas amostras), modelos lineares regularizados surpreendem.', outline: ['Comparação justa usando a mesma validação cruzada entre folds.', 'Gráfico de idade real vs estimada e análise de resíduos.', 'Por que vencer em uma coorte não garante generalização em outra.'], cta: 'Link para o notebook e `regression-metrics-dashboard`.' },
  { id: 'post-05-4', month: 5, week: 3, format: 'Release · Portfólio', title: 'Release `skinage-ai`: reanálise exploratória de envelhecimento celular com Model Card completo', hook: 'Meu projeto mais sério até agora — com baseline, métricas honestas e aviso claro do que ele NÃO é.', outline: ['Resultados obtidos, comparação com baseline e variabilidade entre folds.', 'Por que todo projeto de IA em saúde/biotech precisa de Model Card.', 'Link para o protocolo aberto no OSF + código no GitHub.'], cta: 'Link para a Release `skinage-ai`.' },

  // Month 6: Junho
  { id: 'post-06-1', month: 6, week: 0, format: 'LinkedIn · Conceito', title: 'Dados composicionais em microbioma: o detalhe matemático que muda toda a leitura', hook: 'Se uma bactéria sobe de 20% para 40%, ela cresceu ou as outras diminuíram?', outline: ['Diferença entre abundância relativa e absoluta.', 'Meu painel `community-composition-dashboard` com dados educacionais.', 'Conexão do microbioma com agricultura, saúde e biotecnologia ambiental.'], cta: 'Link para `community-composition-dashboard`.' },
  { id: 'post-06-2', month: 6, week: 1, format: 'LinkedIn · Demo + Código', title: 'Riqueza vs Shannon vs Simpson: implementando índices de biodiversidade em Python', hook: 'Duas comunidades com exatamente 10 espécies podem ter diversidades radicalmente diferentes.', outline: ['Implementação limpa das fórmulas com testes unitários.', 'Gráfico comparando comunidades equilibradas vs dominadas por um táxon.', 'Por que documentar qual variante matemática você usou.'], cta: 'Link para `biodiversity-index-comparator`.' },
  { id: 'post-06-3', month: 6, week: 2, format: 'LinkedIn · Carrossel/Texto', title: 'Diversidade Beta e Bray–Curtis: como comparar ecossistemas microbianos inteiros', hook: 'Resumir uma comunidade complexa em uma matriz de distâncias revela padrões — mas também esconde detalhes.', outline: ['Heatmap de distâncias Bray–Curtis sobre tabela de ensino.', 'O que ganhamos e o que perdemos ao comprimir dados em distâncias.', 'Cuidados ao cruzar com metadados ambientais.'], cta: 'Link para `microbiome-distance-matrix`.' },
  { id: 'post-06-4', month: 6, week: 3, format: 'Artigo Técnico / Dev.to', title: 'Metade do ano (Q2): de RNA-seq a Machine Learning e Microbioma — balanço real', hook: '6 meses, 6 projetos principais e 24 desafios extras no GitHub. O que realmente ficou na cabeça.', outline: ['Evolução técnica entre o Q1 e o Q2.', 'Os 3 erros metodológicos que mais me ensinaram.', 'O que vem no Q3: AlphaFold, ESM-2, PyTorch e Single-Cell em Scanpy.'], cta: 'Link para `microbiome-explorer` e relatório Q2.' },

  // Month 7: Julho
  { id: 'post-07-1', month: 7, week: 0, format: 'LinkedIn · Conceito', title: 'Por que prever a estrutura 3D de uma proteína a partir da sequência foi um problema de 50 anos', hook: 'Sequência é texto 1D; função biológica acontece em 3D dinâmico.', outline: ['Os 4 níveis de estrutura proteica explicados de forma visual.', 'Como consultar registros reais no UniProt e RCSB PDB.', 'Inspecionando cadeias e resíduos observados com `Bio.PDB`.'], cta: 'Link para `pdb-chain-inspector`.' },
  { id: 'post-07-2', month: 7, week: 1, format: 'Thread / Resenha de Paper', title: 'AlphaFold2 e pLDDT: o que as cores azul e laranja realmente significam (e o que NÃO significam)', hook: 'Alta confiança geométrica no AlphaFold NÃO significa que a proteína funciona como você quer.', outline: ['Resumo prático do paper Jumper et al. (2021, Nature).', 'Gráfico de confiança por resíduo gerado pelo meu `alphafold-confidence-plotter`.', 'Diferença entre região intrinsecamente desordenada e erro de modelo.'], cta: 'Link para `alphafold-confidence-plotter`.' },
  { id: 'post-07-3', month: 7, week: 2, format: 'LinkedIn · Demo + Código', title: 'Protein Language Models na prática: gerando embeddings de proteínas com ESM-2 em Python', hook: 'E se tratarmos aminoácidos como palavras? Testei o ESM-2 da Meta AI rodando localmente.', outline: ['Como funciona um Protein Language Model (resumo de Lin et al., 2023).', 'Código enxuto com Hugging Face + `esm2_t6_8M_UR50D` para gerar embeddings.', 'Comparando similaridade de proteínas humanas conhecidas no espaço vetorial.'], cta: 'Link para o notebook ESM-2 no repo `protein-structure-explorer`.' },
  { id: 'post-07-4', month: 7, week: 3, format: 'Release · Portfólio', title: 'Release `protein-structure-explorer`: comparando evidência experimental (PDB) vs IA (AlphaFold/ESM-2)', hook: 'Unindo biologia estrutural clássica e IA moderna sem confundir previsão com experimento.', outline: ['Demo da interface comparando metadados PDB e pLDDT.', 'A importância de sinalizar visualmente o que é medido vs predito.', 'O que aprendi sobre isoformas e cobertura de sequência.'], cta: 'Link para a Release `protein-structure-explorer`.' },

  // Month 8: Agosto
  { id: 'post-08-1', month: 8, week: 0, format: 'LinkedIn · Conceito', title: 'Álgebra Linear sem trauma: como imagens microscópicas viram tensores no PyTorch', hook: 'Antes de sair treinando redes neurais, parei para entender matrizes, canais e tensores.', outline: ['Por que a série do 3Blue1Brown destrava Deep Learning.', 'Explorando o benchmark MedMNIST com `bioimage-dataset-explorer`.', 'Por que imagem rotulada em dataset educacional != validação clínica.'], cta: 'Link para `bioimage-dataset-explorer`.' },
  { id: 'post-08-2', month: 8, week: 1, format: 'LinkedIn · Demo + Código', title: 'Minha primeira CNN em PyTorch sobre imagens biomédicas (e o que a curva de loss me mostrou)', hook: 'Quando o treino melhora e a validação piora, o modelo parou de aprender e começou a decorar.', outline: ['Baseline simples vs CNN pequena em PyTorch.', 'Como `DataLoader` e transformações de imagem impactam o resultado.', 'A regra de ouro: nunca vazar transformações de treino para o teste.'], cta: 'Link para `image-transform-benchmark`.' },
  { id: 'post-08-3', month: 8, week: 2, format: 'LinkedIn · Bastidores', title: '95% de acurácia pode ser um modelo péssimo: analisando erros por classe na matriz de confusão', hook: 'Em dados biomédicos desbalanceados, acurácia global esconde exatamente a classe que mais importa.', outline: ['Precisão, recall e acurácia balanceada explicados com exemplos reais.', 'Galeria visual de erros do meu classificador (`prediction-error-gallery`).', 'Por que inspecionar falhas ensina mais que celebrar acertos.'], cta: 'Link para `confusion-matrix-explorer` e `prediction-error-gallery`.' },
  { id: 'post-08-4', month: 8, week: 3, format: 'Release · Portfólio', title: 'Release `cellvision-ai`: classificador educacional em MedMNIST com reprodutibilidade e Model Card', hook: 'Deep Learning em saúde exige responsabilidade técnica desde o primeiro projeto.', outline: ['Sementes fixas, comparação com baseline e avaliação única no split de teste.', 'O que faltaria para qualquer modelo assim chegar perto de uso clínico.', 'Link para o código aberto e documentação completa.'], cta: 'Link para a Release `cellvision-ai`.' },

  // Month 9: Setembro
  { id: 'post-09-1', month: 9, week: 0, format: 'LinkedIn · Conceito', title: 'Bulk RNA-seq vs Single-Cell: a diferença entre um smoothie de frutas e analisar cada fruta separada', hook: 'Entrei no universo de single-cell usando Python real (`Scanpy` e `AnnData`).', outline: ['Por que o objeto `AnnData` é o padrão da indústria em single-cell.', 'Inspecionando matrizes esparsas (por que 90%+ dos valores são zeros — e zero não é ausência garantida).', 'Primeiros resultados no dataset PBMC 3k.'], cta: 'Link para `sparse-matrix-inspector`.' },
  { id: 'post-09-2', month: 9, week: 1, format: 'LinkedIn · Demo + Código', title: 'Controle de Qualidade em Single-Cell: como um limiar mal escolhido apaga um tipo celular inteiro', hook: 'Testei 3 configurações de QC no Scanpy e o resultado mudou completamente.', outline: ['Genes mitocondriais, profundidade e filtragem de células danificadas.', 'Dashboard de sensibilidade mostrando antes/depois dos filtros.', 'Referência direta ao livro aberto *Single-Cell Best Practices*.'], cta: 'Link para `qc-sensitivity-dashboard`.' },
  { id: 'post-09-3', month: 9, week: 2, format: 'LinkedIn · Carrossel/Texto', title: 'PCA vs UMAP em Single-Cell: pare de ler distância no UMAP como distância biológica', hook: 'UMAP gera gráficos lindos, mas é fácil tirar conclusões erradas dele.', outline: ['Por que reduzimos dimensão com PCA antes do grafo de vizinhanças e Leiden.', 'Comparação lado a lado no meu `pca-umap-viewer`.', 'Como usar dotplots de genes marcadores com cautela.'], cta: 'Link para `pca-umap-viewer` e `cell-marker-evidence-table`.' },
  { id: 'post-09-4', month: 9, week: 3, format: 'Artigo Técnico / Dev.to', title: 'Relatório Q3: Proteínas (AlphaFold/ESM-2), PyTorch e Single-Cell (Scanpy) — o coração da IA em Biotech', hook: 'Três meses intensos de IA aplicada à biologia. Comparei todos os métodos que implementei.', outline: ['Release `singlecell-atlas` em Scanpy reproduzível.', 'Tabela comparativa: ML clássico vs CNNs vs Protein LMs vs Single-Cell.', 'Preparando o terreno para o Q4: LLMs científicos e o Capstone.'], cta: 'Link para `singlecell-atlas` e relatório Q3.' },

  // Month 10: Outubro
  { id: 'post-10-1', month: 10, week: 0, format: 'LinkedIn · Conceito', title: 'Preprint ≠ Artigo revisado ≠ Evidência clínica: construindo um organizador de PubMed', hook: 'Antes de colocar LLM para ler ciência, precisamos saber o peso de cada tipo de estudo.', outline: ['Hierarquia de evidência aplicada a artigos sobre fibroblastos.', 'CLI em Python para coletar e estruturar metadados via PMID sem inventar nada.', 'Por que o rigor bibliográfico é a base de qualquer agente científico.'], cta: 'Link para `pmid-reference-organizer`.' },
  { id: 'post-10-2', month: 10, week: 1, format: 'LinkedIn · Demo + Código', title: 'Busca Lexical (BM25) vs Busca Semântica (Embeddings) em artigos do PubMed: quem recupera melhor?', hook: 'Criei um benchmark próprio com 10 perguntas verificáveis para medir Recall@k na prática.', outline: ['Onde embeddings brilham (sinônimos biológicos) e onde BM25 ainda vence (siglas/IDs exatos de genes).', 'Gráfico comparativo de Recall@k no meu `scientific-retrieval-benchmark`.', 'Lição de ouro: busca híbrida quase sempre ganha.'], cta: 'Link para `scientific-retrieval-benchmark`.' },
  { id: 'post-10-3', month: 10, week: 2, format: 'LinkedIn · Bastidores', title: 'Por que um LLM com citação REAL do PubMed ainda pode estar alucinando', hook: 'Auditei manualmente cada frase gerada pelo meu protótipo RAG científico. Eis o que descobri.', outline: ['Diferença entre "referência existe" e "referência sustenta a afirmação".', 'Como construí o `citation-claim-auditor` para avaliar suporte de evidência.', 'Ensinando o sistema a dizer "não encontrei evidência suficiente".'], cta: 'Link para `citation-claim-auditor`.' },
  { id: 'post-10-4', month: 10, week: 3, format: 'Release · Portfólio', title: 'Release `bioevidence-ai`: assistente de pesquisa bibliográfica com rastreabilidade e recusa segura', hook: 'Em ciência, um sistema que admite não saber vale muito mais do que um que inventa bonito.', outline: ['Demo do `bioevidence-ai` abrindo as fontes oficiais do PubMed.', 'Métricas de recuperação e auditoria humana publicadas no README.', 'Limitações claras: resumo de evidência não é recomendação médica.'], cta: 'Link para a Release `bioevidence-ai`.' },

  // Month 11: Novembro
  { id: 'post-11-1', month: 11, week: 0, format: 'LinkedIn · Conceito', title: 'SMILES: como a química computacional transforma moléculas 3D em strings de texto', hook: 'Da água à cafeína: aprendendo a representar e consultar moléculas via API do PubChem.', outline: ['O que é notação SMILES e por que ela conecta química e IA.', 'Consulta programática no PubChem com cache e tratamento de campos ausentes.', 'Por que foco em moléculas conhecidas de referência e segurança científica.'], cta: 'Link para `molecule-id-registry`.' },
  { id: 'post-11-2', month: 11, week: 1, format: 'LinkedIn · Demo + Código', title: 'RDKit em Python: calculando descritores moleculares (e diferenciando calculado de medido)', hook: 'Massa molecular, LogP e TPSA em 10 linhas de Python — mas cuidado com o que você conclui.', outline: ['Como o RDKit valida estruturas e calcula descritores físico-químicos.', 'Gráficos comparativos no `molecular-descriptor-chart`.', 'Por que um valor calculado por fórmula nunca substitui medição experimental.'], cta: 'Link para `molecular-descriptor-chart`.' },
  { id: 'post-11-3', month: 11, week: 2, format: 'LinkedIn · Visual', title: 'Gerando cartões científicos 2D de moléculas com RDKit e HTML autônomo', hook: 'Comunicação científica limpa: cada molécula com estrutura 2D, fonte, unidade e limites de leitura.', outline: ['Galeria visual gerada pelo `chemical-structure-cards`.', 'Validação automática de unidades e tipos com `chemical-property-validator`.', 'O que NÃO se pode concluir sobre eficácia sem dados experimentais.'], cta: 'Link para `chemical-structure-cards`.' },
  { id: 'post-11-4', month: 11, week: 3, format: 'Release · Portfólio', title: 'Release `molecule-intelligence`: explorador educacional de química computacional', hook: 'Mês 11 fechado: 11 meses consecutivos publicando código aberto em IA & Biotech.', outline: ['Tour rápido pela interface de consulta e descritores.', 'Rastreabilidade por campo: origem, unidade e método.', 'Preparação final para o Capstone de Dezembro (`regenera-intelligence`).'], cta: 'Link para a Release `molecule-intelligence`.' },

  // Month 12: Dezembro
  { id: 'post-12-1', month: 12, week: 0, format: 'Thread / Resenha de Paper', title: 'Pré-registrando meu Capstone no OSF antes de rodar o código (`regenera-intelligence`)', hook: 'Na ciência aberta, você declara sua hipótese ANTES de ver os resultados — não depois.', outline: ['Como conectei o paper *Hallmarks of Aging (2023)* à minha pergunta exploratória.', 'Arquitetura que integra expressão gênica + proteínas + evidência PubMed.', 'Qual resultado contrariaria minha própria hipótese.'], cta: 'Link para o protocolo no OSF e `bio-research-provenance-graph`.' },
  { id: 'post-12-2', month: 12, week: 1, format: 'LinkedIn · Demo + Código', title: 'Integrando Gene → Proteína → Expressão → Artigo com proveniência total e CI no GitHub', hook: 'Se o seu código só roda no seu notebook, ele ainda não é ciência reproduzível.', outline: ['Como montei o pipeline integrado + `reproducibility-ci-kit` no GitHub Actions.', 'Empacotando com Conda/Docker para rodar em ambiente limpo.', 'A diferença entre associação computacional e evidência experimental direta.'], cta: 'Link para `reproducibility-ci-kit`.' },
  { id: 'post-12-3', month: 12, week: 2, format: 'LinkedIn · Comunidade', title: 'Pedi revisão externa do meu projeto na comunidade — eis o que descobri', hook: 'Feedback crítico de quem já está na área acelera meses de estudo solitário.', outline: ['Bugs, vieses e pontos cegos encontrados ao testar em ambiente limpo.', 'O valor de comunidades como RSG-Brazil e Liga Brasileira de Bioinformática.', 'Ajustes feitos com base em revisão real.'], cta: 'Agradeça revisores/comunidade + link para `dataset-documentation-pack`.' },
  { id: 'post-12-4', month: 12, week: 3, format: 'Artigo Técnico / Retrospectiva', title: '1 ano de IA & Biotecnologia: 60 projetos no GitHub, Release do Capstone e meu plano para 2028', hook: 'De zero linhas de bioinformática a um MVP citável no Zenodo — com resultados reais e sem promessas vazias.', outline: ['Apresentação completa do `regenera-intelligence` (métodos, resultados, limitações).', 'O que funcionou, o que falhou e os números reais do ano.', 'Qual nicho de IA + Biotech escolhi aprofundar em 2028.'], cta: 'Link para a Release `regenera-intelligence`, Zenodo DOI e relatório anual.' }
];

// Curated Paper Reading Club (13 foundational & state-of-the-art papers, 1 per module)
const curatedPapers = [
  { id: 'paper-00', month: 0, year: 2023, venue: 'Review · PMC', title: 'Fibroblasts and the extracellular matrix in skin aging', authors: 'Revisão científica (PMC10409944)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10409944/', why: 'Dá o contexto biológico do fio condutor do seu roadmap (fibroblastos, colágeno e matriz extracelular).' },
  { id: 'paper-01', month: 1, year: 2009, venue: 'Bioinformatics', title: 'Biopython: freely available Python tools for computational molecular biology and bioinformatics', authors: 'Cock et al.', url: 'https://doi.org/10.1093/bioinformatics/btp163', why: 'Paper clássico da biblioteca que você vai usar o ano inteiro — ótimo primeiro artigo de software científico.' },
  { id: 'paper-02', month: 2, year: 2024, venue: 'Nucleic Acids Research', title: 'Database resources of the National Center for Biotechnology Information', authors: 'Sayers et al.', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Database+resources+of+the+National+Center+for+Biotechnology+Information+Sayers', why: 'Entenda a arquitetura do ecossistema NCBI (Gene, PubMed, GEO, Entrez) pela boca dos criadores.' },
  { id: 'paper-03', month: 3, year: 2013, venue: 'Nature Methods', title: 'Points of Significance: Significance, P values and t-tests / Association, correlation and causation', authors: 'Krzywinski & Altman', url: 'https://www.nature.com/collections/qghhqm', why: 'Coleção curta e lendária da Nature Methods para blindar seu rigor em bioestatística.' },
  { id: 'paper-04', month: 4, year: 2014, venue: 'Genome Biology', title: 'Moderated estimation of fold change and dispersion for RNA-seq data with DESeq2', authors: 'Love, Huber & Anders', url: 'https://doi.org/10.1186/s13059-014-0550-8', why: 'Um dos artigos mais citados da história da bioinformática — a base matemática da expressão diferencial.' },
  { id: 'paper-05', month: 5, year: 2018, venue: 'Genome Biology', title: 'Predicting age from the transcriptome of human dermal fibroblasts', authors: 'Fleischer et al.', url: 'https://doi.org/10.1186/s13059-018-1599-6', why: 'Artigo original do dataset GSE113957 que você vai reanalisar no projeto `skinage-ai`.' },
  { id: 'paper-06', month: 6, year: 2018, venue: 'Nature Reviews Microbiology', title: 'Best practices for analysing microbiomes', authors: 'Knight et al.', url: 'https://doi.org/10.1038/s41579-018-0029-9', why: 'Guia definitivo sobre armadilhas, dados composicionais e boas práticas em estudos de microbioma.' },
  { id: 'paper-07', month: 7, year: 2021, venue: 'Nature', title: 'Highly accurate protein structure prediction with AlphaFold', authors: 'Jumper et al. (DeepMind)', url: 'https://doi.org/10.1038/s41586-021-03819-2', why: 'O marco histórico da IA em biologia estrutural — leia focando em arquitetura conceitual e métricas de confiança.' },
  { id: 'paper-08', month: 7, year: 2023, venue: 'Science', title: 'Evolutionary-scale prediction of atomic-level protein structure with a language model (ESM-2)', authors: 'Lin et al. (Meta AI)', url: 'https://doi.org/10.1126/science.ade2574', why: 'Mostra como modelos de linguagem (Transformers) aprendem evolução e estrutura direto de sequências proteicas.' },
  { id: 'paper-09', month: 8, year: 2023, venue: 'Scientific Data', title: 'MedMNIST v2 — A large-scale lightweight benchmark for 2D and 3D biomedical image classification', authors: 'Yang et al.', url: 'https://doi.org/10.1038/s41597-022-01721-8', why: 'Entenda exatamente como os datasets, splits e limitações do MedMNIST foram construídos.' },
  { id: 'paper-10', month: 9, year: 2023, venue: 'Nature Reviews Genetics', title: 'Best practices for single-cell analysis across modalities', authors: 'Heumos et al.', url: 'https://doi.org/10.1038/s41576-023-00586-w', why: 'O padrão-ouro moderno de single-cell (base do livro Single-Cell Best Practices e do ecossistema Scanpy).' },
  { id: 'paper-11', month: 10, year: 2020, venue: 'NeurIPS', title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', authors: 'Lewis et al.', url: 'https://arxiv.org/abs/2005.11401', why: 'O paper fundador de RAG — essencial para projetar o `bioevidence-ai` com rigor de recuperação e citação.' },
  { id: 'paper-12', month: 12, year: 2023, venue: 'Cell', title: 'Hallmarks of aging: An expanding universe', authors: 'López-Otín et al.', url: 'https://doi.org/10.1016/j.cell.2022.11.001', why: 'Mapa conceitual mais influente da biologia do envelhecimento — dá estatura científica ao seu Capstone.' }
];
