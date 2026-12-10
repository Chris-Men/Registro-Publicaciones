
(function(){
var $=function(i){return document.getElementById(i)};
var CARRERAS=['Licenciatura en Idioma Inglés','Licenciatura en Psicología','Licenciatura en Administración de Empresas','Licenciatura en Ciencias de la Computación','Licenciatura en Ciencias Jurídicas','Licenciatura en Teología','Licenciatura en Trabajo Social','Licenciatura en Contaduría Pública','Técnico en Desarrollo de Aplicaciones Informáticas','Técnico en Ingeniería Agroecológica','Ingeniería Agroecológica','Maestría en Gerencia Social'];
var PAL=['#202e7d','#ff9100','#6f8023','#fdc735'];
var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var LOGO=$('lg').src,STRIPE=$('sp').src;
var loading=false,LD=null,nb=0,t0=0,rows=[],coll=null,LS='uls_pubs_v1',TH='uls_theme';

/* ---------- tema ---------- */
function setTheme(t){document.documentElement.setAttribute('data-theme',t);$('th').textContent=t==='dark'?'Modo claro':'Modo oscuro';try{localStorage.setItem(TH,t)}catch(e){}}
var t0='light';try{t0=localStorage.getItem(TH)||'light'}catch(e){}
setTheme(t0==='dark'?'dark':'light');
$('th').onclick=function(){setTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark')};

/* ---------- alertas y diálogos ---------- */
var TI={ok:'✓',err:'!',warn:'!',info:'i',load:''};
var TT={ok:'¡Listo!',err:'Ocurrió un problema',warn:'Revisa esto',info:'Aviso',load:'Un momento…'};
function toast(msg,type,act,title){
  var t=document.createElement('div'),ic=document.createElement('div'),bd=document.createElement('div'),h=document.createElement('b'),p=document.createElement('span'),x=document.createElement('button'),bar=document.createElement('i'),timer;
  ic.className='ti';bd.className='tb';x.className='tx';x.textContent='×';x.setAttribute('aria-label','Cerrar');bar.className='tp';
  bd.appendChild(h);bd.appendChild(p);t.appendChild(ic);t.appendChild(bd);
  if(act){var ab=document.createElement('button');ab.className='ta';ab.textContent=act.t;ab.onclick=function(){rm();act.fn()};t.appendChild(ab)}
  t.appendChild(x);t.appendChild(bar);
  function rm(){clearTimeout(timer);t.classList.add('out');setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t)},260)}
  function set(m,ty,ti){
    ty=ty||'info';t.className='toast '+ty;t.setAttribute('role',ty==='err'?'alert':'status');
    ic.textContent=TI[ty];h.textContent=ti||TT[ty];p.textContent=m||'';
    var d=ty==='err'||ty==='warn'?6.5:act?8:4.5;bar.style.setProperty('--d',d+'s');
    bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';
    clearTimeout(timer);if(ty!=='load')timer=setTimeout(rm,d*1000);
  }
  x.onclick=rm;set(msg,type,title);$('toasts').appendChild(t);
  return{update:set,close:rm};
}
function busy(d){nb+=d;$('sync').classList.toggle('on',nb>0)}
function showLd(){t0=Date.now();$('ldimg').src=LOGO;$('ld').classList.remove('out');$('ld').hidden=false}
function hideLd(){var el=$('ld');if(el.hidden)return;setTimeout(function(){el.classList.add('out');setTimeout(function(){el.hidden=true;el.classList.remove('out')},360)},Math.max(0,1000-(Date.now()-t0)))}
function modal(title,body,btns){
  return new Promise(function(res){
    $('mt').textContent=title;var mb=$('mb');mb.innerHTML='';mb.appendChild(body);
    var mf=$('mf');mf.innerHTML='';
    function close(v){$('ov').hidden=true;document.removeEventListener('keydown',kd);res(v)}
    function kd(e){if(e.key==='Escape')close(null)}
    btns.forEach(function(b){var x=document.createElement('button');x.textContent=b.t;x.className=b.c||'';
      x.onclick=function(){if(b.chk&&b.chk()===false)return;close(b.v)};mf.appendChild(x)});
    $('ov').onclick=function(e){if(e.target===$('ov'))close(null)};
    document.addEventListener('keydown',kd);$('ov').hidden=false;
    var f=mb.querySelector('input,select,textarea')||mf.lastChild;if(f)f.focus();
  });
}
function para(t){var p=document.createElement('p');p.textContent=t;return p}

/* ---------- datos ---------- */
function loadLocal(){try{return JSON.parse(localStorage.getItem(LS)||'[]')}catch(e){return[]}}
function saveLocal(){try{localStorage.setItem(LS,JSON.stringify(rows))}catch(e){}}
function setStatus(t){$('st').textContent=t?'· '+t:''}
function clean(r){return{link:r.link,fecha:r.fecha,area:r.area,desc:r.desc,creado:r.creado||Date.now()}}
var API='https://script.google.com/macros/s/AKfycbx2jnjZ6_grzguUUxYirr5CMzR42Kz4mryAxku0xvwv8RYUIbx7k0_s7yJ0DGfIYXX7/exec',KEY='';
var ONLINE=API.indexOf('https://')===0;
try{localStorage.removeItem('uls_key')}catch(e){}
rows=ONLINE?[]:loadLocal();
setStatus(ONLINE?'conectado a Google Sheets':'modo prueba: guardado en este navegador');
function askKey(){
  var w=document.createElement('div');w.appendChild(para('Escribe la clave de acceso del equipo de Comunicaciones.'));
  var i=document.createElement('input');i.type='password';w.appendChild(i);i.onkeydown=function(e){if(e.key==='Enter'){var b=$('mf').querySelector('.p');if(b)b.click()}};
  return modal('Clave de acceso',w,[{t:'Cancelar',v:false},{t:'Entrar',c:'p',v:true,chk:function(){if(!i.value.trim()){toast('Escribe la clave para continuar.','warn',null,'Falta la clave');return false}}}]).then(function(ok){
    if(!ok)throw new Error('Se requiere la clave de acceso');
    KEY=i.value.trim();
  });
}
function api(method,payload){
  var url=API,opt={method:method};
  if(method==='GET'){url+='?action=list&key='+encodeURIComponent(KEY)}
  else{opt.headers={'Content-Type':'text/plain;charset=utf-8'};opt.body=JSON.stringify(Object.assign({key:KEY},payload))}
  busy(1);var pr=fetch(url,opt).then(function(r){return r.json()}).then(function(d){
    if(d.error==='clave'){if(KEY)toast('Revisa que esté bien escrita e inténtalo de nuevo.','err',null,'Clave incorrecta');KEY='';return askKey().then(function(){return api(method,payload)})}
    if(d.error)throw new Error(d.error);return d;
  });
  pr.then(function(){busy(-1)},function(){busy(-1)});return pr;
}
function refresh(){
  if(!ONLINE)return Promise.resolve();
  if(!rows.length){loading=true;render()}
  return api('GET').then(function(d){rows=d.rows}).catch(function(e){toast((e&&e.message)||'error de conexión','err',null,'No se pudo leer la hoja')}).then(function(){loading=false;render()});
}
function dbSet(id,rec){
  var r=Object.assign({},rec,{id:id}),i=rows.findIndex(function(x){return x.id===id});
  if(i>=0)rows[i]=r;else rows.push(r);render();
  if(!ONLINE){saveLocal();return Promise.resolve()}
  return api('POST',{action:'upsert',record:r}).catch(function(e){refresh();throw e});
}
function dbDel(id){
  rows=rows.filter(function(x){return x.id!==id});render();
  if(!ONLINE){saveLocal();return Promise.resolve()}
  return api('POST',{action:'remove',id:id}).catch(function(e){refresh();throw e});
}

/* ---------- utilidades ---------- */
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function safeUrl(u){return /^https?:\/\//i.test(u)?u:null}
function fmt(d){var p=d.split('-');return p[2]+'/'+p[1]+'/'+p[0]}
function mesLbl(k){return MES[+k.slice(5)-1]+' '+k.slice(0,4)}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function newId(){return'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function extras(){return Array.from(new Set(rows.map(function(r){return r.area}))).filter(function(a){return CARRERAS.indexOf(a)<0}).sort()}
function areaOpts(){
  return'<option value="">Selecciona…</option><optgroup label="Carreras">'+CARRERAS.map(function(a){return'<option>'+esc(a)+'</option>'}).join('')+'</optgroup><optgroup label="Otras áreas">'+extras().map(function(a){return'<option>'+esc(a)+'</option>'}).join('')+'<option value="__otra">Otra área nueva…</option></optgroup>';
}
function validate(link,fecha,area,desc){
  if(!link)return['link','Falta el link de la publicación.'];
  if(!safeUrl(link))return['link','El link debe empezar con http:// o https://'];
  if(!fecha)return['fecha','Falta la fecha.'];
  if(!area)return['area','Selecciona la carrera o área.'];
  if(!desc)return['desc','Falta la descripción.'];
  return null;
}
function filtered(){
  var a=$('d1').value,b=$('d2').value,ar=$('fa').value,q=$('q').value.trim().toLowerCase();
  return rows.filter(function(r){
    if(a&&r.fecha<a)return false;if(b&&r.fecha>b)return false;if(ar&&r.area!==ar)return false;
    if(q&&(r.desc+' '+r.link).toLowerCase().indexOf(q)<0)return false;return true;
  }).sort(function(x,y){return y.fecha<x.fecha?-1:y.fecha>x.fecha?1:0});
}
function count(list,key){var m={};list.forEach(function(r){var k=key(r);m[k]=(m[k]||0)+1});return Object.keys(m).map(function(k){return[k,m[k]]})}
function stats(list){
  var byA=count(list,function(r){return r.area}).sort(function(a,b){return b[1]-a[1]});
  var byM=count(list,function(r){return r.fecha.slice(0,7)}).sort(function(a,b){return a[0]<b[0]?-1:1});
  var topM=byM.slice().sort(function(a,b){return b[1]-a[1]})[0];
  return{byA:byA,byM:byM,topA:byA[0]?byA[0][0]+' ('+byA[0][1]+')':'—',topM:topM?mesLbl(topM[0])+' ('+topM[1]+')':'—'};
}
function filterText(){
  var a=$('d1').value,b=$('d2').value,ar=$('fa').value,q=$('q').value.trim(),t=[];
  t.push(a||b?'Período: '+(a?fmt(a):'inicio')+' al '+(b?fmt(b):'hoy'):'Período: todas las fechas');
  t.push('Carrera o área: '+(ar||'todas'));if(q)t.push('Búsqueda: “'+q+'”');return t.join(' · ');
}
var HOW=['Fecha: día en que se subió la publicación (día/mes/año).','Carrera o área: carrera o área institucional a la que se relaciona la publicación.','Descripción: breve explicación del contenido publicado.','Link: enlace directo a la publicación.','Resumen: el total y las tablas por carrera o área consideran únicamente las publicaciones del período y filtros indicados al inicio del documento.','Carrera o área con más publicaciones: la que concentra mayor cantidad de contenido; una cifra baja en otra carrera indica menos presencia en las publicaciones del período.','Orden: el detalle está ordenado de la publicación más reciente a la más antigua.'];

/* ---------- pantalla ---------- */
function bars(el,data,lbl){
  el.innerHTML='';
  if(!data.length){el.innerHTML='<div class="empty">Sin datos</div>';return}
  var max=Math.max.apply(null,data.map(function(d){return d[1]}));
  data.forEach(function(d,k){
    var r=document.createElement('div');r.className='bar';
    var l=document.createElement('span');l.className='l';l.textContent=lbl?lbl(d[0]):d[0];l.title=l.textContent;
    var w=document.createElement('div'),i=document.createElement('i');i.style.width=Math.max(3,d[1]/max*100)+'%';i.style.background=PAL[k%4];w.appendChild(i);
    var n=document.createElement('span');n.className='n';n.textContent=d[1];
    r.appendChild(l);r.appendChild(w);r.appendChild(n);el.appendChild(r);
  });
}
function render(){
  var fv=$('fa').value,av=$('f-area').value,all=CARRERAS.concat(extras());
  $('fa').innerHTML='<option value="">Todas</option>'+all.map(function(a){return'<option>'+esc(a)+'</option>'}).join('');
  $('fa').value=all.indexOf(fv)>=0?fv:'';
  $('f-area').innerHTML=areaOpts();$('f-area').value=av;
  var list=filtered(),s=stats(list);
  $('k1').textContent=list.length;$('k2').textContent=s.byA.length;$('k3').textContent=s.topA;$('k4').textContent=s.topM;
  bars($('ch-area'),s.byA);bars($('ch-mes'),s.byM,mesLbl);
  var tb=$('tb');tb.innerHTML='';
  if(!list.length){tb.innerHTML=loading?'<tr><td colspan="5"><div class="sk"></div></td></tr><tr><td colspan="5"><div class="sk"></div></td></tr><tr><td colspan="5"><div class="sk"></div></td></tr><tr><td colspan="5"><div class="sk"></div></td></tr>':'<tr><td colspan="5" class="empty">No hay publicaciones con estos filtros.</td></tr>';return}
  list.forEach(function(r){
    var tr=document.createElement('tr'),u=safeUrl(r.link);
    tr.innerHTML='<td>'+fmt(r.fecha)+'</td><td><span class="tag">'+esc(r.area)+'</span></td><td>'+esc(r.desc)+'</td><td>'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(r.link)+'</a>':esc(r.link))+'</td><td class="ac"></td>';
    var c=tr.lastChild,e=document.createElement('button'),d=document.createElement('button');
    e.className='s';e.textContent='Editar';e.onclick=function(){editRow(r)};
    d.className='s';d.textContent='Eliminar';d.style.marginLeft='6px';d.style.color='var(--dg)';d.onclick=function(){delRow(r)};
    c.appendChild(e);c.appendChild(d);tb.appendChild(tr);
  });
}

/* ---------- CRUD ---------- */
$('f-area').onchange=function(){$('f-otra').style.display=$('f-area').value==='__otra'?'block':'none'};
$('add').onclick=function(){
  var link=$('f-link').value.trim(),fecha=$('f-fecha').value,desc=$('f-desc').value.trim();
  var area=$('f-area').value==='__otra'?$('f-otra').value.trim():$('f-area').value;
  var err=validate(link,fecha,area,desc);
  if(err){var m={link:'f-link',fecha:'f-fecha',area:$('f-area').value==='__otra'?'f-otra':'f-area',desc:'f-desc'}[err[0]];
    var el=$(m);el.classList.add('bad');el.focus();setTimeout(function(){el.classList.remove('bad')},2500);toast(err[1],'warn',null,'Revisa los datos');return}
  var tt=toast(ONLINE?'Enviando a tu hoja de Google…':'Guardando en este navegador…','load',null,'Guardando publicación');dbSet(newId(),{link:link,fecha:fecha,area:area,desc:desc,creado:Date.now()})
   .then(function(){tt.update(ONLINE?'Ya aparece en el registro y en tu hoja de cálculo.':'Ya aparece en el registro.','ok','Publicación agregada')}).catch(function(e){console.error(e);tt.update((e&&e.message)||'error de conexión','err','No se pudo guardar')});
  $('f-link').value='';$('f-desc').value='';$('f-otra').value='';$('f-otra').style.display='none';$('f-area').value='';$('f-link').focus();
};
function editRow(r){
  var w=document.createElement('div');w.className='grid';
  w.innerHTML='<div><label>Link</label><input id="e-link" type="url"></div><div><label>Fecha</label><input id="e-fecha" type="date"></div><div><label>Carrera o área</label><select id="e-area"></select><input id="e-otra" placeholder="Escribe el área" style="display:none;margin-top:8px"></div><div><label>Descripción</label><textarea id="e-desc"></textarea></div>';
  var ea=w.querySelector('#e-area');ea.innerHTML=areaOpts();
  w.querySelector('#e-link').value=r.link;w.querySelector('#e-fecha').value=r.fecha;w.querySelector('#e-desc').value=r.desc;ea.value=r.area;
  ea.onchange=function(){w.querySelector('#e-otra').style.display=ea.value==='__otra'?'block':'none'};
  var out={};
  modal('Editar publicación',w,[{t:'Cancelar',v:false},{t:'Guardar cambios',c:'p',v:true,chk:function(){
    out.link=w.querySelector('#e-link').value.trim();out.fecha=w.querySelector('#e-fecha').value;out.desc=w.querySelector('#e-desc').value.trim();
    out.area=ea.value==='__otra'?w.querySelector('#e-otra').value.trim():ea.value;
    var err=validate(out.link,out.fecha,out.area,out.desc);if(err){toast(err[1],'warn',null,'Revisa los datos');return false}
  }}]).then(function(ok){
    if(!ok)return;
    var tt=toast('Aplicando cambios…','load',null,'Actualizando publicación');dbSet(r.id,Object.assign(clean(r),out)).then(function(){tt.update('Los cambios ya se reflejan en el registro'+(ONLINE?' y en la hoja.':'.'),'ok','Publicación actualizada')}).catch(function(e){console.error(e);tt.update((e&&e.message)||'error de conexión','err','No se pudo actualizar')});
  });
}
function delRow(r){
  modal('Eliminar publicación',para('Se eliminará la publicación del '+fmt(r.fecha)+' ('+r.area+'). ¿Deseas continuar?'),[{t:'Cancelar',v:false},{t:'Eliminar',c:'d',v:true}]).then(function(ok){
    if(!ok)return;var rec=clean(r),id=r.id;
    var tt=toast('Quitando del registro…','load',null,'Eliminando publicación');
    dbDel(id).then(function(){tt.close();toast('Se quitó la del '+fmt(rec.fecha)+'. ¿Fue sin querer?','info',{t:'Deshacer',fn:function(){var t2=toast('Restaurando…','load',null,'Deshaciendo');dbSet(id,rec).then(function(){t2.update('La publicación volvió al registro.','ok','Publicación restaurada')}).catch(function(e){t2.update((e&&e.message)||'error de conexión','err','No se pudo restaurar')})}},'Publicación eliminada')}).catch(function(e){console.error(e);tt.update((e&&e.message)||'error de conexión','err','No se pudo eliminar')});
  });
}
['d1','d2','fa'].forEach(function(i){$(i).onchange=render});
$('q').oninput=render;
$('clr').onclick=function(){$('d1').value='';$('d2').value='';$('fa').value='';$('q').value='';render();toast('Ahora ves todas las publicaciones.','info',null,'Filtros limpiados')};
var autoDate=today();$('f-fecha').value=autoDate;
function syncDate(){var t=today();if(t!==autoDate){if(!$('f-fecha').value||$('f-fecha').value===autoDate)$('f-fecha').value=t;autoDate=t}}
setInterval(syncDate,20000);document.addEventListener('visibilitychange',syncDate);window.addEventListener('focus',syncDate);

/* ---------- descargas ---------- */
var NOM={pdf:'PDF',doc:'Documento Word',docx:'Documento Word',png:'Imagen del dashboard',csv:'Archivo CSV'};
function gen(t){if(LD)LD.close();LD=toast(t,'load',null,'Preparando descarga')}
async function save(name,blob){
  var ext=(name.split('.').pop()||'').toLowerCase(),what=NOM[ext]||'Archivo';
  if(LD){LD.close();LD=null}
  try{
    var d=window.claude&&claude.use?await claude.use('downloads'):null;
    if(d){await d.save({filename:name,data:blob});toast('«'+name+'» se guardó en tu carpeta de descargas.','ok',null,what+' descargado');return}
  }catch(e){
    if(e&&e.code==='declined'){toast('No se descargó ningún archivo.','info',null,'Descarga cancelada');return}
    toast('Código: '+((e&&e.code)||'error'),'err',null,'No se pudo descargar');return;
  }
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
  toast('«'+name+'» se está descargando. Revisa tu carpeta de descargas.','ok',null,what+' listo');
}
function chooseFormat(opts){return modal('¿En qué formato quieres descargar?',para('Se aplicarán los filtros que tengas activos.'),opts.concat([{t:'Cancelar',v:null}]))}
function noData(){toast('Cambia los filtros o agrega publicaciones primero.','warn',null,'Nada para descargar')}
function pdfLib(){var J=window.jspdf;if(J&&J.jsPDF&&J.jsPDF.API&&J.jsPDF.API.autoTable)return J;if(LD){LD.close();LD=null}toast('Recarga la página o usa el formato Word.','err',null,'No cargó el generador de PDF');return null}

$('dl-csv').onclick=function(){
  var list=filtered();if(!list.length)return noData();
  var q=function(s){return'"'+String(s).replace(/"/g,'""')+'"'};
  var csv='\uFEFFFecha;Carrera/Área;Descripción;Link\r\n'+list.map(function(r){return[fmt(r.fecha),r.area,r.desc,r.link].map(q).join(';')}).join('\r\n');
  save('publicaciones-uls-'+today()+'.csv',new Blob([csv],{type:'text/csv;charset=utf-8'}));
};
$('dl-reg').onclick=async function(){
  var list=filtered();if(!list.length)return noData();
  var f=await chooseFormat([{t:'Documento (Word)',c:'p',v:'doc'},{t:'PDF',c:'o',v:'pdf'}]);
  if(f==='doc'){gen('Armando el documento de Word…');setTimeout(function(){Promise.resolve().then(function(){return docWord(list)}).catch(function(e){if(LD){LD.close();LD=null}toast('Inténtalo de nuevo.','err',null,'No se pudo generar el Word')})},80)}
  else if(f==='pdf'){gen('Generando el PDF del registro…');setTimeout(function(){try{pdfReg(list)}catch(e){if(LD){LD.close();LD=null}toast('Inténtalo de nuevo.','err',null,'No se pudo generar el PDF')}},80)}
};

function b64(str){var by=new TextEncoder().encode(str),bin='',k=0x8000;for(var i=0;i<by.length;i+=k)bin+=String.fromCharCode.apply(null,by.subarray(i,i+k));return btoa(bin)}
function wr76(x){return x.replace(/(.{1,76})/g,'$1\r\n')}
function mhtml(html){
  var B='----=_NextPart_ULS_'+Date.now();
  function part(type,loc,data){return['--'+B,'Content-Type: '+type,'Content-Transfer-Encoding: base64','Content-Location: '+loc,'',wr76(data)].join('\r\n')}
  return['MIME-Version: 1.0','Content-Type: multipart/related; type="text/html"; boundary="'+B+'"','',
    part('text/html; charset="utf-8"','file:///C:/registro.htm',b64(html)),
    part('image/png','file:///C:/logo.png',LOGO.split(',')[1]),
    part('image/png','file:///C:/barra.png',STRIPE.split(',')[1]),
    '--'+B+'--',''].join('\r\n');
}
function docWordHtml(list){
  var s=stats(list),tot=list.length;
  var TS='style="background:#202e7d;color:#ffffff;padding:5pt;border:1px solid #999999;text-align:left;font-size:10pt"',DS='border:1px solid #bbbbbb;padding:5pt;vertical-align:top;font-size:10pt;';
  var th=function(t,w){return'<th width="'+w+'%" '+TS+'>'+t+'</th>'};
  var td=function(t,w,x){return'<td width="'+w+'%" valign="top" style="'+DS+(x||'')+'">'+t+'</td>'};
  var tb='<table width="100%" border="0" cellspacing="0" cellpadding="4" style="width:100%;border-collapse:collapse;table-layout:fixed;mso-table-layout-alt:fixed">';
  var BR='word-wrap:break-word;word-break:break-all;';
  var h='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>Registro de publicaciones</title><style>@page Section1{size:841.9pt 595.3pt;mso-page-orientation:landscape;margin:40pt 42pt 40pt 42pt}div.Section1{page:Section1}body{font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#0f1538}h1{color:#202e7d;font-size:20pt;margin:0}h2{color:#202e7d;font-size:14pt;border-bottom:2px solid #ff9100;padding-bottom:3px;margin-top:20pt}p{margin:4pt 0}tr{page-break-inside:avoid}</style><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]--></head><body><div class="Section1"><img src="file:///C:/barra.png" width="758" height="13" alt=""><table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse"><tr><td width="24%" valign="middle"><img src="file:///C:/logo.png" width="170" height="72" alt="Universidad Luterana Salvadoreña"></td><td valign="middle">';
  h+='<h1>Registro de publicaciones</h1><p><b>Dirección de Comunicaciones · Universidad Luterana Salvadoreña</b></p><p>Generado el '+fmt(today())+'</p><p>'+esc(filterText())+'</p></td></tr></table>';
  h+='<h2>Resumen</h2><ul><li>Total de publicaciones: <b>'+tot+'</b></li><li>Carreras o áreas con publicaciones: <b>'+s.byA.length+'</b></li><li>Con más publicaciones: <b>'+esc(s.topA)+'</b></li><li>Mes más activo: <b>'+esc(s.topM)+'</b></li></ul>';
  h+='<h2>Publicaciones por carrera o área</h2>'+tb+'<tr>'+th('Carrera o área',60)+th('Publicaciones',20)+th('Porcentaje',20)+'</tr>'+s.byA.map(function(a){return'<tr>'+td(esc(a[0]),60)+td(a[1],20)+td((a[1]/tot*100).toFixed(1)+'%',20)+'</tr>'}).join('')+'</table>';
  h+='<h2>Detalle del registro</h2>'+tb+'<tr>'+th('N.º',5)+th('Fecha',10)+th('Carrera o área',20)+th('Descripción',35)+th('Link',30)+'</tr>'+list.map(function(r,i){var u=safeUrl(r.link);return'<tr>'+td(i+1,5)+td(fmt(r.fecha),10)+td(esc(r.area),20)+td(esc(r.desc),35)+td(u?'<a href="'+esc(u)+'">'+esc(r.link)+'</a>':esc(r.link),30,BR+'font-size:9pt;')+'</tr>'}).join('')+'</table>';
  h+='<h2>Cómo interpretar este documento</h2><ul>'+HOW.map(function(t){var k=t.indexOf(':');return'<li><b>'+esc(t.slice(0,k+1))+'</b>'+esc(t.slice(k+1))+'</li>'}).join('')+'</ul></div></body></html>';
  save('registro-publicaciones-uls-'+today()+'.doc',new Blob([mhtml(h)],{type:'application/msword'}));
}

function X(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function wRun(t,o){o=o||{};return'<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>'+(o.b?'<w:b/>':'')+(o.c?'<w:color w:val="'+o.c+'"/>':'')+(o.u?'<w:u w:val="single"/>':'')+'<w:sz w:val="'+Math.round((o.sz||11)*2)+'"/></w:rPr><w:t xml:space="preserve">'+X(t)+'</w:t></w:r>'}
function wPara(runs,o){o=o||{};return'<w:p><w:pPr>'+(o.keep?'<w:keepNext/>':'')+(o.bdr?'<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="2" w:color="FF9100"/></w:pBdr>':'')+'<w:spacing w:before="'+(o.before||0)+'" w:after="'+(o.after==null?80:o.after)+'"/></w:pPr>'+runs+'</w:p>'}
function wImg(rid,id,cx,cy){return'<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+id+'" name="img'+id+'"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+id+'" name="img'+id+'.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'}
function wCell(w,inner,fill){return'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(fill&&fill!=='none'?'<w:shd w:val="clear" w:color="auto" w:fill="'+fill+'"/>':'')+'<w:vAlign w:val="'+(fill==='none'?'center':'top')+'"/></w:tcPr>'+inner+'</w:tc>'}
function wTable(widths,rows,plain){
  var tot=widths.reduce(function(a,b){return a+b},0),bd=plain?'<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>':'<w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(function(k){return'<w:'+k+' w:val="single" w:sz="4" w:space="0" w:color="BBBBBB"/>'}).join('')+'</w:tblBorders>';
  return'<w:tbl><w:tblPr><w:tblW w:w="'+tot+'" w:type="dxa"/>'+bd+'<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+widths.map(function(w){return'<w:gridCol w:w="'+w+'"/>'}).join('')+'</w:tblGrid>'+rows.join('')+'</w:tbl>';
}
function wRow(cells,head){return'<w:tr><w:trPr><w:cantSplit/>'+(head?'<w:tblHeader/>':'')+'</w:trPr>'+cells.join('')+'</w:tr>'}
function docWord(list){
  if(!window.JSZip)return docWordHtml(list);
  var s=stats(list),tot=list.length,rels=[],NV='202E7D';
  var H=function(t){return wPara(wRun(t,{b:1,c:NV,sz:14}),{bdr:1,before:280,after:120,keep:1})};
  var th=function(w,t){return wCell(w,wPara(wRun(t,{b:1,c:'FFFFFF',sz:10}),{after:0}),NV)};
  var td=function(w,t){return wCell(w,wPara(wRun(t,{sz:10}),{after:0}))};
  var link=function(w,u){var safe=safeUrl(u),run;
    if(safe){rels.push(safe);run='<w:hyperlink r:id="rIdL'+rels.length+'">'+wRun(u,{c:'1F4FBF',u:1,sz:9})+'</w:hyperlink>'}else run=wRun(u,{sz:9});
    return wCell(w,wPara(run,{after:0}))};
  var b='<w:p><w:pPr><w:spacing w:before="0" w:after="120"/></w:pPr>'+wImg('rIdBar',2,9612630,160020)+'</w:p>';
  b+=wTable([3800,11338],[wRow([wCell(3800,wPara(wImg('rIdLogo',1,2032000,855000),{after:0}),'none'),
    wCell(11338,wPara(wRun('Registro de publicaciones',{b:1,c:NV,sz:22}),{after:20})+wPara(wRun('Dirección de Comunicaciones · Universidad Luterana Salvadoreña',{b:1,sz:11}),{after:20})+wPara(wRun('Generado el '+fmt(today()),{sz:10,c:'5D6480'}),{after:20})+wPara(wRun(filterText(),{sz:10,c:'5D6480'}),{after:0}),'none')])],true);
  b+=H('Resumen');
  ['Total de publicaciones: '+tot,'Carreras o áreas con publicaciones: '+s.byA.length,'Con más publicaciones: '+s.topA,'Mes más activo: '+s.topM].forEach(function(t){b+=wPara(wRun('•  '+t,{sz:11}),{after:40})});
  b+=H('Publicaciones por carrera o área');
  b+=wTable([9138,3000,3000],[wRow([th(9138,'Carrera o área'),th(3000,'Publicaciones'),th(3000,'Porcentaje')],1)].concat(s.byA.map(function(a){return wRow([td(9138,a[0]),td(3000,String(a[1])),td(3000,(a[1]/tot*100).toFixed(1)+'%')])})));
  b+=H('Detalle del registro');
  b+=wTable([700,1400,3000,5538,4500],[wRow([th(700,'N.º'),th(1400,'Fecha'),th(3000,'Carrera o área'),th(5538,'Descripción'),th(4500,'Link')],1)].concat(list.map(function(r,i){return wRow([td(700,String(i+1)),td(1400,fmt(r.fecha)),td(3000,r.area),td(5538,r.desc),link(4500,r.link)])})));
  b+=H('Cómo interpretar este documento');
  HOW.forEach(function(t){var k=t.indexOf(':');b+=wPara(wRun('•  '+t.slice(0,k+1),{b:1,sz:11})+wRun(t.slice(k+1),{sz:11}),{after:50})});
  var NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
  var doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document '+NS+'><w:body>'+b+'<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="720" w:right="850" w:bottom="720" w:left="850" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>';
  var R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  var drels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdLogo" Type="'+R+'/image" Target="media/logo.png"/><Relationship Id="rIdBar" Type="'+R+'/image" Target="media/barra.png"/>'+rels.map(function(u,i){return'<Relationship Id="rIdL'+(i+1)+'" Type="'+R+'/hyperlink" Target="'+X(u)+'" TargetMode="External"/>'}).join('')+'</Relationships>';
  var z=new JSZip();
  z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+R+'/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml',doc);z.file('word/_rels/document.xml.rels',drels);
  z.file('word/media/logo.png',LOGO.split(',')[1],{base64:true});z.file('word/media/barra.png',STRIPE.split(',')[1],{base64:true});
  return z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}).then(function(bl){save('registro-publicaciones-uls-'+today()+'.docx',bl)});
}

/*PDF*/
function pdfReg(list){
  var J=pdfLib();if(!J)return;
  var s=stats(list),tot=list.length,doc=new J.jsPDF({unit:'pt',format:'a4',orientation:'landscape'});
  var W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),M=40,y,NV=[32,46,125],OR=[255,145,0];
  doc.addImage(LOGO,'PNG',M,24,114,48);
  doc.setFont('helvetica','bold');doc.setFontSize(20);doc.setTextColor(NV[0],NV[1],NV[2]);doc.text('Registro de publicaciones',M+134,46);
  doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(60,66,100);
  doc.text('Dirección de Comunicaciones · Universidad Luterana Salvadoreña',M+134,62);
  doc.text(doc.splitTextToSize('Generado el '+fmt(today())+' · '+filterText().replace(/[“”]/g,'"'),W-M*2-134),M+134,76);
  y=104;
  function head(t){if(y+70>H-M){doc.addPage();y=M+10}doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(NV[0],NV[1],NV[2]);doc.text(t,M,y);doc.setDrawColor(OR[0],OR[1],OR[2]);doc.setLineWidth(1.5);doc.line(M,y+5,W-M,y+5);y+=22}
  function tbl(o){o.startY=y;o.margin={left:M,right:M,top:M,bottom:M};o.theme='grid';o.headStyles={fillColor:NV,textColor:255};o.styles={fontSize:9,cellPadding:4,textColor:[15,21,56]};doc.autoTable(o);y=doc.lastAutoTable.finalY+20}
  function lines(arr){doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(15,21,56);arr.forEach(function(t){var l=doc.splitTextToSize(t,W-M*2);if(y+l.length*13>H-M){doc.addPage();y=M+10}doc.text(l,M,y);y+=l.length*13+3});y+=8}
  head('Resumen');
  lines(['• Total de publicaciones: '+tot,'• Carreras o áreas con publicaciones: '+s.byA.length,'• Con más publicaciones: '+s.topA,'• Mes más activo: '+s.topM]);
  head('Publicaciones por carrera o área');
  tbl({head:[['Carrera o área','Publicaciones','Porcentaje']],body:s.byA.map(function(a){return[a[0],String(a[1]),(a[1]/tot*100).toFixed(1)+'%']})});
  head('Detalle del registro');
  tbl({head:[['N.º','Fecha','Carrera o área','Descripción','Link']],body:list.map(function(r,i){return[String(i+1),fmt(r.fecha),r.area,r.desc,r.link]}),
    columnStyles:{0:{cellWidth:28},1:{cellWidth:58},2:{cellWidth:130},4:{cellWidth:190}},
    didDrawCell:function(d){if(d.section==='body'&&d.column.index===4){var u=safeUrl(String(d.cell.raw||''));if(u)doc.link(d.cell.x,d.cell.y,d.cell.width,d.cell.height,{url:u})}}});
  head('Cómo interpretar este documento');
  lines(HOW.map(function(t){return'• '+t}));
  var n=doc.getNumberOfPages();
  for(var i=1;i<=n;i++){doc.setPage(i);doc.addImage(STRIPE,'PNG',0,0,W,8);doc.setFontSize(8);doc.setTextColor(120,126,150);doc.text('Comunicaciones · Universidad Luterana Salvadoreña',M,H-18);doc.text('Página '+i+' de '+n,W-M,H-18,{align:'right'})}
  save('registro-publicaciones-uls-'+today()+'.pdf',doc.output('blob'));
}
/*ENDPDF*/

/* ---------- dashboard ---------- */
function loadImg(src){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=src})}
function wrap(c,t,x,y,w,lh){var words=t.split(' '),ln='';words.forEach(function(wd){var tt=ln?ln+' '+wd:wd;if(c.measureText(tt).width>w&&ln){c.fillText(ln,x,y);y+=lh;ln=wd}else ln=tt});c.fillText(ln,x,y);return y+lh}
function fit(c,t,w){if(c.measureText(t).width<=w)return t;while(t.length>1&&c.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'}
async function dashCanvas(list){
  var s=stats(list),lg=await loadImg(LOGO),sp=await loadImg(STRIPE);
  var W=1200,P=48,F='system-ui,-apple-system,"Segoe UI",Arial,sans-serif';
  var H=150+120+70+s.byA.length*34+70+s.byM.length*34+230;
  var sc=Math.min(3,Math.sqrt(15e6/(W*H)));
  var cv=document.createElement('canvas');cv.width=Math.round(W*sc);cv.height=Math.round(H*sc);var c=cv.getContext('2d');
  c.scale(sc,sc);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.fillStyle='#fff';c.fillRect(0,0,W,H);c.drawImage(sp,0,0,W,10);
  var lh=80,lw=lg.width/lg.height*lh;c.drawImage(lg,P,30,lw,lh);
  c.fillStyle='#202e7d';c.font='bold 30px '+F;c.fillText('Dashboard de publicaciones',P+lw+30,62);
  c.fillStyle='#5d6480';c.font='15px '+F;c.fillText('Dirección de Comunicaciones · Generado el '+fmt(today()),P+lw+30,88);
  c.fillText(fit(c,filterText(),W-P*2-lw-30),P+lw+30,110);
  var k=[[String(list.length),'Publicaciones','#202e7d'],[String(s.byA.length),'Carreras / áreas con publicaciones','#ff9100'],[s.topA,'Con más publicaciones','#6f8023'],[s.topM,'Mes más activo','#fdc735']];
  var bw=(W-P*2-3*16)/4,y0=150;
  k.forEach(function(kk,i){var x=P+i*(bw+16);c.fillStyle='#f5f4f0';c.fillRect(x,y0,bw,100);c.fillStyle=kk[2];c.fillRect(x,y0,bw,6);
    c.fillStyle='#0f1538';c.font='bold '+(i<2?34:17)+'px '+F;c.fillText(fit(c,kk[0],bw-24),x+14,y0+(i<2?58:54));
    c.fillStyle='#5d6480';c.font='13px '+F;c.fillText(fit(c,kk[1],bw-24),x+14,y0+86)});
  function chart(title,data,y,lbl){
    c.fillStyle='#202e7d';c.font='bold 19px '+F;c.fillText(title,P,y);y+=24;
    var max=Math.max.apply(null,data.map(function(d){return d[1]})),x0=P+380,mw=W-P-70-x0;
    data.forEach(function(d,i){c.fillStyle='#0f1538';c.font='14px '+F;c.fillText(fit(c,lbl?lbl(d[0]):d[0],360),P,y+16);
      var bl=Math.max(4,d[1]/max*mw);c.fillStyle=PAL[i%4];c.fillRect(x0,y+3,bl,18);
      c.fillStyle='#0f1538';c.font='bold 14px '+F;c.fillText(String(d[1]),x0+bl+8,y+17);y+=34});
    return y;
  }
  var y=chart('Publicaciones por carrera o área',s.byA,300);
  y=chart('Publicaciones por mes',s.byM,y+30,mesLbl)+34;
  c.fillStyle='#fff3dc';c.fillRect(P,y-20,W-P*2,150);c.fillStyle='#ff9100';c.fillRect(P,y-20,6,150);
  c.fillStyle='#202e7d';c.font='bold 16px '+F;c.fillText('Cómo interpretar este dashboard',P+22,y+6);
  c.fillStyle='#0f1538';c.font='14px '+F;
  wrap(c,'Cada barra representa la cantidad de publicaciones registradas en el período y filtros indicados arriba. La barra más larga del primer gráfico es la carrera o área con más publicaciones; las más cortas tienen menor presencia. El gráfico mensual muestra en qué meses hubo más actividad. Los totales cambian si se modifican las fechas o la carrera o área filtrada.',P+22,y+34,W-P*2-44,22);
  return cv;
}
$('dl-dash').onclick=async function(){
  var list=filtered();if(!list.length)return noData();
  var f=await chooseFormat([{t:'PDF',c:'o',v:'pdf'},{t:'Imagen (PNG)',c:'p',v:'png'}]);if(!f)return;
  gen(f==='pdf'?'Dibujando el dashboard en PDF…':'Dibujando el dashboard…');
  try{
    var cv=await dashCanvas(list),name='dashboard-publicaciones-uls-'+today();
    if(f==='png'){cv.toBlob(function(b){if(b)save(name+'.png',b);else toast('No se pudo generar la imagen.','err')},'image/png');return}
    var J=pdfLib();if(!J)return;var h=600*cv.height/cv.width;
    var d=new J.jsPDF({unit:'pt',format:[600,h],orientation:h>600?'portrait':'landscape'});
    d.addImage(cv.toDataURL('image/png'),'PNG',0,0,600,h,undefined,'FAST');save(name+'.pdf',d.output('blob'));
  }catch(e){if(LD){LD.close();LD=null}toast('Inténtalo de nuevo.','err',null,'No se pudo generar el dashboard')}
};
render();if(ONLINE){askKey().then(function(){showLd();return refresh()}).then(hideLd).catch(function(e){hideLd();toast(e.message,'warn',null,'Se necesita la clave')})}
setInterval(function(){if(ONLINE&&KEY)refresh()},60000);
})();
