# Forja 3D – IA de modelos para Roblox e outros jogos

Descreves o objeto, a IA (Claude) monta o modelo, vês em 3D, exportas GLB/STL e envias para o Roblox Studio.

## Instalar (2 minutos)
1. Instala o **Node.js 18+** (nodejs.org).
2. Copia `.env.example` para `.env` e cola a tua chave em `ANTHROPIC_API_KEY` (console.anthropic.com).
3. Duplo clique em `iniciar.bat` (Windows) ou `./iniciar.sh` (Mac/Linux). Abre http://localhost:3030.

## Ligar ao Roblox Studio
1. Studio → separador **Plugins** → **Plugins Folder** → copia `IAModelos.lua` para lá.
2. Abre o painel **IA Modelos 3D** e carrega em **Ligar** (aceita o acesso a localhost).
3. No browser, responde **Sim** à pergunta inicial, cria um modelo e carrega em **Enviar para o Studio**.

## Texturas reais
- Sem configuração: o servidor usa texturas CC0 do Poly Haven (madeira, metal, pedra, tijolo, terreno, tecido).
- Com Google: preenche `GOOGLE_API_KEY` e `GOOGLE_CX` (Programmable Search Engine com pesquisa de imagens). Verifica os direitos das imagens antes de publicares jogos.
- Liga o botão **Texturas reais**. Se falhar, usa texturas procedurais.

## Limites
- Os modelos são peças primitivas (caixas, cilindros, esferas, cones, anéis), não malhas esculpidas.
- No Studio entram como Parts com Material e cor. Texturas de imagem exigem carregar assets no Roblox.
- GLB/STL servem para Blender, Unity, Godot; no Studio usa o importador 3D.

## Estrutura
Tudo está na mesma pasta: `server.js` (servidor e IA), `index.html` + `style.css` + `app.js` + `viewer.js` + `export.js` (interface), `IAModelos.lua` (plugin do Studio).

## Usar com o GitHub
- **Codespaces (recomendado):** cria um repositório com estes ficheiros, abre-o em Code > Codespaces, cria o `.env` e corre `node server.js`. Abre a porta 3030 no separador Ports. Tudo funciona, menos o plugin do Studio, que precisa do servidor no teu PC.
- **GitHub Pages:** carrega o conteúdo do ZIP para a raiz do repositório (o `index.html` tem de ficar na raiz) e ativa em Settings > Pages > Deploy from a branch > main / (root). Não precisas de mudar nada nos ficheiros: a app deteta o GitHub Pages, pede a tua chave numa caixa e guarda-a só no teu browser. Sem texturas Google nem ligação ao Studio.
- **Nunca** faças commit do `.env` nem da chave. O `.gitignore` já os exclui.
