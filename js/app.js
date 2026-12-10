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
"Usei a religião para manipular ou prejudicar alguém?"]},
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
"Deixei conflitos familiares se agravarem por orgulho ou falta de diálogo?"]},
{t:"Não matar",i:[
"Agredi alguém com palavras, gestos ou atitudes?",
"Guardei rancor, ódio ou desejo de vingança?",
"Pratiquei bullying, humilhação, discriminação ou ameaças?",
"Coloquei minha vida ou a de outros em risco por imprudência?",
"Fui indiferente a pessoas doentes, frágeis ou em sofrimento?",
"Incentivei violência ou tratei a vida humana como descartável?",
"Deixei de buscar reconciliação quando isso era possível e prudente?"]},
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
"Permiti que a cobiça afetiva prejudicasse minha família ou outra família?"]},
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
const PRAYERS=[
{t:"Ato de contrição",x:"Meu Deus, porque sois infinitamente bom e vos amo de todo o meu coração, pesa-me de vos ter ofendido e, com o auxílio da vossa divina graça, proponho firmemente emendar-me e nunca mais vos tornar a ofender. Peço e espero o perdão das minhas culpas pela vossa infinita misericórdia. Amém."}
];
const KEY="exame-consciencia-v1";
let sel=new Set();
try{sel=new Set(JSON.parse(localStorage.getItem(KEY)||"[]"))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...sel]))}catch(e){}};
const $=s=>document.querySelector(s);
const chev='<svg class="chev" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 8l5 5 5-5"/></svg>';
function esc(s){return s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))}

function build(){
  $("#cmds").innerHTML=CMDS.map((c,ci)=>`<details class="cmd" data-c="${ci}"><summary><span class="num">${c.k||ci+1}</span><span class="ttl">${esc(c.t)}</span><span class="cnt" id="n${ci}"></span>${chev}</summary><div class="items">${c.i.map((q,qi)=>`<label><input type="checkbox" data-id="${ci}-${qi}" ${sel.has(ci+"-"+qi)?"checked":""}><span>${esc(q)}</span></label>`).join("")}</div></details>`).join("");
  $("#prayers").innerHTML=PRAYERS.map(p=>`<div class="pray"><h3>${esc(p.t)}</h3><p>${esc(p.x)}</p></div>`).join("");
}
function counts(){
  CMDS.forEach((c,ci)=>{const n=c.i.filter((_,qi)=>sel.has(ci+"-"+qi)).length;$("#n"+ci).textContent=n||""});
  $("#status").textContent=sel.size?(sel.size===1?"1 item marcado":sel.size+" itens marcados"):"Nada marcado ainda";
}
function list(){
  const out=[];let txt="";
  CMDS.forEach((c,ci)=>{
    const its=c.i.filter((_,qi)=>sel.has(ci+"-"+qi));
    if(!its.length)return;
    out.push(`<div class="group"><h3>${c.k?"":(ci+1)+"º · "}${esc(c.t)}</h3><ul>${its.map(q=>`<li>${esc(q)}</li>`).join("")}</ul></div>`);
    txt+=`${c.k?"":(ci+1)+"º "}${c.t}\n`+its.map(q=>"- "+q).join("\n")+"\n\n";
  });
  $("#list").innerHTML=out.join("")||`<div class="empty">Nada marcado ainda.<br><a href="#exame">Fazer o exame de consciência</a></div>`;
  list.txt=txt.trim();
}
function clearAll(){
  if(!sel.size)return;
  sel.clear();save();
  document.querySelectorAll('input[type=checkbox]').forEach(i=>i.checked=false);
  counts();list();
}
document.addEventListener("change",e=>{
  const id=e.target.dataset&&e.target.dataset.id;if(!id)return;
  e.target.checked?sel.add(id):sel.delete(id);save();counts();list();
});
$("#clear").onclick=clearAll;$("#clear2").onclick=clearAll;
$("#copy").onclick=async()=>{
  const b=$("#copy");
  try{await navigator.clipboard.writeText(list.txt||"");b.textContent="Copiado!"}catch(e){b.textContent="Não foi possível copiar"}
  setTimeout(()=>b.textContent="Copiar lista",1800);
};
function route(){
  let v=(location.hash||"#exame").slice(1);
  if(!["exame","oracoes","meus-pecados"].includes(v))v="exame";
  ["exame","oracoes","meus-pecados"].forEach(k=>$("#v-"+k).hidden=k!==v);
  document.querySelectorAll("nav a").forEach(a=>a.dataset.v===v?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  window.scrollTo(0,0);
}
build();counts();list();
addEventListener("hashchange",route);route();
