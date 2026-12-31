'use strict';
// Todo ocurre en el móvil de quien firma: esta página no envía ni guarda nada.
{const $=s=>document.querySelector(s),m=$('#m'),h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let A={nombre:'Idoia Chair PNI',titular:'Idoia Chair',correo:'idoiachairpni@gmail.com',tel:'604 811 712'},cod='',ks=Object.keys(DOCS);
window.aj=()=>A;
const [c,l,x]=location.hash.slice(1).split('.');if(/^[a-z0-9]{4,12}$/.test(c||''))cod=c;if(l){const q=ks.filter(k=>l.includes(k[0]));if(q.length)ks=q}
if(x)try{const[n,d]=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),q=>q.charCodeAt(0))));A={...A,nif:String(n).slice(0,12),direccion:String(d).slice(0,120)}}catch{}
const edad=n=>{const[a,b,d]=n.split('-').map(Number),t=new Date;return t.getFullYear()-a-(t.getMonth()+1<b||(t.getMonth()+1===b&&t.getDate()<d)?1:0)};
const I=(i,t,o='')=>`<label>${t}<input id="${i}" ${o}></label>`;
m.innerHTML=`<p>Rellena tus datos, lee ${ks.length>1?'los dos textos':'el texto'} y firma con el dedo. Al final se crea un PDF que me envías por WhatsApp. Lo que escribes no sale de tu móvil hasta que tú lo mandas.</p>
<form id="f" novalidate><section><h2>Tus datos</h2><p class="s">Si es para un menor, pon aquí los datos del menor.</p><div class="rej">${I('nombre','Nombre','required autocomplete="given-name"')}${I('apellidos','Apellidos','required autocomplete="family-name"')}${I('dni','DNI, NIE o pasaporte','required autocomplete="off" autocapitalize="characters"')}${I('nac','Fecha de nacimiento','type="date" required')}${I('tel','Teléfono','type="tel" autocomplete="tel"')}${I('email','Correo','type="email" autocomplete="email"')}</div>${I('dir','Dirección (opcional)','autocomplete="street-address"')}
<label class="check"><input type="checkbox" id="rep">Firmo en nombre de otra persona, como madre, padre o tutor legal</label><div class="rej" id="rd" hidden>${I('rn','Tu nombre y apellidos')}${I('ri','Tu DNI, NIE o pasaporte')}</div></section>
${ks.map(k=>`<section><h2>${DOCS[k].t}</h2><div class="x" tabindex="0">${textoHTML(textoDoc(k,A),h)}</div>${casillas(k,h)}</section>`).join('')}
<section><h2>Tu firma</h2><p class="s">Firma dentro del recuadro.</p><canvas id="fi" aria-label="Espacio para firmar"></canvas><button type="button" id="lim">Borrar y repetir</button><p class="er" id="er" role="alert"></p><button class="pri" id="ok">Crear el PDF firmado</button></section></form><section id="fin" hidden tabindex="-1"></section>`;
$('#f').style.cssText='display:grid;gap:16px';
const cv=$('#fi'),g=cv.getContext('2d');let tr=0,u=null;
const limpia=()=>{const e=devicePixelRatio||1;cv.width=cv.clientWidth*e;cv.height=cv.clientHeight*e;g.scale(e,e);g.lineWidth=2.6;g.lineCap=g.lineJoin='round';g.strokeStyle='#1c2340';tr=0;u=null};limpia();
const q=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);u=q(e)};cv.onpointermove=e=>{if(!u)return;const n=q(e);g.beginPath();g.moveTo(...u);g.lineTo(...n);g.stroke();tr+=Math.hypot(n[0]-u[0],n[1]-u[1]);u=n};cv.onpointerup=cv.onpointercancel=()=>u=null;$('#lim').onclick=limpia;
let an=innerWidth;addEventListener('resize',()=>{if(innerWidth!==an){an=innerWidth;limpia()}});
$('#rep').onchange=e=>$('#rd').hidden=!e.target.checked;
const v=i=>$('#'+i).value.trim(),falla=(t,i)=>{$('#er').textContent=t;if(i)$('#'+i).focus()};
$('#f').onsubmit=async e=>{e.preventDefault();$('#er').textContent='';
 for(const[i,t]of[['nombre','tu nombre'],['apellidos','tus apellidos'],['dni','el DNI'],['nac','la fecha de nacimiento']])if(!v(i))return falla('Falta '+t+'.',i);
 const ed=edad(v('nac'));if(!(ed>=0&&ed<120))return falla('Revisa la fecha de nacimiento.','nac');
 const rep=$('#rep').checked;if(ed<16&&!rep)return falla('Con menos de 16 años firma su madre, padre o tutor legal. Marca la casilla «Firmo en nombre de otra persona».','rep');
 if(rep&&!v('rn'))return falla('Falta tu nombre como representante.','rn');if(rep&&!v('ri'))return falla('Falta tu DNI como representante.','ri');
 let marcas;try{marcas=leeCasillas(ks)}catch(x){return falla(x.message)}if(tr<40)return falla('Falta la firma.');
 const b=$('#ok');b.disabled=true;b.textContent='Creando…';
 try{const d={};for(const i of['nombre','apellidos','dni','nac','tel','email','dir'])d[i]=v(i);d.dni=d.dni.toUpperCase();
  const B=await pdfFirmas({ks,marcas,d,rep:rep?{nombre:v('rn'),dni:v('ri').toUpperCase()}:null,img:cv.toDataURL('image/png'),al:60*cv.height/cv.width,c:cod,a:A});
  const F=new File([B],`Documentos firmados ${d.nombre} ${d.apellidos}.pdf`.replace(/[\\/:*?"<>|]/g,' '),{type:'application/pdf'}),U=URL.createObjectURL(F),comp=!!navigator.canShare?.({files:[F]}),z=$('#fin');
  z.innerHTML=`<h2>Ya está firmado</h2>${comp?'<p>Pulsa el botón, elige WhatsApp y después el chat de Idoia.</p><button class="pri" id="env">Enviar por WhatsApp</button><a class="b" id="baj">Guardar una copia</a>':`<p>Primero descarga el PDF. Después abre el chat y adjúntalo.</p><a class="b pri" id="baj">Descargar el PDF</a><a class="b" href="https://wa.me/${WA_CONSULTA}?text=${encodeURIComponent('Hola Idoia, te mando los documentos firmados.')}">Abrir el chat de Idoia</a>`}<button id="vol">Corregir algo</button><p class="er" id="e2" role="alert"></p>`;
  const a=$('#baj');a.href=U;a.download=F.name;if(comp)$('#env').onclick=()=>navigator.share({files:[F]}).catch(x=>{if(x.name!=='AbortError')$('#e2').textContent='No se ha podido abrir WhatsApp. Guarda una copia y adjúntala en el chat.'});
  $('#vol').onclick=()=>{z.hidden=true;$('#f').hidden=false;$('#f').style.display='grid';URL.revokeObjectURL(U)};$('#f').style.display='none';z.hidden=false;scrollTo(0,0);z.focus()}
 catch{falla('No se ha podido crear el PDF. Prueba otra vez.')}finally{b.disabled=false;b.textContent='Crear el PDF firmado'}}}
