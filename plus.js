(()=>{
const en=document.documentElement.lang.startsWith('en'),t=(pt,us)=>en?us:pt,$=id=>document.getElementById(id);
const lang=$('language'),other=lang.getAttribute('href');
lang.onclick=()=>{
 const section=[...document.querySelectorAll('main>section')].filter(el=>el.getBoundingClientRect().top<=140).pop();
 lang.href=other+(section&&section.id!=='inicio'?'#'+section.id:'');
};
const projects=window.portfolioProjects;
const cases=[
 ['celula','m/gemeo.jpg',t('Testar movimentos antes de usar a bancada física.','Test movements before using the physical workbench.'),t('O braço CR10 e a mão COVVI compartilham o estado das articulações com o simulador. Na interface web, a câmera converte os gestos em posições da mão virtual.','The CR10 arm and COVVI hand share joint positions with a simulator. In the web interface the camera maps gestures to the virtual hand.'),t('Compare a demonstração gravada do robô com os movimentos que você cria no modelo 3D.','Compare recorded robot motion with poses you create in the 3D model.'),'robo'],
 ['joelho','m/joelho-foto.jpg',t('Relacionar o ângulo do joelho a um estímulo pneumático em um dispositivo vestível.','Connect knee angle to pneumatic feedback in a wearable device.'),t('A caixa impressa em 3D reúne placa, bomba e bateria. O aplicativo exibe ângulo e pressão durante o ensaio.','A printed enclosure holds the board, pump and battery. The app shows angle and pressure during testing.'),t('A galeria documenta o protótipo, a telemetria e o ensaio de controle de pressão com bomba e válvula.','The gallery documents the prototype, telemetry and pressure control test with pump and valve.'),'hardware'],
 ['iara','m/iara.png',t('Registrar despesas e compromissos sem alternar entre várias ferramentas.','Capture spending and appointments without switching between tools.'),t('A Iara recebe mensagens e fotos de cupons. O sistema interpreta os dados e organiza os lançamentos em um painel com cartões e agenda.','Iara accepts messages and receipt photos. The app interprets the data and organizes entries in a dashboard with cards and calendar events.'),t('Dois vídeos demonstram os fluxos de finanças e agenda no aplicativo.','Two videos demonstrate finance and calendar workflows in the app.'),'iara'],
 ['cardapios','m/cardapio-completo.jpg',t('Facilitar o pedido pelo celular para clientes de pequenas lojas.','Simplify mobile ordering for small shops.'),t('Em parceria com Renato, criamos dois modelos com fotos, prazo para pedidos e contato por WhatsApp.','Renato and I built two versions with product photos, order deadlines and WhatsApp contact.'),t('O visitante escolhe o modelo completo ou o simplificado e pode abrir os dois sites.','Visitors can open either the full or the compact menu.'),'apps']
];
const story=$('stories');
story.innerHTML='<div class="choices"></div><article class="story"></article>';
const tabs=story.firstElementChild,article=story.lastElementChild;
function select(i){
 const [id,img,challenge,decision,result,link]=cases[i],project=projects.find(p=>p.id===id);
 Array.from(tabs.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 article.innerHTML=`<button class="caseCover" data-id="${id}" aria-label="${t('Abrir galeria','Open gallery')}"><img loading="lazy" src="${img}" alt="${project.t}"></button><div><h3>${project.t}</h3>`+
 [challenge,decision,result].map((s,k)=>`<h4>${t(['Desafio','Solução','Demonstração'],['Challenge','Solution','Demonstration'])[k]}</h4><p>${s}</p>`).join('')+
 `<div class="choices"><button data-id="${id}">${t('Ver galeria','View gallery')}</button><a href="#${link}">${t('Explorar projeto','Explore project')} ↗</a>${id==='cardapios'?'<a href="https://github.com/renagod" target="_blank" rel="noopener">Renato ↗</a>':''}</div></div>`;
}
t(['Robótica','Vestível','Iara','Cardápios'],['Robotics','Wearable','Iara','Menus']).forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>select(i);tabs.append(b);
 const card=document.querySelector('[data-project="'+cases[i][0]+'"] .body');
 const a=document.createElement('a');a.textContent=t('Estudo de caso','Case study')+' ↗';a.className='readCase';a.href='#casos';a.onclick=()=>select(i);card.append(a)
});
select(0);
const cv=t([
 ['Formação acadêmica','Sou engenheiro biomédico pela UFU (2021–2026) e, desde agosto de 2026, mestrando em Engenharia Biomédica no PPGEB/UFU, na linha de Engenharia de Reabilitação e Biomecânica. Também sou técnico em Informática pelo IFTM (2017–2019).'],
 ['Pesquisa na Itália · nov. 2025 – abr. 2026','Como pesquisador visitante no Instituto de Biorrobótica da Scuola Superiore Sant’Anna, trabalhei no projeto NEUROBRIDGE. Desenvolvi e testei sistemas de feedback por pressão e vibração para próteses motorizadas de membros inferiores.'],
 ['Consultoria e indústria','Desde 2021, presto consultoria em projetos elétricos, placas de circuito, automação e IoT. De março a agosto de 2025, estagiei em Robótica e Engenharia de IA na Aimirim, com simulações de processos industriais e sistemas embarcados de monitoramento.'],
 ['Pesquisa e ensino na UFU','Desde 2023, desenvolvo protótipos de instrumentação biomédica e sistemas robóticos no Laboratório de Engenharia Biomédica e Automação. De 2022 a 2024, fui monitor de Programação Procedimental e Instrumentação Biomédica.'],
 ['Liderança e prêmios · EDROM','Entre 2022 e 2025, fui presidente da EDROM e capitão da equipe de humanoides, com liderança técnica de mais de 30 integrantes. Em 2022, a equipe conquistou o primeiro lugar na LARC/CBR nas categorias RoboCup Soccer Humanoid League e Standard Platform League.'],
 ['Publicações e ferramentas','Oito trabalhos completos nos anais do XVI Simpósio de Engenharia Biomédica (2025). Entre as tecnologias que utilizo estão C/C++, Python, ESP32, STM32, FreeRTOS, Altium Designer, KiCad, ROS 2, Gazebo, Flutter e Next.js.'],
 ['Idiomas','Português nativo, inglês fluente, espanhol intermediário e italiano básico.']
],[
 ['Education','I hold a Biomedical Engineering degree from UFU (2021–2026). In August 2026 I started a master’s degree in Biomedical Engineering at PPGEB/UFU, focusing on Rehabilitation Engineering and Biomechanics. I also completed a technical program in Computer Science at IFTM (2017–2019).'],
 ['Research in Italy · Nov 2025 – Apr 2026','As a visiting researcher at the BioRobotics Institute of Scuola Superiore Sant’Anna, I worked on NEUROBRIDGE. I developed and tested pressure and vibration feedback systems for powered lower-limb prostheses.'],
 ['Consulting and industry','I have provided engineering consulting for electrical installations, circuit boards, automation and IoT since 2021. From March to August 2025 I worked as a Robotics and AI Engineering intern at Aimirim, developing industrial simulations and embedded monitoring systems.'],
 ['Research and teaching at UFU','Since 2023 I have developed biomedical instruments and robotic systems at the Biomedical Engineering and Automation Laboratory. From 2022 to 2024 I was a teaching assistant for Procedural Programming and Biomedical Instrumentation.'],
 ['Leadership and awards · EDROM','From 2022 to 2025 I served as EDROM president and humanoid team captain, providing technical leadership for over 30 members. In 2022 the team took first place at LARC/CBR in the RoboCup Soccer Humanoid League and Standard Platform League categories.'],
 ['Publications and tools','Eight full papers in the proceedings of the 16th Biomedical Engineering Symposium (2025). I work with C/C++, Python, ESP32, STM32, FreeRTOS, Altium Designer, KiCad, ROS 2, Gazebo, Flutter and Next.js.'],
 ['Languages','Native Portuguese, fluent English, intermediate Spanish and basic Italian.']
]);
$('resume').innerHTML=`<div>${cv.map(([n,d],i)=>`<details ${i?'':'open'}><summary>${n}</summary><p>${d}</p></details>`).join('')}</div><aside><a class="btn solid" href="Lucas-Martins-${en?'EN':'PT'}.pdf" download>${t('Currículo em português','Résumé in English')} · PDF ↓</a><a href="Lucas-Martins-${en?'PT':'EN'}.pdf" download>${t('Currículo em inglês','Résumé in Portuguese')} · PDF ↓</a><a href="https://lattes.cnpq.br/1801498285254054" target="_blank" rel="noopener">Lattes ↗</a><a href="https://www.linkedin.com/in/martinsengbio/">LinkedIn ↗</a><a href="https://github.com/Martins-Lucaas">GitHub ↗</a></aside>`;
const services=t(['Placa e firmware','Automação e IoT','Robótica','Site ou aplicativo','Integração com IA','Modelagem 3D'],['PCB and firmware','Automation and IoT','Robotics','Website or app','AI integration','3D modeling']);
const questions=t(['Quais sensores, conectores e dimensões?','O que medir ou controlar?','Qual movimento ou tarefa?','Quem vai usar e o que precisa fazer?','Quais dados entram e qual resposta espera?','Qual peça e formato de entrega?'],['Which sensors, connectors and dimensions?','What needs measuring or control?','What motion or task?','Who will use it and for what?','What are the inputs and expected outputs?','What part and file format?']);
const brief=$('brief');
brief.innerHTML=`<form id="proposal"><fieldset><legend>${t('O que você precisa?','What do you need?')}</legend><div class="checks">${services.map((s,i)=>`<label><input type="checkbox" name="topic" value="${i}">${s}</label>`).join('')}</div></fieldset>
 <div id="followups">${questions.map((q,i)=>`<label hidden>${q}<input id="detail${i}" maxlength="110"></label>`).join('')}</div>
 <label>${t('Objetivo do projeto','Project goal')}<textarea name="goal" required maxlength="600" rows="3" placeholder="${t('Descreva o que gostaria de construir.','Describe what you would like to build.')}"></textarea></label>
 <div class="formrow"><label>${t('Nome','Name')}<input name="person" required maxlength="70" autocomplete="name"></label><label>E-mail (${t("opcional","optional")})<input name="email" maxlength="100" type="email" autocomplete="email"></label></div>
 <label>${t('Prazo desejado','Preferred timeline')}<select name="time">${t(['A combinar','Até 1 mês','1 a 3 meses','Mais de 3 meses'],['Flexible','Within a month','1–3 months','Over 3 months']).map(a=>'<option>'+a+'</option>').join('')}</select></label>
 <button class="solid">${t('Revisar pedido','Review request')}</button></form>
 <aside id="draft" aria-live="polite"><h3>${t('Resumo do pedido','Request summary')}</h3><p></p><div hidden><a class="btn solid" id="sendWhats" target="_blank" rel="noopener noreferrer">${t("Abrir WhatsApp","Open WhatsApp")} ↗</a><small>${t("Confira a mensagem e toque em Enviar no WhatsApp.","Review the message and press Send in WhatsApp.")}</small><a class="btn" id="compose">${t('Abrir e-mail','Open email app')} ↗</a><button id="copyBrief">${t('Copiar texto','Copy text')}</button><small>lucaspmartins14@gmail.com</small></div></aside>`;
const form=$('proposal'),draft=$('draft'),fields=form.elements;
function summary(ready=false){
 const picked=[...fields.topic].filter(c=>c.checked).map(c=>+c.value);
 questions.forEach((q,i)=>$('detail'+i).parentElement.hidden=!picked.includes(i));
 fields.topic[0].setCustomValidity(picked.length?'':t('Escolha um serviço.','Choose a service.'));
 for(const n of ['person','goal'])fields[n].setCustomValidity(fields[n].value.trim()?'':t('Preencha este campo.','Complete this field.'));
 const text=[picked.map(i=>services[i]).join(', ')||t('Selecione pelo menos um serviço.','Select at least one service.'),fields.goal.value,...picked.map(i=>$('detail'+i).value?questions[i]+' '+$('detail'+i).value:''),t('Prazo','Timeline')+' — '+fields.time.value,fields.person.value,fields.email.value].filter(Boolean).join('\n\n');
 draft.querySelector('p').textContent=text;
 draft.lastElementChild.hidden=!ready;
 $('sendWhats').href=ready?'https://wa.me/5534998117344?text='+encodeURIComponent(t('Olá, Lucas! Gostaria de solicitar um orçamento.','Hi Lucas! I would like to request a quote.')+'\n\n'+text):'';
 $('compose').href=ready?'mailto:lucaspmartins14@gmail.com?subject='+encodeURIComponent(t('Orçamento','Quote')+' — '+services[picked[0]])+'&body='+encodeURIComponent(text):'';
 $('copyBrief').textContent=t('Copiar texto','Copy text');
}
form.oninput=()=>summary();summary();
form.onsubmit=e=>{e.preventDefault();summary(true);$('sendWhats').focus()};
$('copyBrief').onclick=async()=>{
 try{await navigator.clipboard.writeText(draft.querySelector('p').innerText);$('copyBrief').textContent=t('Copiado','Copied')}
 catch{getSelection().selectAllChildren(draft.querySelector('p'));$('copyBrief').textContent=t('Texto selecionado','Text selected')}
};
// The guide searches only the public portfolio.
document.querySelectorAll('[data-project]').forEach(el=>el.id=el.dataset.project);
const guide=document.createElement('details');guide.id='assistant';
guide.innerHTML=`<summary aria-label="${t('Assistente do portfólio','Portfolio assistant')}"><svg width="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 5q0-2 2-2h14q2 0 2 2v11q0 2-2 2H9l-6 4z"/><path d="M7 9h10M7 13h6"/></svg></summary><div><h3>${t('Guia do portfólio','Portfolio guide')}</h3><p>${t('Respostas locais com base nestes projetos.','Local answers drawn from this portfolio.')}</p><div id="answer" aria-live="polite"></div><div class="choices"></div><form><input maxlength="160" required aria-label="${t('Pergunta','Question')}" placeholder="${t('Pergunte sobre um projeto','Ask about a project')}"><button aria-label="${t('Perguntar','Ask')}">↑</button></form></div>`;
document.body.append(guide);
const clean=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const knowledge=[
 ['inicio','cerebro cortex atlas hemisferio brain cortical speech anatomy anatomy neuroanatomia',t('Arraste para girar o cérebro e selecione uma região para ouvir sua função. O controle de voz permite silenciar a narração.','Rotate the brain and select a region to hear its role. Use the voice switch to mute narration.')],
 ['apps','apps aplicativos sites desenvolvimento web applications websites software',document.querySelector('#apps .head p').textContent],
 ['hardware','hardware prototipos eletrônica hardware prototypes',document.querySelector('#hardware .head p').textContent],
 ['cardapios','renato parceiro cardapios menu menus parceria renagod',t('Os dois cardápios digitais foram desenvolvidos com Renato. Acesse os modelos e o perfil dele no projeto.','Both digital menus were built with Renato. Open the project for both demos and his profile.')],
 ['orcamento','whatsapp wpp preco custo prazo valores valor quanto custa contratar orcamento contato quote contact cost price pricing budget email',t('Para receber uma proposta, escolha os serviços e descreva seu objetivo. O formulário prepara a mensagem para WhatsApp ou e-mail.','For a proposal, select services and describe your goal. The form drafts a WhatsApp message or email.')],
 ['curriculo','aimirim estagio consultoria consulting internship industria',cv[2][1]],
 ['curriculo','edrom premio premios lideranca leadership awards competicoes',cv[4][1]],
 ['curriculo','idioma idiomas languages italiano ingles espanhol english spanish italian',cv[6][1]],
 ['curriculo','publicacoes artigos ferramentas tools papers publications tecnologias',cv[5][1]],
 ['curriculo','formacao curriculo estudar pesquisa estudos educacao resume experience education ufU research lucas',cv[0][1]+' '+cv[1][1]],
 ['robo','robo robot covvi cr10 robotica robotic robotics dedos fingers camera hand',t('No simulador CR10, ajuste os seis eixos, abra e feche os dedos ou ative a câmera para espelhar a mão.','Move all six axes, control the fingers or turn on the camera to mirror your hand.')],
 ['jogo','blocos jogo jogar game play gesture',document.querySelector('#jogo .head p').textContent],
 ['automacao','pid tanque reservatorio industrial motor controle tank control cooling',document.querySelector('#automacao .head p').textContent],
 ['eletronica','rc eletronica osciloscopio filtro electronics oscilloscope filter',document.querySelector('#eletronica .head p').textContent],
 ['conexoes','iot automacao automation sensores sensors temperatura velocidade',document.querySelector('#conexoes .head p').textContent],
 ['placas','placas placa pcb boards board ecg amplificador amplifier circuitos circuit',Array.from($('boards').children,b=>b.textContent).join(' · ')],
 ['casos','projetos portfolio projects trabalhos casos cases',t('Explore os estudos de caso de robótica, vestíveis, Iara e cardápios digitais.','Explore case studies on robotics, wearables, Iara and digital menus.')],
 ...projects.filter(p=>p.s!=='pcb').map(p=>[p.id==='iara'?'iara':p.id,p.t+' '+p.id+(p.id==='cardapios'?' renato parceiro menu cardapio':''),p.d+(p.id==='cardapios'?t(' Parceria com Renato.',' In partnership with Renato.'):'')])
];
function ask(q){
 const terms=clean(q).split(' ').filter(v=>(v.length>2||['rc','qr','3d','ia','ai'].includes(v))&&!['the','and','what','como','para','que','dos','uma','sobre','quais','com','tem','how','can','are','your'].includes(v));
 const hits=knowledge.map(([id,k,a])=>({id,a,n:terms.reduce((n,w)=>n+(clean(k).split(' ').includes(w)?w.length:0),0)})).sort((a,b)=>b.n-a.n);
 const best=hits[0],dest=best.n?best.id:'casos';
 const ans=$('answer'),link=document.createElement('a');
 ans.textContent=best.n?best.a:t('Não encontrei esse assunto. Experimente “Iara”, “placas” ou “robô”.','No matching topic. Try “Iara”, “boards” or “robot”.');
 link.href='#'+dest;link.textContent=t('Ver no portfólio','View in portfolio')+' ↗';link.onclick=()=>guide.open=false;ans.append(link)
}
for(const q of t(['Robô','Iara','Placas','Orçamento'],['Robot','Iara','Boards','Quote'])){
 const b=document.createElement('button');b.textContent=q;b.onclick=()=>ask(q);guide.querySelector('.choices').append(b)
}
guide.querySelector('form').onsubmit=e=>{e.preventDefault();ask(guide.querySelector('input').value)};
document.addEventListener('keydown',e=>{if(e.key==='Escape')guide.open=false});
document.addEventListener('click',e=>{if(!guide.contains(e.target))guide.open=false});
})();
(()=>{
const english=document.documentElement.lang.startsWith('en');
const title=english?'Full screen':'Tela cheia',leave=english?'Exit full screen':'Sair da tela cheia';
let current;
function setView(el){
 if(current){current.classList.remove('expanded');current.querySelector('.expand').textContent='⛶ '+title}
 current=el;
 document.body.classList.toggle('inTheater',!!el);
 if(el){el.classList.add('expanded');el.querySelector('.expand').textContent='× '+leave;el.scrollTop=0}
 window.dispatchEvent(new Event('resize'));
}
for(const sel of ['.visual','.lab','.arcade','.pcb','#scopeBench','.maq','#industrial']){
 const view=document.querySelector(sel),b=document.createElement('button');
 const wrap=sel==='.visual'?view:document.createElement('div');
 if(wrap!==view){view.before(wrap);wrap.append(view)}
 wrap.classList.add('theater');b.className='expand';b.textContent='⛶ '+title;
 wrap.prepend(b);
 b.onclick=async()=>{
  if(current){
   if(document.fullscreenElement)await document.exitFullscreen();
   setView(null);return
  }
  setView(wrap);
  try{await wrap.requestFullscreen?.()}catch{/* The fixed viewport works on mobile browsers without fullscreen support. */}
 };
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)setView(null)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current&&!document.fullscreenElement)setView(null)});
})();
