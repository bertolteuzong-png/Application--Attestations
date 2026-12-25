// Lien du QR code : site de vérification
var LIEN_QR='https://bertolteuzong-png.github.io/Attestation-ETS-FRANCO-ASSONFACK/';
var $=function(i){return document.getElementById(i);},dureeModifiee=false;
var CHAMPS=['civilite','nom','naissance','lieu','debut','fin','duree','delivrance'];
// Copie consultable par le QR code (une page par code secret)
function fiche(a){var f={chaudronnerie:a.chaudronnerie,numero:a.numero};CHAMPS.forEach(function(k){f[k]=a[k];});return f;}
function verif(a){return db.collection('verifications').doc(a.code);}
var brouillon=null,corrige=null,auth,db,occupe=false;

function aujourdhui(){var n=new Date();return new Date(n.getTime()-n.getTimezoneOffset()*60000).toISOString().slice(0,10);}
function maj(){if(!dureeModifiee&&$('debut').value&&$('fin').value)$('duree').value=dureeFr($('debut').value,$('fin').value);}
$('debut').oninput=$('fin').oninput=maj;$('duree').oninput=function(){dureeModifiee=true;};
function lire(u){return fetch(u).then(function(r){if(!r.ok)throw new Error('Fichier manquant : '+u);return r.arrayBuffer();});}
function trois(n){return String(n).padStart(3,'0');}
function message(t){$('m').textContent=t||'';}
function onglet(v){var o={accueil:'bAccueil',devis:'bDevis'}[v]||'bAtt';
  ['bAccueil','bAtt','bDevis','bSortir'].forEach(function(i){$(i).className=i===o?'on':'';});}
function voir(v){onglet(v);$('mdp').type='password';$('oeil').className='';['accueil','connexion','f','verif','histo','att','devis'].forEach(function(i){$(i).hidden=i!==v;});
  $('titre').hidden=v!=='f';$('menu').hidden=v==='connexion';message('');$('r').textContent='';window.scrollTo(0,0);}
function erreur(x){
  var c=x.code||'';
  if(/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c))return message('E-mail ou mot de passe incorrect.');
  if(/permission-denied/.test(c))return message('Accès refusé : vérifiez les règles Firestore (LISEZ-MOI, partie 4).');
  if(/unavailable|network|deadline/.test(c))return message('Connexion internet impossible. Réessayez.');
  message('Erreur : '+x.message);
}
function bouton(texte,action,classe){var b=document.createElement('button');b.type='button';b.textContent=texte;b.className=classe||'';b.onclick=action;return b;}

function nouveau(){corrige=null;dureeModifiee=false;$('f').reset();$('delivrance').value=aujourdhui();
  voir('f');$('titre').textContent='Nouvelle attestation de fin de formation';}
function corriger(a){corrige=a;dureeModifiee=true;CHAMPS.forEach(function(k){$(k).value=a[k];});$('chaudronnerie').checked=a.chaudronnerie;
  voir('f');$('titre').textContent='Corriger l’attestation N° '+trois(a.numero);}

$('f').onsubmit=function(e){
  e.preventDefault();var d={chaudronnerie:$('chaudronnerie').checked};
  CHAMPS.forEach(function(k){d[k]=$(k).value.trim();});
  if(!d.nom||!d.lieu||!d.duree)return message('Remplissez tous les champs.');
  brouillon=d;voir('verif');
  var l=[['Numéro',corrige?trois(corrige.numero)+' (inchangé)':'attribué à l’enregistrement'],['Civilité',d.civilite],['Nom',d.nom.toUpperCase()],
    ['Naissance',dateFr(d.naissance)+' à '+d.lieu],['Chaudronnerie',d.chaudronnerie?'Oui':'Non'],['Formation','Du '+dateFr(d.debut)+' au '+dateFr(d.fin)],
    ['Durée',d.duree],['Délivrance',dateFr(d.delivrance)]];
  $('resume').textContent='';
  l.forEach(function(x){var p=document.createElement('div');p.className='a';p.textContent=x[0]+' : '+x[1];$('resume').appendChild(p);});
};
$('bRetour').onclick=function(){voir('f');};

function enregistrer(d,ancien){
  var compteur=db.collection('compteur').doc('matricule');
  return db.runTransaction(function(t){
    if(ancien){var a=Object.assign({},d,{numero:ancien.numero,code:ancien.code});
      t.set(db.collection('attestations').doc(trois(a.numero)),a);t.set(verif(a),fiche(a));return Promise.resolve(a);}
    return t.get(compteur).then(function(c){
      var n=(c.exists?c.data().dernier:5)+1,ref=db.collection('attestations').doc(trois(n));
      return t.get(ref).then(function(x){
        if(x.exists)throw new Error('Le numéro '+trois(n)+' existe déjà (LISEZ-MOI, partie 8).');
        var code=Array.from(crypto.getRandomValues(new Uint8Array(16)),function(o){return o.toString(16).padStart(2,'0');}).join('');
        var a=Object.assign({},d,{numero:n,code:code});
        t.set(ref,a);t.set(verif(a),fiche(a));t.set(compteur,{dernier:n});return a;
      });
    });
  });
}
$('bOk').onclick=function(){
  if(occupe)return;
  if(!navigator.onLine)return message('Pas d’internet : impossible d’enregistrer.');
  occupe=true;$('bOk').disabled=$('bRetour').disabled=true;$('menu').classList.add('attente');message('');$('r').textContent='Enregistrement…';
  enregistrer(brouillon,corrige).then(function(a){corrige=null;voir('');$('menu').classList.remove('attente');return pdf(a,$('r'));})
  .catch(function(x){$('r').textContent='';$('menu').classList.remove('attente');erreur(x);})
  .then(function(){occupe=false;$('bOk').disabled=$('bRetour').disabled=false;});
};

// Refait le PDF à partir des données enregistrées
function pdf(a,zone){
  var d=Object.assign({},a,{numero:trois(a.numero),annee:a.delivrance.slice(0,4),lienQr:LIEN_QR+'?c='+a.code});
  verif(a).set(fiche(a)).catch(erreur);
  zone.textContent='Création du PDF…';
  return Promise.all([lire('modele.pdf'),lire('LiberationSerif-Regular.ttf'),lire('LiberationSerif-Bold.ttf')]).then(function(f){
    return fabriquerPdf(d,{modele:f[0],regular:f[1],bold:f[2]});
  }).then(function(b){
    var u=URL.createObjectURL(new Blob([b],{type:'application/pdf'})),nom='Attestation-'+d.numero+'-'+d.annee+'.pdf';
    zone.innerHTML='<a href="'+u+'" download="'+nom+'">Télécharger le PDF N° '+d.numero+'</a><a href="'+u+'" target="_blank">Voir le PDF</a>';
  }).catch(function(x){zone.textContent='Attestation N° '+d.numero+' enregistrée, mais PDF non créé ('+x.message+'). Allez dans Historique.';});
}

function historique(){
  voir('histo');$('outils').textContent='';$('liste').textContent='Chargement…';
  db.collection('attestations').get({source:'server'}).then(function(s){
    var l=s.docs.map(function(x){return x.data();}).sort(function(a,b){return b.numero-a.numero;});
    $('liste').textContent=l.length?'':'Aucune attestation pour le moment.';
    l.forEach(function(a){
      var c=document.createElement('div'),t=document.createElement('b'),z=document.createElement('div');c.className='a';
      t.textContent='N° '+trois(a.numero)+' — '+a.civilite+' '+a.nom.toUpperCase()+' — '+dateFr(a.delivrance);
      c.append(t,bouton('Refaire le PDF',function(){pdf(a,z);}),bouton('Corriger',function(){corriger(a);},'s'),z);$('liste').appendChild(c);
    });
    if(l.length)outils($('outils'),$('liste').children,l.map(function(a){return trois(a.numero)+' '+a.nom;}),'Attestations',
      [['Numéro','Civilité','Nom','Né(e) le','Lieu','Début','Fin','Durée','Délivrance','Chaudronnerie']].concat(l.map(function(a){return [trois(a.numero),a.civilite,a.nom,dateFr(a.naissance),a.lieu,dateFr(a.debut),dateFr(a.fin),a.duree,dateFr(a.delivrance),a.chaudronnerie?'Oui':'Non'];})));
  }).catch(function(x){$('liste').textContent='';erreur(x);});
}
$('bNouveau').onclick=nouveau;$('bHisto').onclick=historique;$('bSortir').onclick=function(){if(confirm('Voulez-vous vraiment vous déconnecter ?'))auth.signOut();};
$('bAccueil').onclick=function(){voir('accueil');};$('bAtt').onclick=function(){voir('att');};
$('oeil').onclick=function(){var voirMdp=$('mdp').type==='password';$('mdp').type=voirMdp?'text':'password';this.className=voirMdp?'on':'';};

if(!window.FIREBASE_CONFIG||FIREBASE_CONFIG.apiKey==='A_COLLER')message('Clés Firebase absentes : remplissez firebase-config.js (LISEZ-MOI, partie 5).');
else{
  firebase.initializeApp(FIREBASE_CONFIG);auth=firebase.auth();db=firebase.firestore();auth.languageCode='fr';
  auth.onAuthStateChanged(function(u){if(u)voir('accueil');else{$('lf').reset();voir('connexion');}});
  $('lf').onsubmit=function(e){e.preventDefault();message('');auth.signInWithEmailAndPassword($('email').value.trim(),$('mdp').value).catch(erreur);};
  $('oubli').onclick=function(){var m=$('email').value.trim();if(!m)return message('Tapez d’abord votre e-mail.');
    auth.sendPasswordResetEmail(m).then(function(){message('Si ce compte existe, un e-mail vient d’être envoyé (voir aussi les spams).');}).catch(erreur);};
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
