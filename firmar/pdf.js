// Documentos PDF, hechos en el propio dispositivo
let _js;const cargaPDF=()=>_js||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='jspdf.js';s.onload=()=>ok(self.jspdf.jsPDF);s.onerror=()=>{_js=null;no(Error('No se ha podido preparar el PDF.'))};document.head.append(s)});
let _logo;const logo=()=>_logo||=new Promise(ok=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=300;c.getContext('2d').drawImage(i,0,0,300,300);try{ok(c.toDataURL('image/png'))}catch{ok(null)}};i.onerror=()=>ok(null);i.src='logo.png'});
const win=s=>String(s??'').replace(/µ|μ/g,'\u00b5').replace(/→/g,'>').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/[^\x0a\x20-\xff€–—‘’“”•…]/g,'');
// bloques: ['h',texto] ['p',texto] ['l',etiqueta,texto] ['img',dataURL,ancho,alto]
async function hazPDF(titulo,sub,bloques,claves){const J=await cargaPDF(),L=await logo(),d=new J({unit:'mm',format:'a4',compress:true}),M=20,W=170;let y=20;if(claves)d.setProperties({title:'Documentos firmados',keywords:claves});
 const sitio=n=>{if(y+n>278){d.addPage();y=22}};
 const par=(t,sz,est,col,sep)=>{d.setFont('helvetica',est);d.setFontSize(sz);d.setTextColor(...col);const lh=sz*.48;for(const l of d.splitTextToSize(win(t),W)){sitio(lh);d.text(l,M,y);y+=lh}y+=sep};
 if(L)d.addImage(L,'PNG',168,10,24,24,'logo','FAST');
 const c=aj();par(c.nombre||'Idoia Chair PNI',10,'bold',[181,85,42],2);if(titulo)par(titulo,20,'bold',[66,60,24],1);if(sub)par(sub,11,'normal',[107,100,64],5);if(titulo)y=Math.max(y,40);
 for(const b of bloques){if(b[0]==='salto'){d.addPage();y=22}else if(b[0]==='t')par(b[1],19,'bold',[66,60,24],4);else if(b[0]==='s')par(b[1],8,'normal',[107,100,64],1);else if(b[0]==='h'){sitio(20);y+=4;par(b[1],14,'bold',[181,85,42],1.5)}else if(b[0]==='p')par(b[1],11,'normal',[40,36,15],2);else if(b[0]==='l'){if(b[2]==null||b[2]==='')continue;par(b[1],10,'bold',[107,100,64],0);par(b[2],11,'normal',[40,36,15],2.5)}else if(b[0]==='img'){sitio(b[3]+4);d.addImage(b[1],'PNG',M,y,b[2],b[3],undefined,'FAST');y+=b[3]+4}}
 const n=d.getNumberOfPages(),pie=[c.nombre||'Idoia Chair PNI',c.tel,c.correo].filter(Boolean).join(' · ');for(let i=1;i<=n;i++){d.setPage(i);d.setFont('helvetica','normal');d.setFontSize(9);d.setTextColor(107,100,64);d.text(win(pie),M,289);d.text(`${i} / ${n}`,190,289,{align:'right'})}
 return d.output('blob')}
