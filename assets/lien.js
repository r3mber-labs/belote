// Pages /t/ (table) et /a/ (ami) : lecture du fragment, affichage et copie du code, en français ou en anglais selon le navigateur. Sans réseau.
(function(g){
  var T=/^(\d{6})\.[0-9a-z]{1,8}\.[A-Za-z0-9_-]{22}$/;
  var A8=/^([A-HJKMNP-Z2-9]{4})-?([A-HJKMNP-Z2-9]{4})$/i, A10=/^([0-9A-HJKMNP-TV-Z]{5})-?([0-9A-HJKMNP-TV-Z]{5})$/i;
  function table(h){var m=T.exec(h);return m?{code:m[1],texte:m[1].slice(0,3)+' '+m[1].slice(3)}:null;}
  function ami(h){var m=A8.exec(h)||A10.exec(h);if(!m)return null;var a=m[1].toUpperCase(),b=m[2].toUpperCase();return{code:a+b,texte:a+'-'+b};}
  function langue(){
    var en=!/^fr\b/i.test(navigator.language||'fr');
    if(en){
      document.documentElement.lang='en';
      document.querySelectorAll('[data-en]').forEach(function(e){e.textContent=e.dataset.en;});
      document.querySelectorAll('[data-en-href]').forEach(function(e){e.href=e.dataset.enHref;});
      document.querySelectorAll('[data-en-label]').forEach(function(e){e.setAttribute('aria-label',e.dataset.enLabel);});
    }
    return en;
  }
  function init(type){
    var en=langue(), dit=function(fr,an){return en?an:fr;};
    var lire=type==='t'?table:ami, $=function(i){return document.getElementById(i);}, r=null;
    function rendu(){
      r=lire((location.hash||'').slice(1));
      $('bloc').hidden=!r; $('vide').hidden=!!r; $('statut').textContent='';
      if(r){$('code').textContent=r.texte; $('copier').textContent=dit('Copier le code','Copy the code');}
    }
    $('copier').addEventListener('click',function(){
      var b=this, dire=function(t){b.textContent=t==='ok'?dit('Code copié','Code copied'):dit('Sélectionne le code pour le copier','Select the code to copy it'); $('statut').textContent=t==='ok'?dit('Code copié','Code copied'):dit('Copie impossible : sélectionne le code pour le copier','Couldn’t copy: select the code to copy it');};
      (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(r.code):Promise.reject()).then(function(){dire('ok');},function(){dire('non');});
    });
    addEventListener('hashchange',rendu); rendu();
    if(r&&$('magasin')&&/iPhone|iPad|iPod/.test(navigator.userAgent+(navigator.maxTouchPoints>1?navigator.platform.replace('MacIntel','iPad'):''))&&history.state!=='vu'){history.replaceState('vu',''); location.href=$('magasin').href;}
  }
  var api={table:table,ami:ami,init:init};
  if(typeof document!=='undefined'&&document.currentScript&&document.currentScript.dataset.page)init(document.currentScript.dataset.page);
  if(typeof module!=='undefined')module.exports=api; else g.ENTAMELien=api;
})(this);
