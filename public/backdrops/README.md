# Backdrops Fotográficos Industriais

Coloque aqui as imagens de fundo reais em formato `.webp` para a camada de **Imersão Visual Realista** (`src/theme/backdropRegistry.ts`).

Enquanto um arquivo `.webp` não estiver presente, o componente `RealisticBackdrop` oculta a tag `<img>` silenciosamente e exibe o gradiente industrial de fallback (`fallbackGradient`) sem erros visuais.

## Especificações recomendadas
- **Formato:** WebP (`.webp`)
- **Resolução:** `1280x720` a `1600x900` (16:9)
- **Peso alvo:** `80–150 KB` por arquivo
- **Composição:** fundos levemente escurecidos, sem texto legível no centro

## Arquivos esperados

| ID | Arquivo | Ambiente sugerido |
| :--- | :--- | :--- |
| `hub` | `factory-hub.webp` | Interior de fábrica / galpão industrial |
| `foundations` | `foundations.webp` | Bancada de elétrica básica |
| `panel` | `panel.webp` | Quadro de comando aberto |
| `sensors` | `sensors.webp` | Esteira com sensores industriais |
| `plc` | `plc.webp` | CLP em trilho DIN |
| `vfd` | `vfd.webp` | Inversor de frequência em painel |
| `motors` | `motors.webp` | Motor trifásico aletado em close |
| `pneumatics` | `pneumatics.webp` | Bancada eletropneumática |
| `safety` | `safety.webp` | Célula de máquina / grade NR-12 |
| `hmi-networks` | `hmi-networks.webp` | Sala de controle / IHM |
| `instrumentation-pid` | `instrumentation-pid.webp` | Tubulação / tanques de processo |
| `inspection-desk` | `inspection-desk.webp` | Mesa / bancada ESD para documentos |
| `plantao-geral` | `plantao-geral.webp` | Chão de fábrica em plantão |
