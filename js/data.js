/* Conteúdo do exame. Edite aqui as perguntas.
   Cada item: { t: título, i: [perguntas], k: símbolo opcional (sem numeração),
   g: "igreja" para os mandamentos da Igreja, d: texto de apresentação opcional,
   s: abertura de seção opcional { t, p: [parágrafos], imp } }
   As marcações são salvas pela posição ("etapa-pergunta"): inclua perguntas novas
   no fim da lista. Ao inserir ou reordenar etapas, ajuste a migração em js/app.js. */
const CMDS=[
{t:"Amar a Deus sobre todas as coisas",i:[
"Deixei a oração de lado por descuido ou indiferença?",
"Duvido voluntariamente da bondade de Deus ou me recuso a confiar nele?",
"Coloquei dinheiro, prestígio, prazer ou trabalho acima de Deus?",
"Recorri a adivinhação, horóscopos, feitiçaria ou práticas supersticiosas?",
"Escondi minha fé por vergonha ou desprezei a fé de outras pessoas?",
"Deixei de procurar conhecer e viver os ensinamentos de Cristo?"]},
{t:"Não tomar seu santo nome em vão",i:[
"Usei o nome de Deus, de Jesus ou dos santos com desrespeito?",
"Blasfemei ou fiz juramentos falsos?",
"Fiz promessas religiosas de modo irresponsável?",
"Usei a religião para manipular ou prejudicar alguém?",
"Falei mal da Igreja ou do Papa?"]},
{t:"Guardar domingos e festas de guarda",i:[
"Faltei à Missa dominical ou de preceito sem motivo sério?",
"Participei da Missa sem atenção ou respeito, por escolha deliberada?",
"Deixei de dedicar tempo à oração, ao descanso e à convivência familiar?",
"Impus trabalho desnecessário a outras pessoas em dias de descanso?"]},
{t:"Honrar pai e mãe",i:[
"Desrespeitei meus pais, responsáveis ou pessoas idosas?",
"Deixei de ajudar familiares que precisavam de meu cuidado?",
"Fui negligente na educação, no sustento ou na presença junto aos filhos?",
"Fui autoritário, injusto ou indiferente dentro de casa?",
"Falhei no respeito aos deveres legítimos da vida comunitária?",
"Deixei conflitos familiares se agravarem por orgulho ou falta de diálogo?",
"Faltei com respeito às minhas autoridades responsáveis na minha formação?"]},
{t:"Não matar",i:[
"Agredi alguém com palavras, gestos ou atitudes?",
"Guardei rancor, ódio ou desejo de vingança?",
"Pratiquei bullying, humilhação, discriminação ou ameaças?",
"Coloquei minha vida ou a de outros em risco por imprudência?",
"Fui indiferente a pessoas doentes, frágeis ou em sofrimento?",
"Incentivei violência ou tratei a vida humana como descartável?",
"Deixei de buscar reconciliação quando isso era possível e prudente?",
"Desejei a morte de outras pessoas ou a minha?",
"Incentivei ou defendi o aborto?"]},
{t:"Não pecar contra a castidade",i:[
"Tratei outra pessoa como objeto de prazer, sem respeitar sua dignidade?",
"Procurei deliberadamente pornografia ou conteúdos que alimentam a exploração sexual?",
"Pratiquei atos sexuais contrários à castidade própria do meu estado de vida?",
"Fui infiel aos compromissos conjugais ou afetivos?",
"Pressionei alguém ou desrespeitei seus limites e sua liberdade?",
"Fui irresponsável com a fidelidade e o respeito no matrimônio?"]},
{t:"Não furtar",i:[
"Peguei ou retive algo que não me pertencia?",
"Enganei alguém em compras, vendas, contratos ou negócios?",
"Deixei de pagar dívidas ou salários justos quando podia fazê-lo?",
"Desperdicei recursos ou danifiquei bens comuns e alheios?",
"Fui desonesto no trabalho, nos estudos ou no uso do dinheiro?",
"Ignorei injustamente as necessidades de pessoas pobres?",
"Deixei de restituir ou reparar um prejuízo causado?"]},
{t:"Não levantar falso testemunho",i:[
"Menti para obter vantagem ou evitar responsabilidade?",
"Caluniei, difamei ou espalhei rumores sobre alguém?",
"Julguei intenções sem conhecer os fatos?",
"Revelei confidências sem motivo justo?",
"Compartilhei informações falsas ou ofensivas nas redes sociais?",
"Deixei de corrigir uma mentira que prejudicou alguém?"]},
{t:"Não desejar a mulher do próximo",i:[
"Alimentei voluntariamente desejos de infidelidade?",
"Cultivei fantasias que desrespeitam o compromisso matrimonial de alguém?",
"Permiti que a cobiça afetiva prejudicasse minha família ou outra família?",
"Desejei e procurei provocar com roupas ou comportamentos das pessoas compromissadas?",
"Cultivei intrigas para acabar com relacionamentos das pessoas?"]},
{t:"Não cobiçar as coisas alheias",i:[
"Alimentei inveja diante das conquistas de outras pessoas?",
"Desejei obter bens alheios por meios injustos?",
"Deixei a comparação e a ganância dominarem minhas escolhas?",
"Fui ingrato pelo que tenho e indiferente à partilha?"]},
{t:"Participar da Missa aos domingos e dias santos de guarda",g:"igreja",
s:{t:"Os 5 mandamentos da Igreja",p:[
"Os Mandamentos da Igreja nos ajudam a viver nossa fé de maneira concreta, fortalecendo nossa comunhão com Deus, nossa participação na comunidade e nosso compromisso com a vida cristã.",
"Leia cada pergunta com sinceridade e marque as situações que reconhece em sua vida e deseja apresentar a Deus na Confissão."],
imp:"Nem toda situação marcada constitui necessariamente pecado mortal. Para isso, é necessário haver matéria grave, pleno conhecimento e consentimento deliberado."},
d:"A Eucaristia é o centro da vida cristã. Participar da Santa Missa é encontrar-se com Jesus Cristo, alimentar nossa fé e fortalecer a comunhão com os irmãos.",i:[
"Faltei à Missa aos domingos ou dias santos de guarda, por minha própria vontade e sem motivo sério?",
"Deixei de participar da Missa por preguiça, comodismo ou falta de interesse?",
"Cheguei muito atrasado ou saí antes do término da Missa deliberadamente, sem necessidade?",
"Durante a Missa, mantive voluntariamente atitudes de desrespeito ou distraí outras pessoas?",
"Tenho tratado a participação na Eucaristia como algo sem importância em minha vida?"]},
{t:"Confessar-se ao menos uma vez por ano",g:"igreja",
d:"A Confissão é um encontro com a misericórdia de Deus. Por meio desse sacramento, reconhecemos nossas fraquezas, recebemos o perdão e encontramos forças para recomeçar.",i:[
"Deixei passar mais de um ano sem confessar pecados graves que reconhecia ter cometido?",
"Evitei procurar a Confissão por orgulho ou por não querer abandonar um pecado?",
"Escondi conscientemente algum pecado grave durante a Confissão?",
"Confessei-me sem verdadeiro arrependimento ou sem intenção de abandonar o pecado?",
"Deixei de reparar, na medida do possível, algum mal que causei ao próximo?"]},
{t:"Receber a Eucaristia ao menos pela Páscoa da Ressurreição",g:"igreja",
d:"Na Sagrada Comunhão, recebemos o próprio Jesus Cristo. A Igreja nos convida a participar frequentemente desse alimento espiritual, sempre com fé, respeito e a devida preparação.",i:[
"Deixei de receber a Sagrada Comunhão durante o período prescrito pela Igreja, sem motivo legítimo?",
"Recebi a Comunhão sabendo que estava em pecado mortal, sem antes procurar a Confissão sacramental?",
"Aproximei-me da Eucaristia de maneira conscientemente irreverente?",
"Tenho negligenciado a preparação espiritual para receber Jesus na Eucaristia?"]},
{t:"Jejuar e abster-se de carne conforme manda a Santa Mãe Igreja",g:"igreja",
d:"O jejum, a abstinência e a penitência nos ajudam a crescer no domínio de nós mesmos, na conversão do coração e na solidariedade com os que sofrem. Essas práticas devem ser vividas com amor, e não apenas como obrigações externas.",i:[
"Deixei voluntariamente de observar o jejum obrigatório na Quarta-feira de Cinzas ou na Sexta-feira Santa, estando sujeito a essa obrigação?",
"Comi carne deliberadamente na Quarta-feira de Cinzas ou na Sexta-feira Santa, sem motivo legítimo?",
"Deixei de observar a penitência das sextas-feiras, conforme as normas da Igreja, sem motivo justo?",
"Tenho desprezado conscientemente o sentido cristão da penitência e da conversão?"]},
{t:"Ajudar a Igreja em suas necessidades",g:"igreja",
d:"A Igreja é nossa família na fé. Todos somos chamados a colaborar com sua missão, conforme nossas possibilidades, oferecendo tempo, talentos, serviços e recursos materiais. A contribuição deve nascer do amor e da corresponsabilidade, nunca da imposição.",i:[
"Deixei de contribuir com as necessidades da Igreja mesmo tendo condições e reconhecendo essa responsabilidade?",
"Tenho sido indiferente às necessidades concretas da minha comunidade paroquial?",
"Recusei ajudar em alguma necessidade importante da Igreja por puro egoísmo, apesar de poder fazê-lo?",
"Utilizei indevidamente recursos, doações ou bens destinados à Igreja?",
"Tenho deixado de colocar meus dons e capacidades a serviço do próximo por comodismo ou indiferença?"]},
{t:"Amor ao próximo e deveres de vida",k:"✦",i:[
"Deixei de ajudar quem precisava quando estava ao meu alcance?",
"Fui omisso diante de uma injustiça que poderia enfrentar com prudência?",
"Negligenciei meus deveres como cristão, familiar, trabalhador ou membro da comunidade?",
"Recusei pedir perdão ou reparar o mal que causei?",
"Há algum pecado grave que ainda não confessei por vergonha ou ocultação deliberada?"]}
];

/* Reflexão final, mostrada na última etapa do exame. */
const REFLEXAO={
t:"Reflexão final",
p:["Os Mandamentos da Igreja não são apenas regras a cumprir. São caminhos que nos ajudam a permanecer unidos a Cristo e à comunidade.",
"Ao concluir este exame de consciência, pergunte a si mesmo:"],
q:"Tenho vivido minha fé apenas por obrigação ou tenho procurado amar verdadeiramente a Deus e à sua Igreja?",
f:"Que este momento de reflexão seja uma oportunidade de conversão, confiança na misericórdia divina e renovação do compromisso com Jesus Cristo.",
oracao:"Senhor, dai-me um coração sincero para reconhecer minhas faltas, humildade para pedir perdão e coragem para recomeçar. Amém."
};

/* Opções da pesquisa "O que faria sentido em um app católico?".
   Se mudar a ordem, as respostas já gravadas continuam com o texto original. */
const SUGESTOES=[
"Lembrete para a confissão e para as missas",
"Horários de missas e confissões da paróquia",
"Leituras e evangelho do dia",
"Terço e outras orações guiadas, com áudio",
"Via-sacra e novenas com passo a passo",
"Calendário litúrgico e festas dos santos",
"Avisos e eventos da comunidade",
"Trilhas de formação: catequese, Bíblia e catecismo",
"Pedidos de oração compartilhados"
];
