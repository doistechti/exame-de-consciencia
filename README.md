# Exame de consciência

Site estático (HTML, CSS e JavaScript puros, sem build) para preparar a confissão:

- **Início**: "Antes de começar" e botão "Continuar na etapa N" para retomar de onde parou
- **Exame guiado**: 16 etapas, uma por tela: os 10 mandamentos da Lei de Deus, os 5 mandamentos da Igreja e "Para finalizar" (com a reflexão final). Tem barra de progresso, perguntas marcáveis e "Revisei este mandamento" (contador "X de 16 revisados")
- **Minha lista**: itens marcados, anotações pessoais, copiar, ocultar, imprimir e limpar (com desfazer)
- **Como me confessar** (aba Orações): passo a passo, Ato de contrição e "Já me confessei", que apaga a lista após confirmação
- **Fim**: mensagem final, avaliação em estrelas e convite para a pesquisa
- **Pesquisa**: "O que faria sentido em um app católico?", com tela de agradecimento
- Tamanho de texto ajustável (Aa)

Marcações, anotações, avaliações e respostas da pesquisa ficam salvas apenas no navegador de quem usa (`localStorage`). Nada é enviado a servidor.

A análise de usabilidade que originou o design está em [`docs/ANALISE-UX.md`](docs/ANALISE-UX.md).

## Estrutura

```
index.html      telas (início, exame, lista, orações, fim, pesquisa, obrigado) — navegação por #hash
css/style.css   estilos e tokens de cor (:root)
js/data.js      conteúdo: perguntas por etapa (const CMDS), reflexão final (const REFLEXAO) e opções da pesquisa (const SUGESTOES)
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
As marcações são salvas pela posição (`etapa-pergunta`). Alterar o texto de uma pergunta ou incluir perguntas **no fim** de uma etapa mantém as marcações de quem já usou. Para inserir ou reordenar etapas, adicione um passo à migração no início de `js/app.js` (`CVKEY`), como foi feito na inclusão dos mandamentos da Igreja. Para mudar a ordem das perguntas ou remover perguntas, aumente `KEY` em `js/app.js` (ex.: `-v2`): isso zera as marcações antigas.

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
