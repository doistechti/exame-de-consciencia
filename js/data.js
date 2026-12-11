/* Conteúdo do exame. Edite aqui as perguntas.
   Cada item: { t: título, i: [perguntas], k: símbolo opcional (sem numeração) } */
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
{t:"Amor ao próximo e deveres de vida",k:"✦",i:[
"Deixei de ajudar quem precisava quando estava ao meu alcance?",
"Fui omisso diante de uma injustiça que poderia enfrentar com prudência?",
"Negligenciei meus deveres como cristão, familiar, trabalhador ou membro da comunidade?",
"Recusei pedir perdão ou reparar o mal que causei?",
"Há algum pecado grave que ainda não confessei por vergonha ou ocultação deliberada?"]}
];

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
