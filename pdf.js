// Fabrication du PDF de l'attestation (même code dans le navigateur et pour les tests)
var MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function dateFr(iso){var p=iso.split('-');return p[2]+' '+MOIS[+p[1]-1]+' '+p[0];}
function dureeFr(d1,d2){
  var a=d1.split('-').map(Number),b=d2.split('-').map(Number);
  var m=(b[0]-a[0])*12+(b[1]-a[1]);if(b[2]<a[2])m--;if(m<0)m=0;
  var an=Math.floor(m/12),mo=m%12,t=[];
  if(an>0)t.push(an+(an>1?' ans':' an'));
  if(mo>0)t.push(mo+' mois');
  return t.length?t.join(' et '):'moins d’un mois';
}
function lignes(d){
  var f=d.civilite==='Madame';
  var spec=d.chaudronnerie?'ferronnerie d’art, chaudronnerie et menuiserie':'ferronnerie d’art et menuiserie';
  return {
    num:'N° '+d.numero+' / ETS-FA / '+d.annee,
    intro1a:'Nous soussignés, ',intro1b:'ETS FRANCO ASSONFACK',intro1c:', entreprise spécialisée en '+spec,
    intro2:'Métallique, sise à Douala, attestons que :',
    nom:d.civilite+' '+d.nom.toUpperCase(),
    ne:(f?'Née':'Né')+' le '+dateFr(d.naissance)+' à '+d.lieu+', a suivi au sein de notre entreprise une formation professionnelle en',
    spec:(d.chaudronnerie?'Ferronnerie d’art, chaudronnerie et menuiserie métallique,':'Ferronnerie d’art et menuiserie métallique,'),
    du:'Du '+dateFr(d.debut)+' au '+dateFr(d.fin)+', soit une durée de '+d.duree+'.',
    fait:'Fait à Douala, le '+dateFr(d.delivrance)
  };
}
async function fabriquerPdf(d,A){ // A = {modele, regular, bold} en octets
  var L=PDFLib,doc=await L.PDFDocument.load(A.modele);
  doc.registerFontkit(fontkit);
  var R=await doc.embedFont(A.regular,{subset:true}),B=await doc.embedFont(A.bold,{subset:true});
  var pg=doc.getPage(0),H=pg.getHeight(),CX=420.96,t=lignes(d);
  var gris=L.rgb(.13,.13,.13),bleu=L.rgb(.106,.165,.29),vert=L.rgb(0,.69,.31);
  function ligne(runs,base,cx){var w=0;runs.forEach(function(r){w+=r.f.widthOfTextAtSize(r.t,r.s);});
    var x=cx-w/2;runs.forEach(function(r){pg.drawText(r.t,{x:x,y:H-base,size:r.s,font:r.f,color:r.c});x+=r.f.widthOfTextAtSize(r.t,r.s);});return w;}
  ligne([{t:t.num,f:R,s:12.5,c:gris}],247,CX);
  ligne([{t:t.intro1a,f:R,s:13.5,c:gris},{t:t.intro1b,f:B,s:13.5,c:gris},{t:t.intro1c,f:R,s:13.5,c:gris}],276.2,CX);
  ligne([{t:t.intro2,f:R,s:13.5,c:gris}],297,CX);
  var w=ligne([{t:t.nom,f:B,s:23,c:bleu}],335,CX);
  pg.drawRectangle({x:CX-w/2,y:H-339.7,width:w,height:2.1,color:bleu});
  ligne([{t:t.ne,f:R,s:13.5,c:gris}],360,CX);
  ligne([{t:t.spec,f:B,s:17,c:vert}],385.3,CX);
  ligne([{t:t.du,f:R,s:13.5,c:gris}],410,CX);
  pg.drawText(t.fait,{x:127.8,y:H-481.7,size:13,font:R,color:gris});
  var q=qrcode(0,'M');q.addData(d.lienQr);q.make();var n=q.getModuleCount(),m=70/n;
  pg.drawRectangle({x:386,y:H-538,width:69.5,height:70,color:L.rgb(1,1,1)});
  for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))
    pg.drawRectangle({x:386+c*m,y:H-468-(r+1)*m,width:m+.05,height:m+.05,color:L.rgb(0,0,0),borderWidth:0});
  doc.setTitle('Attestation '+d.numero+' / ETS-FA / '+d.annee);
  return await doc.save();
}
if(typeof module!=='undefined')module.exports={fabriquerPdf:fabriquerPdf,dureeFr:dureeFr,dateFr:dateFr,lignes:lignes};
