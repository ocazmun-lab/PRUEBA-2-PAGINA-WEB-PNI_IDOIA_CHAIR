// Textos legales. Los usan la aplicación y la página de firma de la web: si cambian aquí, hay que cambiarlos en los dos sitios.
const VERSION_TEXTOS='31/12/2026',WA_CONSULTA='34604811712',WEB_FIRMA='https://idoiachairpni.es/firmar/';
const DOCS={
rgpd:{t:'Protección de datos',x:`# Quién trata tus datos
{responsable}

# Qué datos y para qué
Tus datos de identificación y contacto, y datos de salud: síntomas, hábitos, antecedentes, medicación, pruebas que aportes y notas de las consultas. Se usan para atenderte en la consulta de psiconeuroinmunología (PNI), hacer tu seguimiento y gestionar tus citas y pagos. No se usan para tomar decisiones automatizadas.

# Por qué se pueden tratar
Porque son necesarios para el servicio que pides (artículo 6.1.b del Reglamento General de Protección de Datos, RGPD), porque das tu consentimiento explícito para los datos de salud (artículo 9.2.a) y porque hay obligaciones legales, como las fiscales (artículo 6.1.c). Sin los datos necesarios no es posible atenderte.

# Cuánto tiempo se guardan
La historia clínica, al menos cinco años desde que termina cada proceso de atención (artículo 17 de la Ley 41/2002). Los datos de pagos y facturas, el tiempo que exige la normativa fiscal. Después se bloquean y se borran.

# Quién puede verlos
La consulta. No se venden ni se ceden a nadie, salvo obligación legal. La asesoría fiscal, si la hay, recibe solo los datos de facturación.
Las fichas se guardan cifradas y la contraseña la tiene solo la consulta. Para alojarlas, y para el correo y la mensajería, se usan proveedores que pueden guardar datos fuera del Espacio Económico Europeo. Esas transferencias se rigen por las garantías que exige el RGPD, como las decisiones de adecuación o las cláusulas contractuales tipo de la Comisión Europea. Puedes pedir información sobre los proveedores y sus garantías escribiendo a {correo}.
Si envías documentos por WhatsApp, pasan por ese servicio. Puedes pedir firmar en persona o enviarlos por correo.

# Tus derechos
Puedes pedir el acceso a tus datos, su rectificación, supresión, limitación o portabilidad, oponerte a su uso y retirar tu consentimiento cuando quieras, escribiendo a {correo}. Retirarlo no afecta a lo hecho antes. Si crees que no se han respetado tus derechos, puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es; calle Jorge Juan 6, 28001 Madrid).

Normas: Reglamento (UE) 2016/679, Ley Orgánica 3/2018 y Ley 41/2002.`,
c:[['salud','Doy mi consentimiento explícito para que se traten mis datos de salud con los fines que se explican aquí.',1],['wa','Acepto que la consulta me escriba por WhatsApp sobre mis citas y mi seguimiento. (Opcional)'],['info','Quiero recibir información sobre talleres, artículos y novedades de la consulta. (Opcional)']]},
consent:{t:'Consentimiento informado de PNI',x:`# Quién te atiende
Idoia Chair, fisioterapeuta colegiada en Aragón, en su consulta de psiconeuroinmunología (PNI). La PNI no está regulada en España como profesión sanitaria independiente.

# En qué consiste
En la consulta se repasan tus síntomas, tu historia y tus hábitos, y se proponen cambios de alimentación, descanso, movimiento, gestión del estrés y, si procede, suplementos. Se hace por videollamada, por teléfono o a domicilio, con visitas de seguimiento.

# Qué no es
No es una consulta médica ni un servicio de urgencias. No sustituye el diagnóstico ni el tratamiento de tu equipo médico. No dejes ni cambies ninguna medicación sin hablar con quien te la recetó. Ante un síntoma grave o repentino, llama al 112.

# Riesgos y límites
Los cambios de alimentación y los suplementos pueden dar molestias digestivas, cansancio, dolor de cabeza o reacciones alérgicas, y algunos suplementos interfieren con medicamentos o no convienen en el embarazo, la lactancia o ciertas enfermedades. No se puede garantizar un resultado.

# Otras opciones
Puedes no hacer esta consulta, pedir otra opinión o acudir a tu médico o a un dietista-nutricionista.

# Lo que te toca a ti
Contar las enfermedades, alergias, medicación, suplementos y, en su caso, embarazo o lactancia, y avisar si algo cambia o si algo te sienta mal.

# Tu decisión es libre
Puedes preguntar lo que quieras antes de firmar y retirar este consentimiento en cualquier momento, sin dar explicaciones.

Norma: Ley 41/2002, de autonomía del paciente (artículos 4, 8, 9 y 10).`,
c:[['acepto','He leído y entendido esta información, he podido preguntar mis dudas y acepto la atención de forma libre.',1]]}};
const TX_REP='Declaro que soy su madre, padre o tutor legal y que puedo firmar en su nombre.';
const responsable=a=>`${a.titular||'Idoia Chair'}${a.nif?', NIF '+a.nif:''}. ${a.direccion||'Zaragoza'}. Correo: ${a.correo||'idoiachairpni@gmail.com'}. Teléfono: ${a.tel||'604 811 712'}.`;
const textoDoc=(k,a)=>(a.docs?.[k]??DOCS[k].x).replace(/\{(\w+)\}/g,(m,x)=>x==='responsable'?responsable(a):x==='correo'?a.correo||'idoiachairpni@gmail.com':m);
const textoHTML=(t,h)=>t.split('\n').filter(l=>l.trim()).map(l=>l.startsWith('# ')?`<h3>${h(l.slice(2))}</h3>`:`<p>${h(l)}</p>`).join('');
const casillas=(k,h)=>DOCS[k].c.map(([i,t])=>`<label class="check"><input type="checkbox" id="ck-${k}-${i}">${h(t)}</label>`).join('');
const leeCasillas=ks=>{const m={};for(const k of ks){m[k]={};for(const[i,t,req]of DOCS[k].c){const v=document.getElementById(`ck-${k}-${i}`).checked;if(req&&!v)throw Error(`Falta marcar: «${t}»`);m[k][i]=v}}return m};
// d: datos de la persona; rep: {nombre,dni} si firma otra; img/al: firma y alto en mm; c: código del envío
async function pdfFirmas({ks,marcas,d,rep,img,al,c,a}){const bl=[],f=new Date,quien=[d.nombre,d.apellidos].filter(Boolean).join(' ');
 for(const[n,k]of ks.entries()){const t=textoDoc(k,a);if(n)bl.push(['salto']);bl.push(['t',DOCS[k].t],['l','Paciente',[quien,d.dni&&'DNI o NIE '+d.dni,d.nac&&'nacimiento '+d.nac.split('-').reverse().join('/')].filter(Boolean).join(', ')]);if(rep)bl.push(['l','Representante',[rep.nombre,rep.dni&&'DNI o NIE '+rep.dni].filter(Boolean).join(', ')]);
  for(const l of t.split('\n'))if(l.trim())bl.push(l.startsWith('# ')?['h',l.slice(2)]:['p',l]);
  bl.push(['h','Lo que acepto']);for(const[i,x]of DOCS[k].c)bl.push(['p',(img?(marcas[k][i]?'[X] ':'[   ] '):'[   ] ')+x]);if(rep||!img&&!quien)bl.push(['p',(img?'[X] ':'[   ] Solo si firma un representante. ')+TX_REP]);
  if(img)bl.push(['p',`Firmado el ${f.toLocaleString('es-ES',{dateStyle:'long',timeStyle:'short'})} por ${rep?rep.nombre+', en nombre de ':''}${quien}.`],['img',img,60,al]);else bl.push(['l','Nombre y DNI','______________________________________________'],['l','Fecha y firma','\n\n\n______________________________________________']);
  const u=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));bl.push(['s',`Texto de ${VERSION_TEXTOS}. Huella ${[...u.slice(0,8)].map(x=>x.toString(16).padStart(2,'0')).join('')}.${c?' Envío '+c+'.':''}`])}
 let kw='';if(img){const j=JSON.stringify({v:1,c:c||'',f:f.toISOString(),m:marcas,d,rep:rep||null});kw='PNI1.'+btoa(String.fromCharCode(...new TextEncoder().encode(j))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')+'.'}
 return hazPDF(null,null,bl,kw)}
