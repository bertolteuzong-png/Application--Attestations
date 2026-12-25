// Onglet Devis
var EP=['1','1,2','1,5','2'];
function L(t){return t.split(' ');}
// [nom du parc, unité, choix 1, choix 2, modèle de désignation]
var PARCS=[
['Tôle','feuille',L('10 12 15 20 25 30 40 50'),null,'Tôle {a}/10e, 2000×1000'],
['Fer carré','barre',L('8 10 12 14 16'),null,'Fer carré {a} mm'],
['Fer lisse','barre',L('6 8 10 12 14 16'),null,'Fer lisse Ø {a}'],
['Cornière','barre',L('20 25 30 40 50'),L('2 3 4'),'Cornière {a}, ép. {b}'],
['Fer plat','barre',L('20×3 25×3 30×3 30×4 40×4 50×5'),null,'Fer plat {a}'],
['Tube carré','barre',L('16 20 25 30 35 40 50 60'),EP,'Tube carré {a}, ép. {b}'],
['Tube rectangulaire','barre',L('30×15 40×20 50×30 60×40 80×40'),EP,'Tube rectangulaire {a}, ép. {b}'],
['Tube rond','barre',L('16 19 25 32 40 50 60'),EP,'Tube rond Ø {a}, ép. {b}'],
['Décoration','pièce',['Flèche','Fleur'],['petit modèle','moyen modèle','grand modèle'],'{a}, {b}'],
['Paumelle','pièce',L('80 100 120 140'),null,'Paumelle {a} mm'],
['Serrure','pièce',['Serrure à encastrer','Serrure en applique','Verrou'],null,'{a}'],
['Consommable','pièce',['Baguette Ø 2,5','Baguette Ø 3,2','Disque à couper Ø 115','Disque à couper Ø 125','Disque à couper Ø 180','Disque à couper Ø 230','Disque à meuler Ø 115','Disque à meuler Ø 125','Disque à meuler Ø 180','Disque à meuler Ø 230','Antirouille','Peinture de finition','Diluant'],null,'{a}']
];
var D=null,REG={prix:{},extras:{}},enCours=false;
function fcfa(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' F';}
function totaux(d){var m=0,a=0;d.lignes.forEach(function(l){m+=Math.round(l.q*l.pu);});d.autres.forEach(function(x){a+=x.m;});return {mat:m,total:m+d.mo+a};}
function el(tag,txt,cl){var e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cl)e.className=cl;return e;}
try{D=JSON.parse(localStorage.getItem('devisBrouillon'));}catch(e){}
function sauver(){try{if(D)localStorage.setItem('devisBrouillon',JSON.stringify(D));else localStorage.removeItem('devisBrouillon');}catch(e){}}
function abandonner(z){z.appendChild(bouton('Abandonner ce devis',function(){if(confirm('Abandonner ce devis ?')){D=null;accueilDevis();}},'s'));}
function reprendre(d,garderNumero){
  if(D&&!confirm('Abandonner le devis en cours ?'))return;
  D=JSON.parse(JSON.stringify({client:d.client,tel:d.tel,adresse:d.adresse,objet:d.objet,lignes:d.lignes,autres:d.autres,mo:d.mo,prix:true}));
  if(garderNumero){D.numero=d.numero;D.annee=d.annee;}
  client();
}
function page(titre,sous){
  sauver();voir('devis');var z=$('devis');z.textContent='';var h=el('h1'),t=el('span',titre);if(sous){var s=el('small',sous);s.style.cssText='display:block;font-weight:normal;font-size:.8rem';t.appendChild(s);}h.appendChild(t);z.appendChild(h);return z;}
function champ(z,nom,type,val){var l=el('label',nom),i=el('input');i.type=type||'text';i.value=val==null?'':val;i.autocomplete='off';if(type==='number'){i.min=0;i.step='any';i.inputMode='decimal';}l.appendChild(i);z.appendChild(l);return i;}
function liste(z,nom,vals){var l=el('label',nom),s=el('select');vals.forEach(function(v){s.appendChild(el('option',v));});l.appendChild(s);z.appendChild(l);return s;}
function carte(z){var c=el('div',null,'a');z.appendChild(c);return c;}
function ligneX(z,texte,oter){var p=el('div',null,'lg');p.appendChild(el('span',texte));var b=bouton('✕',oter,'x');b.setAttribute('aria-label','Retirer '+texte);p.appendChild(b);z.appendChild(p);}

function accueilDevis(){
  var z=page('Devis');
  z.appendChild(bouton('Nouveau devis',function(){if(D&&!confirm('Abandonner le devis en cours ?'))return;D={client:'',tel:'',adresse:'',objet:'',lignes:[],autres:[],mo:0,prix:true};client();}));
  if(D){z.appendChild(bouton('Reprendre le devis en cours',client,'s'));abandonner(z);}
  z.appendChild(bouton('Historique des devis',histoDevis,'s'));z.appendChild(bouton('Prix des articles',tarifs,'s'));
  db.collection('reglages').doc('devis').get().then(function(x){if(x.exists)REG=Object.assign({prix:{},extras:{}},x.data());}).catch(erreur);
}
function histoDevis(){
  var z=page('Historique des devis'),barre=el('div'),h=el('div',null,'a');h.textContent='Chargement…';z.appendChild(barre);z.appendChild(h);
  z.appendChild(bouton('Retour aux devis',accueilDevis,'s'));
  db.collection('devis').get({source:'server'}).then(function(s){
    var t=s.docs.map(function(x){return x.data();}).sort(function(a,b){return b.annee-a.annee||b.numero-a.numero;});
    h.textContent=t.length?'':'Aucun devis pour le moment.';
    t.forEach(function(d){var c=el('div',null,'a'),o=el('div');
      c.appendChild(el('b','N° '+trois(d.numero)+'/ETS-FA/'+d.annee+' : '+d.client+' ('+d.objet+'), '+fcfa(totaux(d).total)));
      c.appendChild(bouton('Modifier',function(){reprendre(d,true);}));
      c.appendChild(bouton('Dupliquer',function(){reprendre(d,false);},'s'));
      c.appendChild(bouton('Refaire le PDF avec les prix',function(){pdfDevis(Object.assign({},d,{prix:true}),o);}));
      c.appendChild(bouton('Refaire le PDF sans les prix',function(){pdfDevis(Object.assign({},d,{prix:false}),o);},'s'));
      c.appendChild(o);h.appendChild(c);});
    if(t.length)outils(barre,h.children,t.map(function(d){return trois(d.numero)+'/ETS-FA/'+d.annee+' '+d.client;}),'Devis',
      [['Numéro','Date','Client','Téléphone','Adresse','Objet','Total matériaux','Main-d’œuvre','Total général']].concat(t.map(function(d){var x=totaux(d);return [trois(d.numero)+'/ETS-FA/'+d.annee,dateFr(d.date),d.client,d.tel,d.adresse,d.objet,x.mat,d.mo,x.total];})));
  }).catch(function(x){h.textContent='';erreur(x);});
}
function client(){
  var z=page(D.numero?'Modifier le devis':'Nouveau devis'),f=el('form',null,'a');z.appendChild(f);
  var n=champ(f,'Nom du client','text',D.client),t=champ(f,'Téléphone','tel',D.tel),a=champ(f,'Adresse','text',D.adresse),o=champ(f,'Ouvrage','text',D.objet);
  n.required=o.required=true;f.oninput=function(){D.client=n.value;D.tel=t.value;D.adresse=a.value;D.objet=o.value;sauver();};f.appendChild(el('button','Continuer'));
  f.onsubmit=function(e){e.preventDefault();D.client=n.value.trim();D.tel=t.value.trim();D.adresse=a.value.trim();D.objet=o.value.trim();if(!D.client||!D.objet)return message('Remplissez le nom et l’ouvrage.');parcs();};
  abandonner(z);
}
function parcs(){
  var z=page('Choisir un parc',D.client+' · '+D.objet),g=el('div',null,'grille');z.appendChild(g);
  PARCS.forEach(function(p){var ok=D.lignes.some(function(l){return l.parc===p[0];});g.appendChild(bouton(p[0]+(ok?' ✔':''),function(){parc(p);},ok?'parc ok':'parc'));});
  z.appendChild(bouton('Terminer',mainOeuvre));abandonner(z);
}
function parc(p){
  var z=page('Parc '+p[0],p[0]==='Tôle'?'Format 2000×1000':''),c=carte(z),AJ='Autre matériau…';
  var a=liste(c,'Choix',p[2].concat(REG.extras[p[0]]||[],[AJ])),b=p[3]?liste(c,p[0]==='Décoration'?'Taille':'Épaisseur',p[3]):null;
  var nv=champ(c,'Nom du nouveau matériau'),u=null;
  if(p[0]==='Consommable')u=liste(c,'Unité',['paquet','pièce','pot','kg']);
  var q=champ(c,'Quantité','number'),pu=champ(c,'Prix unitaire (F)','number');
  function nouv(){return a.value===AJ||p[2].indexOf(a.value)<0;}
  function nom(){if(a.value===AJ)return nv.value.trim();if(nouv())return a.value;return p[4].replace('{a}',a.value).replace('{b}',b?b.value:'');}
  function change(){
    nv.parentNode.hidden=a.value!==AJ;if(b)b.parentNode.hidden=nouv();
    if(u)u.value=/^Baguette/.test(a.value)?'paquet':/^(Antirouille|Peinture|Diluant)/.test(a.value)?'pot':'pièce';
    var x=REG.prix[nom()];pu.value=x?x.pu:'';if(u&&x)u.value=x.u;
  }
  a.onchange=change;if(b)b.onchange=change;nv.onchange=change;change();
  c.appendChild(bouton('+ Ajouter',function(){
    var d=nom(),qt=+q.value,px=Math.round(+pu.value);
    if(!d||!(qt>0)||!(px>0))return message('Indiquez le matériau, la quantité et le prix.');
    D.lignes.push({parc:p[0],d:d,u:u?u.value:p[1],q:qt,pu:px});
    REG.prix[d]={pu:px,u:u?u.value:p[1]};
    if(a.value===AJ){var e=REG.extras[p[0]]||[];if(e.indexOf(d)<0&&p[2].indexOf(d)<0)e.push(d);REG.extras[p[0]]=e;}
    db.collection('reglages').doc('devis').set(REG,{merge:true}).catch(erreur);
    parc(p);
  },'s'));
  var r=carte(z);
  D.lignes.forEach(function(l,i){if(l.parc===p[0])ligneX(r,l.d+' × '+l.q+' : '+fcfa(Math.round(l.q*l.pu)),function(){D.lignes.splice(i,1);parc(p);});});
  r.hidden=!r.firstChild;
  z.appendChild(bouton('Enregistrer',parcs));abandonner(z);
}
function mainOeuvre(){
  var z=page('Main-d’œuvre','Matériaux : '+fcfa(totaux(D).mat)),c=carte(z),mo=champ(c,'Prix de la main-d’œuvre (F)','number',D.mo||'');
  mo.oninput=function(){D.mo=Math.max(0,Math.round(+mo.value));sauver();};
  var k=carte(z),lib=champ(k,'Autre : libellé'),m=champ(k,'Montant (F)','number');
  k.appendChild(bouton('+ Autre',function(){if(!lib.value.trim()||!(+m.value>0))return message('Indiquez le libellé et le montant.');D.autres.push({d:lib.value.trim(),m:Math.round(+m.value)});mainOeuvre();},'s'));
  D.autres.forEach(function(x,i){ligneX(k,x.d+' : '+fcfa(x.m),function(){D.autres.splice(i,1);mainOeuvre();});});
  z.appendChild(bouton('Enregistrer',function(){if((lib.value.trim()||m.value)&&!confirm('La ligne « Autre » n’est pas ajoutée. Continuer sans elle ?'))return;recap();}));abandonner(z);
}
function recap(){
  var z=page('Récapitulatif','Vérifiez avant de générer'),c=carte(z),t=totaux(D);
  function rang(a,b){var p=el('div',null,'lg');p.appendChild(el('span',a));p.appendChild(el('b',b));c.appendChild(p);}
  rang(D.client,D.objet);
  D.lignes.forEach(function(l){rang(l.d+' × '+l.q,fcfa(Math.round(l.q*l.pu)));});
  rang('Main-d’œuvre',fcfa(D.mo));D.autres.forEach(function(x){rang(x.d,fcfa(x.m));});rang('TOTAL',fcfa(t.total));c.lastChild.style.cssText='font-size:1.2rem;font-weight:bold;border:0;border-top:2px solid #ee6408';
  var g=el('div',null,'grille');z.appendChild(g);
  [[true,'Avec les prix'],[false,'Sans les prix']].forEach(function(v){g.appendChild(bouton((D.prix===v[0]?'● ':'○ ')+v[1],function(){D.prix=v[0];recap();},D.prix===v[0]?'parc ok':'parc'));});
  z.appendChild(bouton('Modifier',client,'s'));
  z.appendChild(bouton('Générer le devis',generer));abandonner(z);
}
function generer(){
  if(enCours)return;
  if(!totaux(D).total)return message('Le devis est vide.');
  if(!navigator.onLine)return message('Pas d’internet : impossible d’enregistrer.');
  enCours=true;message('Enregistrement…');
  var jour=aujourdhui(),an=+jour.slice(0,4),cpt=db.collection('compteur').doc('devis-'+an),d=Object.assign({},D,{date:jour,annee:an});
  var fini=function(f){D=null;var z=page('Devis enregistré'),o=el('div',null,'a');z.appendChild(o);z.appendChild(bouton('Retour aux devis',accueilDevis,'s'));pdfDevis(f,o);};
  var envoi=D.numero? // modification : même numéro, date du jour
    (d.annee=D.annee,db.collection('devis').doc(D.annee+'-'+trois(D.numero)).set(d).then(function(){return d;}))
  :db.runTransaction(function(tr){return tr.get(cpt).then(function(x){
    var n=(x.exists?x.data().dernier:0)+1,f=Object.assign({},d,{numero:n});
    tr.set(db.collection('devis').doc(an+'-'+trois(n)),f);tr.set(cpt,{dernier:n});return f;});});
  envoi.then(fini)
  .catch(erreur).then(function(){enCours=false;});
}
function pdfDevis(d,zone){
  zone.textContent='Création du PDF…';
  Promise.all([lire('icon-512.png'),lire('LiberationSerif-Regular.ttf'),lire('LiberationSerif-Bold.ttf')]).then(function(f){return fabriquerDevis(d,{logo:f[0],regular:f[1],bold:f[2]});})
  .then(function(b){var u=URL.createObjectURL(new Blob([b],{type:'application/pdf'})),nom='Devis-'+trois(d.numero)+'-'+d.annee+(d.prix?'':'-sans-prix')+'.pdf';
    zone.innerHTML='<div id="r"></div>';var r=zone.firstChild;r.removeAttribute('id');r.className='liens';
    var fichier=null;try{fichier=new File([b],nom,{type:'application/pdf'});}catch(e){}
    if(fichier&&navigator.canShare&&navigator.canShare({files:[fichier]})){var w=el('a','Envoyer par WhatsApp','s');w.href='#';w.onclick=function(e){e.preventDefault();navigator.share({files:[fichier]}).catch(function(x){if(x.name!=='AbortError')message('Envoi impossible : téléchargez le PDF puis envoyez-le.');});};r.appendChild(w);}
    [['Télécharger le PDF',nom],['Voir le PDF','']].forEach(function(x){var a=el('a',x[0],'s');a.href=u;if(x[1])a.download=x[1];else a.target='_blank';r.appendChild(a);});
  }).catch(function(x){zone.textContent='Devis enregistré, mais PDF non créé ('+x.message+'). Retrouvez-le dans l’historique des devis.';});
}
// Recherche et sauvegarde de la liste (les deux historiques)
function simple(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function outils(zone,cartes,textes,nom,lignes){
  zone.textContent='';var c=carte(zone),q=champ(c,'Rechercher (nom ou numéro)','search','');
  q.oninput=function(){var m=simple(q.value.trim());textes.forEach(function(t,i){cartes[i].hidden=simple(t).indexOf(m)<0;});};
  var b=bouton('Sauvegarder la liste',function(){
    var csv=lignes.map(function(l){return l.map(function(v){v=String(v==null?'':v);if(/^[=@]|^[+\-](?![\d ]*$)/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';}).join(';');}).join('\r\n');
    var a=el('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=nom+'-'+aujourdhui()+'.csv';document.body.appendChild(a);a.click();a.remove();
  },'s');b.style.marginBottom='16px';zone.appendChild(b);
}
// Prix des articles : page de consultation à part, jamais utilisée dans la saisie des devis
function tarifs(){
  var z=page('Prix des articles','Choisissez un parc'),g=el('div',null,'grille');z.appendChild(g);
  PARCS.forEach(function(p){g.appendChild(bouton(p[0],function(){tarifsParc(p);},'parc'));});
  z.appendChild(bouton('Retour aux devis',accueilDevis,'s'));
}
function tarifsParc(p){
  var z=page('Prix : '+p[0],'Prix unitaires (F)'),c=carte(z),champs={},prix={};c.textContent='Chargement…';
  var ok=bouton('Enregistrer',function(){
    if(!navigator.onLine)return message('Pas d’internet : impossible d’enregistrer.');
    Object.keys(champs).forEach(function(n){var v=+champs[n].value.replace(/\D/g,'');if(v)prix[n]=v;else delete prix[n];});
    message('Enregistrement…');db.collection('reglages').doc('tarifs').set({prix:prix}).then(function(){message('Prix enregistrés.');}).catch(erreur);
  });
  ok.disabled=true;z.appendChild(ok);z.appendChild(bouton('Retour aux parcs',tarifs,'s'));
  var R=db.collection('reglages');
  Promise.all([R.doc('tarifs').get({source:'server'}),R.doc('devis').get()]).then(function(x){
    if(x[0].exists)prix=x[0].data().prix||{};
    var noms=[];p[2].forEach(function(a){(p[3]||['']).forEach(function(b){noms.push(p[4].replace('{a}',a).replace('{b}',b));});});
    var plus=x[1].exists&&(x[1].data().extras||{})[p[0]]||[];
    c.textContent='';noms.concat(plus).forEach(function(n){champs[n]=champ(c,n,'text',prix[n]?fcfa(prix[n]).slice(0,-2):'');champs[n].inputMode='numeric';});
    ok.disabled=false;
  }).catch(function(x){c.textContent='';erreur(x);});
}
$('bDevis').onclick=accueilDevis;
