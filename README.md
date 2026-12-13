# Forja 3D – modelos 3D para Roblox e outros jogos

Escreves o objeto (ex.: "castelo de pedra grande"), vês em 3D e exportas GLB, STL ou JSON. **Não precisa de chave nem de conta.**

## GitHub Pages (sem configurar nada)
Carrega estes ficheiros para a raiz do repositório e ativa Settings > Pages > Deploy from a branch > main / (root).

## O que a app sabe criar sem chave
Mesa, cadeira, cama, casa, torre, castelo, árvore, pinheiro, espada, escudo, candeeiro, foguetão, carro, baú, ponte, cerca, cogumelo, fogueira. Podes juntar material, cor e tamanho. Para outros objetos tenta uma IA gratuita (pode falhar) e, se quiseres, o Claude com chave opcional.

## Roblox Studio (precisa do servidor no teu PC)
1. Instala o Node.js 18+ e corre `iniciar.bat` (ou `iniciar.sh`). Abre http://localhost:3030.
2. Copia `IAModelos.lua` para a pasta de plugins do Studio (separador Plugins > Plugins Folder), abre o painel e carrega em Ligar.
3. No browser, carrega em Enviar para o Studio.
O `.env` (opcional) pode ter `ANTHROPIC_API_KEY` e, para texturas Google, `GOOGLE_API_KEY` e `GOOGLE_CX`. Nunca faças commit do `.env`.

## Limites
Os modelos são peças primitivas, não malhas esculpidas. No Studio entram como Parts com Material e cor.
