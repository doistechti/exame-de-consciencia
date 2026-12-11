# Exame de consciência

Site para preparar a confissão (HTML, CSS e JavaScript puros, sem build), servido por um pequeno backend Node.js que também registra a pesquisa e oferece um portal de consulta:

- **Início**: "Antes de começar" e botão "Continuar na etapa N" para retomar de onde parou
- **Exame guiado**: 16 etapas, uma por tela: os 10 mandamentos da Lei de Deus, os 5 mandamentos da Igreja e "Para finalizar" (com a reflexão final). Tem barra de progresso, perguntas marcáveis e "Revisei este mandamento" (contador "X de 16 revisados")
- **Minha lista**: itens marcados, anotações pessoais, copiar, ocultar, imprimir e limpar (com desfazer)
- **Como me confessar** (aba Orações): passo a passo, Ato de contrição e "Já me confessei", que apaga a lista após confirmação
- **Fim**: mensagem final, avaliação em estrelas e convite para a pesquisa
- **Pesquisa**: "O que faria sentido em um app católico?", com tela de agradecimento
- Tamanho de texto ajustável (Aa)

- **Portal da pesquisa** (`/admin/`): login único, resumo com contagens e médias de estrelas, lista de respostas filtrada por data e exportação em CSV

Marcações e anotações do exame ficam **só no navegador** de quem usa (`localStorage`) e nunca são enviadas. Só as respostas da pesquisa e as estrelas vão ao servidor, sem nome, contato ou IP.

A análise de usabilidade que originou o design está em [`docs/ANALISE-UX.md`](docs/ANALISE-UX.md).

## Estrutura

```
index.html        telas (início, exame, lista, orações, fim, pesquisa, obrigado), navegação por #hash
css/style.css     estilos e tokens de cor (:root)
img/              imagens (logo da DoisTech na assinatura do rodapé)
js/data.js        conteúdo: perguntas (CMDS), reflexão final (REFLEXAO) e opções da pesquisa (SUGESTOES)
js/app.js         lógica e estado do app; fila de envio da pesquisa e das estrelas
admin/            portal da pesquisa (login + painel)
server/           backend Node.js sem dependências externas (node:http, node:sqlite, node:crypto)
scripts/          utilitários (gerar hash da senha do portal)
test/             testes da API (node --test)
docs/             análise de UX e decisões de arquitetura (ADR)
```

## Rodar localmente

Requer Node.js 22.13 ou mais recente.

```bash
cp .env.example .env          # preencha ADMIN_USER e ADMIN_PASSWORD_HASH
npm run hash-senha            # gera o ADMIN_PASSWORD_HASH (a senha não aparece na tela)
npm run dev                   # http://localhost:3000  ·  portal em http://localhost:3000/admin/
npm test                      # testes da API
```

O banco SQLite é criado em `data/pesquisa.db` (fora do Git). Abrir `index.html` direto no navegador continua funcionando para o exame, mas a pesquisa fica na fila do aparelho até haver servidor.

## API

| Método e caminho | Acesso | Uso |
| --- | --- | --- |
| `POST /api/pesquisa` | público | `{ ref, itens: [texto da opção], outra }`. `ref` aleatória: reenviar não duplica |
| `POST /api/avaliacao` | público | `{ ref, tipo: "exame" \| "pesquisa", nota: 1–5 }`. Mesma `ref` atualiza a nota |
| `POST /api/admin/login` · `POST /api/admin/logout` | portal | sessão por cookie `HttpOnly`, `SameSite=Strict` |
| `GET /api/admin/resumo?de=&ate=` | portal | totais, contagem por opção e médias das estrelas |
| `GET /api/admin/respostas?de=&ate=&pagina=` | portal | respostas, 50 por página, mais recentes primeiro |
| `GET /api/admin/respostas.csv?de=&ate=` | portal | exportação (separador `;`, UTF-8 com BOM para o Excel) |
| `GET /api/saude` | público | verificação de saúde |

Datas em `AAAA-MM-DD`, no fuso de `TZ_OFFSET` (padrão Brasília). As rotas públicas aceitam até 30 requisições por minuto por IP e o login bloqueia por 15 minutos após 5 tentativas erradas.

## Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `ADMIN_USER` | (vazio) | usuário do portal; vazio = nenhum login aceito |
| `ADMIN_PASSWORD_HASH` | (vazio) | hash scrypt gerado por `npm run hash-senha` |
| `PORT` | `3000` | porta HTTP |
| `DB_PATH` | `./data/pesquisa.db` | arquivo SQLite (no contêiner: `/app/data/pesquisa.db`) |
| `TRUST_PROXY` | `0` (`1` no contêiner) | usa o IP de `X-Forwarded-For` (atrás do proxy do EasyPanel) |
| `COOKIE_SECURE` | `1` em produção | cookie só por HTTPS |
| `SESSION_HOURS` | `8` | duração da sessão do portal |
| `TZ_OFFSET` | `-03:00` | fuso dos filtros por data e do CSV |

## Publicar no EasyPanel

1. Crie um serviço **App** a partir deste repositório (branch `master`), com build pelo `Dockerfile`.
2. Em **Environment**, cadastre `ADMIN_USER` e `ADMIN_PASSWORD_HASH` (nunca no código).
3. Em **Mounts**, crie um **volume** montado em `/app/data`: é onde fica o banco. Sem volume, as respostas se perdem a cada deploy.
4. Em **Domains**, aponte o domínio para a porta `3000` com HTTPS.
5. Faça **Deploy**. Para publicar automaticamente a cada push, ative o deploy automático (webhook) do serviço.

Backup: copie o arquivo `pesquisa.db` do volume periodicamente. As sessões do portal ficam em memória; cada deploy pede login de novo.

O GitHub Pages não executa o backend. Lá o exame funciona, mas a pesquisa não chega ao servidor.

## Editar o conteúdo

As perguntas ficam em `js/data.js`, no array `CMDS`; as orações, direto em `index.html` (aba Orações). Para mudar as cores, altere as variáveis no início de `css/style.css` (`:root`).
As marcações são salvas pela posição (`etapa-pergunta`). Alterar o texto de uma pergunta ou incluir perguntas **no fim** de uma etapa mantém as marcações de quem já usou. Para inserir ou reordenar etapas, adicione um passo à migração no início de `js/app.js` (`CVKEY`), como foi feito na inclusão dos mandamentos da Igreja. Para mudar a ordem das perguntas ou remover perguntas, aumente `KEY` em `js/app.js` (ex.: `-v2`): isso zera as marcações antigas.
