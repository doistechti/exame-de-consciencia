# ADR-001: Backend Node.js com SQLite para a pesquisa e o portal

- **Data:** 2026-12-11
- **Status:** proposto

## Contexto

A pesquisa "O que faria sentido em um app católico?" e as avaliações em estrelas ficavam só no `localStorage` do aparelho. É preciso registrá-las num servidor e consultá-las num portal com login único (usuário e senha). O app era um site estático (GitHub Pages e um contêiner nginx no EasyPanel), sem backend.

## Decisão

- **Um único serviço Node.js** no mesmo repositório entrega o site, a API pública da pesquisa e o portal (`/admin/`). Ele roda no EasyPanel e substitui o contêiner nginx.
- **Sem dependências externas:** usa só `node:http`, `node:sqlite` e `node:crypto` (Node 22.13 ou mais recente; a imagem usa Node 24). Não há pacotes para auditar nem atualizar.
- **SQLite** num volume persistente (`/app/data`). O volume de dados é baixo e há um único processo.
- **Login único:**
  - o usuário e o hash scrypt da senha vêm de variáveis de ambiente;
  - a sessão fica em memória, com cookie `HttpOnly`, `SameSite=Strict` e `Secure`;
  - há limite de tentativas de login por IP.
- **Privacidade (LGPD):**
  - grava só as opções escolhidas, o texto livre, as notas e a data;
  - não grava IP, nome nem contato;
  - os logs registram só método, caminho, status e tempo.
- **Envio resiliente:** o app guarda cada envio numa fila local e o reenvia até ser confirmado. Uma referência aleatória (`ref`) torna o envio idempotente.

## Alternativas consideradas

- **Site no Pages e API separada:** exige CORS, dois deploys e dois domínios.
- **Postgres:** mais robusto, mas é mais um serviço para operar. Vale reavaliar se houver vários processos ou um volume grande.
- **Serviço de formulários (Google Forms, Formspree):** daria menos controle sobre os dados e o portal ficaria em outra ferramenta.

## Consequências

- O GitHub Pages deixa de ser o ambiente principal: lá a pesquisa não chega ao servidor.
- É preciso fazer backup do volume `/app/data`.
- Reiniciar o serviço encerra as sessões do portal.
- Para escalar a mais de uma instância, será preciso trocar o SQLite e as sessões em memória.
