# EletroLab IEC — Simulador de Comandos Elétricos

Simulador educacional interativo de comandos elétricos industriais no padrão **IEC**, com painel DIN realista, multímetro digital (`VAC` / `CONT`), motor trifásico, áudio industrial procedural via **Web Audio API** e suporte a **PWA (offline)**.

## Trilha de Aprendizado

O jogo é organizado em **4 módulos** progressivos:

- **Módulo 1 — Fundamentos**
  - **L01 — Primeiro Circuito**: energização básica e leitura de alimentação no painel.
  - **L02 — Botoeira NA / NF**: diferença prática entre contatos normalmente aberto e normalmente fechado.
  - **L03 — Primeiro Multímetro**: uso das pontas de prova em `VAC` (tensão CA) e `CONT` (continuidade com circuito desenergizado).
- **Módulo 2 — Partida Direta**
  - **L04 — Partida Direta com Selo**: montagem do circuito de força e comando com contato de selo (`K1:13-14`) e proteção térmica.
- **Módulo 3 — Reversão**
  - **L05 — Reversão com Intertravamento**: inversão de rotação (`CW` / `CCW`) com intertravamento elétrico entre `K1` e `K2`.
- **Módulo 4 — Manutenção**
  - **L06 — Plantão: Selo Aberto**: diagnóstico e correção de falha real utilizando multímetro e substituição de componente.

## Atalhos de Teclado

| Tecla | Ação |
| --- | --- |
| `1` | Ferramenta **Conectar cabos** |
| `2` | Ferramenta **Remover cabos** |
| `3` | Ferramenta **Ponta de prova vermelha** |
| `4` | Ferramenta **Ponta de prova preta** |
| `Esc` | Cancelar cabo em andamento ou soltar pontas de prova |
| `R` | Resetar fase atual (solicita confirmação se houver 3 ou mais cabos adicionados) |

## Áudio Industrial Procedural

O motor de áudio em `src/audio/soundEngine.ts` sintetiza todos os efeitos em tempo real via **Web Audio API** (sem arquivos `.mp3`/`.wav` externos):

- **Bater do contator (`playContactorClack`)**: som metálico curto disparado apenas na transição de `energized`.
- **Arco de curto-circuito (`playShortCircuitArc`)**: estalo saturado e desarme de `Q1` com flash visual no painel.
- **Disjuntor (`playBreakerToggle`)**: clique mecânico firme ao ligar/desligar.
- **Relé térmico (`playThermalTrip`)**: clique grave seguido de bip curto de alerta.
- **Continuidade (`playContinuityBeep`)**: tom senoidal contínuo (~2 kHz) em modo `CONT` com circuito fechado.
- **Motor trifásico (`setMotorHum`)**: ronco contínuo suave em operação normal e som vibrante em falta de fase (`SINGLE_PHASING`).
- **Conclusão (`playSuccessChime`)**: acorde curto ao concluir etapa do tutorial ou fase.

O botão **ON/OFF** na barra de ferramentas controla o mudo e persiste a preferência no `localStorage`.

## Desenvolvimento, Testes e Build

```bash
# Instalar dependências
npm install

# Ambiente de desenvolvimento
npm run dev

# Rodar testes do motor de simulação (execução manual)
npx vitest run

# Gerar build de produção (inclui validação TypeScript)
npm run build

# Visualizar build de produção localmente
npm run preview
```

## Deploy Estático & PWA

O projeto usa `base: './'` no `vite.config.ts`, `manifest.webmanifest`, ícone vetorial `icon.svg` e Service Worker `sw.js` em `public/` para funcionar **offline** após o primeiro acesso.

- **Vercel**: importe o repositório, framework **Vite**, build command `npm run build`, output directory `dist`.
- **Netlify**: build command `npm run build`, publish directory `dist`.
- **GitHub Pages**: publique o conteúdo da pasta `dist/` via GitHub Actions (`actions/deploy-pages`) ou branch `gh-pages`. Como o `base` é `./`, o app funciona normalmente em subdiretórios (`https://usuario.github.io/repositorio/`).
