# Análise de usabilidade e decisões de design

Avaliação heurística (Nielsen) e de acessibilidade da primeira versão, e o que mudou.

| # | Problema na versão 1 | Heurística | Mudança |
|---|---|---|---|
| 1 | 11 sanfonas fechadas, sem noção de progresso nem de "quanto falta" | Visibilidade do estado | Fluxo guiado: **um mandamento por tela**, "Etapa X de 11" e barra de 11 segmentos (atual, com marcações, vazio) que também serve de atalho |
| 2 | Muita informação de uma vez, sobretudo no celular | Carga cognitiva / Hick | Uma etapa por vez, 3 a 7 perguntas, botões **Voltar / Próximo** fixos no rodapé (alcance do polegar) |
| 3 | Caixas de marcação de 22 px, área de toque pequena | Fitts / WCAG 2.5.8 | Linha inteira clicável (≥ 56 px), caixa de 28 px, fundo azul claro quando marcada |
| 4 | Início sem orientação: o usuário cai direto numa lista | Correspondência com o mundo real | Tela inicial: o que é, **como funciona em 3 passos** (Reze, Examine, Confesse) e botão "Começar / Continuar" |
| 5 | Texto pequeno e fixo, público inclui idosos | Acessibilidade | Botão **Aa** com 3 tamanhos de texto (salvo no aparelho), base de 18 px |
| 6 | "Limpar" apagava tudo sem volta | Prevenção de erros / controle do usuário | Remoção item a item e "Limpar tudo" com aviso e **Desfazer** por 8 s (sem `confirm()`) |
| 7 | Lista exposta na tela, o que pode incomodar em lugar público | Privacidade | Botão **Ocultar** (desfoca a lista) e aviso de que nada sai do aparelho |
| 8 | Sem lugar para o que não cabe nas perguntas | Flexibilidade | **Anotações pessoais** na lista, salvas localmente |
| 9 | Fim do fluxo sem próximo passo | Fluxo / orientação | Última etapa leva a "Revisar minha lista" e, depois, "Estou pronto(a) para confessar" (orações) |
| 10 | Retomar depois exigia procurar onde parou | Reconhecimento em vez de memória | Última etapa e marcações salvas; botão vira **Continuar o exame** |
| 11 | Navegação por abas sem estado claro | Consistência | Abas fixas com estado atual e contador na "Minha lista"; botão Voltar do navegador funciona (rotas por `#exame-3`) |
| 12 | Foco e leitores de tela | WCAG 2.4.7, 4.1.2 | Foco visível, `aria-current`, rótulos nos segmentos e nos botões de remover, contador em `aria-live`, `prefers-reduced-motion` |
| 13 | Impressão não prevista | Flexibilidade | Estilos de impressão (lista e anotações limpas); botão **Imprimir** aparece quando o navegador permite |

## UI (versão 4: azul e cartões brancos, cabeçalho editorial)
- Feedback: manter o **azul** e os **cartões brancos** da v2 e o **cabeçalho/menu da v3**.
- Cabeçalho não fixo e com respiro; o texto explicativo vem **antes** das abas (Exame, Minha lista, Orações), que são rótulos em caixa-alta com sublinhado azul.
- Paleta: fundo `#f4f9fe`, cartões brancos, tinta `#1f3248`, azul de ação `#2a6db0` e `#1f568e` para texto azul (contraste ≥ 6:1).
- Mandamentos com numeração romana (I a X) em selo azul-claro; o 11º bloco usa ✢.
- Tipografia: Cormorant Garamond (títulos), Newsreader (perguntas e orações), Hanken Grotesk (rótulos e menu).
- Cartões com raio grande e sombra suave; botões arredondados, um primário azul por tela.
- Sem nome de paróquia ou logo.

## Não coberto (próximos passos)
- Teste com pessoas reais (jovens e idosos) antes de divulgar.
- Revisão do conteúdo por um sacerdote.
- Modo escuro, se desejado.
