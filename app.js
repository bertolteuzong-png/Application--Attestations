// Lien du QR code : site provisoire (sera remplacé à l'étape 4)
var LIEN_QR='https://bertolteuzong-png.github.io/Attestation-ETS-FRANCO-ASSONFACK/';
var $=function(i){return document.getElementById(i);},dureeModifiee=false;
$('delivrance').value=new Date().toISOString().slice(0,10);
$('numero').value='006'; // l'étape 2 (Supabase) rendra ce numéro automatique
function maj(){if(!dureeModifiee&&$('debut').value&&$('fin').value)$('duree').value=dureeFr($('debut').value,$('fin').value);}
$('debut').oninput=$('fin').oninput=maj;$('duree').oninput=function(){dureeModifiee=true;};
function lire(u){return fetch(u).then(function(r){return r.arrayBuffer();});}
$('f').onsubmit=function(e){
  e.preventDefault();$('m').textContent='';$('r').textContent='Création en cours…';
  var d={civilite:$('civilite').value,nom:$('nom').value.trim(),naissance:$('naissance').value,lieu:$('lieu').value.trim(),
    chaudronnerie:$('chaudronnerie').checked,debut:$('debut').value,fin:$('fin').value,duree:$('duree').value.trim(),
    delivrance:$('delivrance').value,numero:$('numero').value.trim(),lienQr:LIEN_QR};
  d.annee=d.delivrance.slice(0,4);
  Promise.all([lire('modele.pdf'),lire('LiberationSerif-Regular.ttf'),lire('LiberationSerif-Bold.ttf')]).then(function(a){
    return fabriquerPdf(d,{modele:a[0],regular:a[1],bold:a[2]});
  }).then(function(b){
    var u=URL.createObjectURL(new Blob([b],{type:'application/pdf'})),nom='Attestation-'+d.numero+'-'+d.annee+'.pdf';
    $('r').innerHTML='<a href="'+u+'" download="'+nom+'">Télécharger le PDF</a><a href="'+u+'" target="_blank">Voir le PDF</a>';
  }).catch(function(x){$('r').textContent='';$('m').textContent='Erreur : '+x.message;});
};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
