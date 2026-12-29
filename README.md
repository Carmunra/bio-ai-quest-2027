# 🧬 Bio-AI Quest 2027 — Roadmap Gamificado de IA & Biotecnologia

Aplicativo desktop (Electron) gamificado para guiar uma jornada completa de formação em **Inteligência Artificial aplicada à Biotecnologia & Biologia Computacional** — da primeira linha de Python à pesquisa aberta reproduzível.

## ✨ O que o aplicativo oferece

- **Visual Bioluminescent Dark Lab** (com alternância para **Modo Claro ☀️/🌙**)
- **Sistema completo de Gamificação**:
  - **XP & 10 Níveis de Evolução** (de 🧫 *Aprendiz Celular* até 🏆 *Referência IA & Biotech*)
  - **Ofensiva / Streak de estudos (🔥 dias seguidos)**
  - **12 Conquistas desbloqueáveis** + feedback animado de `+XP` e confete em Canvas
- **60 Projetos Práticos no GitHub** (12 projetos mensais principais + 48 desafios extras no Laboratório, organizados por porte)
- **Guias de Estudo Passo a Passo** em todos os 13 módulos (setup de ambiente, capítulos/aulas exatas, roteiro prático de implementação e erros clássicos para evitar)
- **Trilha técnica atualizada**: Python, Biopython, WSL2/Linux, Conda/Mamba, Docker, Bioestatística, RNA-seq, Machine Learning sem data leakage, AlphaFold, **Protein Language Models (ESM-2)**, Álgebra Linear & PyTorch, **Single-Cell em Python (`Scanpy`/`AnnData`)**, RAG científico no PubMed e RDKit
- **52 Roteiros de Posts prontos** (Build in Public / LinkedIn / Blog / GitHub) com gancho, estrutura e botão de copiar
- **Clube de Papers Pessoal** com 13 artigos curados + adição de artigos próprios e ficha crítica salva automaticamente
- **Salvamento local atômico** em `data/progress.json` com backup automático e exportação/importação JSON

## 🚀 Como executar localmente

```bash
npm install
npm start
```

No Windows, você também pode criar atalhos na Área de Trabalho e no Menu Iniciar:

```bash
npm run shortcut
```

## 📁 Estrutura do projeto

```text
├── main.js                   # Processo principal Electron e persistência atômica
├── preload.js                # Ponte IPC segura (window.roadmapAPI)
├── renderer/
│   ├── index.html            # Interface principal (Roadmap, Lab, Posts, Papers, Conquistas, Biblioteca)
│   ├── styles.css            # Tema Bioluminescent Dark Lab + Light Mode
│   ├── data.js               # 41 recursos, 13 módulos e 48 desafios extras
│   ├── guides-data.js        # Guias passo a passo, 52 posts e 13 papers curados
│   ├── gamification.js       # Motor de XP, 10 níveis, streaks, 12 conquistas e confete
│   └── app.js                # Lógica interativa e persistência
├── assets/                   # Ícones do aplicativo
└── scripts/                  # Scripts auxiliares de atalho e ícone no Windows
```

## 📄 Licença & Uso

Projeto educacional e de ciência aberta. Os dados pessoais de progresso ficam isolados em `data/` (ignorado pelo Git).
