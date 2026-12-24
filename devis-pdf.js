// PDF du devis (A4)
function enLettres(n){
  var U=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'],T=['','','vingt','trente','quarante','cinquante','soixante'];
  function c(n,fin){ // 0 à 999
    if(n>=100){var h=Math.floor(n/100),r=n%100,s=h>1?U[h]+' cent':'cent';if(!r)return s+(h>1&&fin?'s':'');return s+' '+c(r,fin);}
    if(n<20)return U[n];
    if(n<70){var u=n%10;return T[Math.floor(n/10)]+(u?(u===1?' et un':'-'+U[u]):'');}
    if(n<80)return n===71?'soixante et onze':'soixante-'+U[n-60];
    if(n===80)return 'quatre-vingt'+(fin?'s':'');return 'quatre-vingt-'+U[n-80];
  }
  if(!n)return U[0];var t=[],g=Math.floor(n/1e9),m=Math.floor(n/1e6)%1000,k=Math.floor(n/1000)%1000,r=n%1000;
  if(g)t.push(c(g,true)+' milliard'+(g>1?'s':''));
  if(m)t.push(c(m,true)+' million'+(m>1?'s':''));
  if(k)t.push(k===1?'mille':c(k,false)+' mille');
  if(r)t.push(c(r,true));return t.join(' ');
}
async function fabriquerDevis(d,A){
  var P=PDFLib,doc=await P.PDFDocument.create();doc.registerFontkit(fontkit);
  var R=await doc.embedFont(A.regular,{subset:true}),B=await doc.embedFont(A.bold,{subset:true}),logo=await doc.embedPng(A.logo);
  var bleu=P.rgb(.106,.14,.31),or=P.rgb(.9,.43,.05),noir=P.rgb(.1,.1,.1),blanc=P.rgb(1,1,1),gris=P.rgb(.86,.86,.86),creme=P.rgb(.99,.94,.89);
  var W=595.28,G=36,Z=W-G,pg,y;
  function txt(t,x,yy,s,f,c){pg.drawText(t,{x:x,y:yy,size:s||11,font:f||R,color:c||noir});}
  function droite(t,x,yy,s,f,c){txt(t,x-(f||R).widthOfTextAtSize(t,s||11),yy,s,f,c);}
  function bande(yy,h,c){pg.drawRectangle({x:G,y:yy,width:Z-G,height:h,color:c});}
  function couper(t,max,f,s){var out=[],l='';String(t).split(/\s+/).forEach(function(m){
    while(f.widthOfTextAtSize(m,s)>max){var i=m.length-1;while(i>1&&f.widthOfTextAtSize(m.slice(0,i),s)>max)i--;if(l){out.push(l);l='';}out.push(m.slice(0,i));m=m.slice(i);}
    var e=l?l+' '+m:m;if(f.widthOfTextAtSize(e,s)>max){out.push(l);l=m;}else l=e;});if(l)out.push(l);return out.length?out:[''];}
  var col=d.prix?[['Désignation',G+5,215],['Unité',260],['Qté',318],['P.U.',362],['Total',455]]:[['Désignation',G+5,340],['Unité',390],['Qté',490]];
  function entete(){bande(y-18,22,bleu);col.forEach(function(c){txt(c[0],c[1],y-11,11,B,blanc);});y-=18;}
  function nouvellePage(){pg=doc.addPage([W,841.89]);y=800;}
  function place(h,tab){if(y-h<50){nouvellePage();if(tab)entete();}}
  function rang(v,o){o=o||{};var f=o.f||R,l=couper(v[0],o.large||col[0][2],f,11),h=8+13*l.length;place(h,true);
    if(o.fond)bande(y-h,h,o.fond);l.forEach(function(s,i){txt(s,G+5,y-14-13*i,11,f);});
    for(var i=1;i<v.length;i++)if(v[i])txt(v[i],col[i][1],y-14,11,f);
    if(o.montant)droite(o.montant,Z-8,y-14,11,f);
    y-=h;pg.drawLine({start:{x:G,y:y},end:{x:Z,y:y},thickness:.5,color:gris});}
  nouvellePage();
  for(var i=0;i<60;i++)pg.drawRectangle({x:i*W/60,y:832,width:W/60+.5,height:10,color:P.rgb(.106+.8*i/59,.14+.33*i/59,.31-.24*i/59)});
  pg.drawImage(logo,{x:G,y:728,width:96,height:96});
  [['ETS FRANCO ASSONFACK',B],['Adresse : Douala-PK 14, lieu-dit PAPAS'],['Tél : 670086944 / 698685764']].forEach(function(l,i){droite(l[0],Z,800-15*i,11,l[1],bleu);});
  txt('DEVIS',(W-B.widthOfTextAtSize('DEVIS',27))/2,698,27,B,or);
  pg.drawRectangle({x:(W-B.widthOfTextAtSize('DEVIS',27))/2,y:691,width:B.widthOfTextAtSize('DEVIS',27),height:2.5,color:or});
  var date=dateFr(d.date),num=trois(d.numero)+'/ETS-FA/'+d.annee,g=[['Devis N° : ',num],['Date : ',date]];
  var yg=668;g.forEach(function(x){txt(x[0],G,yg,11,B,bleu);txt(x[1],G+B.widthOfTextAtSize(x[0],11),yg,11);yg-=15;});
  txt('Objet : ',G,yg,11,B,bleu);couper(d.objet,230,R,11).forEach(function(s){txt(s,G+B.widthOfTextAtSize('Objet : ',11),yg,11);yg-=13;});
  var yd=668,cl=[['Client : ',d.client,B],['Tél : ',d.tel,R],['Adresse : ',d.adresse,R]].filter(function(x){return x[1];}).map(function(x){var w=B.widthOfTextAtSize(x[0],11);return {t:x[0],w:w,f:x[2],l:couper(x[1],220-w,x[2],11)};});
  var xc=Z-Math.max.apply(null,cl.map(function(c){return Math.max.apply(null,c.l.map(function(v){return c.w+c.f.widthOfTextAtSize(v,11);}));}));
  cl.forEach(function(c){txt(c.t,xc,yd,11,B,bleu);c.l.forEach(function(v){txt(v,xc+c.w,yd,11,c.f,bleu);yd-=15;});});
  y=Math.min(yg,yd)-4;bande(y,3,or);y-=14;entete();
  var t=totaux(d);
  d.lignes.forEach(function(l){var v=[l.d,l.u,String(l.q).replace('.',',')];if(d.prix)v.push(fcfa(l.pu),fcfa(Math.round(l.q*l.pu)));rang(v);});
  if(d.prix){var large={large:390};rang(['Total matériaux','','','',fcfa(t.mat)],{f:B,fond:creme});rang(['Main-d’œuvre','','','',fcfa(d.mo)],large);d.autres.forEach(function(x){rang([x.d,'','','',fcfa(x.m)],large);});}
  else{rang(['Total matériaux'],{f:B,fond:creme,montant:fcfa(t.mat)});rang(['Main-d’œuvre'],{large:390,montant:fcfa(d.mo)});d.autres.forEach(function(x){rang([x.d],{large:390,montant:fcfa(x.m)});});}
  var phrase=enLettres(t.total),montant=phrase+(/(million|milliard)s?$/.test(phrase)?' de':'')+' francs CFA';
  var fin=[[]],lx=0; // le montant en lettres est en gras
  [['Arrêté le présent devis à la somme de',R],[montant,B]].forEach(function(p){p[0].split(' ').forEach(function(m){
    var w=p[1].widthOfTextAtSize(m,11),e=lx?R.widthOfTextAtSize(' ',11):0;
    if(lx+e+w>Z-G-4){fin.push([]);lx=0;e=0;}fin[fin.length-1].push({t:m,f:p[1],x:lx+e});lx+=e+w;});});
  fin[fin.length-1].push({t:'.',f:R,x:lx});
  place(150+13*fin.length);y-=10;bande(y-28,28,or);txt('TOTAL GÉNÉRAL',G+8,y-19,13,B,blanc);droite(fcfa(t.total)+'CFA',Z-8,y-19,13,B,blanc);y-=46;
  fin.forEach(function(l){l.forEach(function(m){txt(m.t,G+m.x,y,11,m.f);});y-=13;});y-=40;
  droite('Le Directeur Général,',Z-10,y,11);droite('François ASSONFACK',Z-6,y-17,11,B,bleu);
  doc.setTitle('Devis '+num);return await doc.save();
}
