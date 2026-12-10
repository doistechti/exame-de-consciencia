# Exame de consciência — Paróquia Santa Luzia · Gardênia Azul

Site estático (HTML, CSS e JavaScript puros, sem build) para preparar a confissão:

- **Exame de consciência** pelos dez mandamentos, com perguntas marcáveis
- **Meus pecados**: lista pessoal montada a partir das marcações, com botão de copiar
- **Orações e orientações**: "Para me preparar" e Ato de contrição

As marcações ficam salvas apenas no navegador de quem usa (`localStorage`). Nada é enviado a servidor.

## Estrutura

```
index.html      páginas (exame, orações, meus pecados) — navegação por #hash
css/style.css   estilos
js/app.js       conteúdo (const CMDS e PRAYERS) e lógica
```

## Rodar localmente

Abra `index.html` no navegador, ou:

```bash
python3 -m http.server 8000   # http://localhost:8000
```

## Editar o conteúdo

As perguntas ficam em `js/app.js`, no array `CMDS`; as orações, em `PRAYERS`. Para mudar as cores, altere as variáveis no início de `css/style.css` (`:root`).
Se você alterar o texto de uma pergunta, as marcações salvas por quem já usou continuam valendo; se mudar a **ordem** ou remover perguntas, aumente `KEY` em `app.js` (ex.: `-v2`) para zerar marcações antigas.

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
