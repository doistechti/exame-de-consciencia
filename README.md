# Exame de consciência

Site estático (HTML, CSS e JavaScript puros, sem build) para preparar a confissão:

- **Exame guiado**: um mandamento por tela, com barra de progresso e perguntas marcáveis
- **Minha lista**: itens marcados, anotações pessoais, copiar, ocultar, imprimir e limpar (com desfazer)
- **Orações e orientações**: "Para me preparar" e Ato de contrição
- Tamanho de texto ajustável (Aa)

As marcações e anotações ficam salvas apenas no navegador de quem usa (`localStorage`). Nada é enviado a servidor.

A análise de usabilidade que originou o design está em [`docs/ANALISE-UX.md`](docs/ANALISE-UX.md).

## Estrutura

```
index.html      telas (início, exame, lista, orações) — navegação por #hash
css/style.css   estilos e tokens de cor (:root)
js/data.js      conteúdo: perguntas por mandamento (const CMDS)
js/app.js       lógica e estado
docs/           análise de UX
```

## Rodar localmente

Abra `index.html` no navegador, ou:

```bash
python3 -m http.server 8000   # http://localhost:8000
```

## Editar o conteúdo

As perguntas ficam em `js/data.js`, no array `CMDS`; as orações, direto em `index.html` (aba Orações). Para mudar as cores, altere as variáveis no início de `css/style.css` (`:root`).
Se você alterar o texto de uma pergunta, as marcações salvas por quem já usou continuam valendo; se mudar a **ordem** ou remover perguntas, aumente `KEY` em `js/app.js` (ex.: `-v2`) para zerar marcações antigas.

## Publicar no GitHub Pages

1. Crie o repositório e envie os arquivos (abaixo).
2. No GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. O site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Criar o repositório

```bash
cd exame-de-consciencia
git init -b main
git add .
git commit -m "Exame de consciência: versão inicial"
git remote add origin https://github.com/SEU-USUARIO/exame-de-consciencia.git
git push -u origin main
```

(Ou com o GitHub CLI: `gh repo create exame-de-consciencia --public --source=. --push`.)
