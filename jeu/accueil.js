'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calme=matchMedia('(prefers-reduced-motion: reduce)'), g=window.gsap, doux=()=>g&&!calme.matches;
const ici=document.currentScript.src, fr=document.documentElement.lang==='fr';
const vu=(e,f,seuil=.35)=>{if(!('IntersectionObserver' in window))return f();const o=new IntersectionObserver(l=>{if(l.some(x=>x.isIntersecting)){o.disconnect();f()}},{threshold:seuil});o.observe(e)};

/* Les sons du jeu, dans un seul fichier. Rien n'est chargé tant qu'on ne les demande pas. [début, durée, impact] en ms. */
const SONS={atout:[[40,360,6],[440,360,6],[840,360,6],[1240,360,6]],coupe:[[1640,430,112],[2110,430,112]],grand:[[30062,1080,300]],glisse:[[18680,148,0],[18868,162,0],[19248,170,0]],petite:[[21502,300,6],[21842,300,6],[22182,300,6]],roi:[[26422,760,190]],rassemble:[[24952,450,330]]};
let ctx,tampon,donne;
const sources=new Set(), son=$('#son');
async function allumer(){
  ctx??=new (window.AudioContext||window.webkitAudioContext)();
  await ctx.resume();
  tampon??=await ctx.decodeAudioData(await (await fetch(new URL('sons.m4a',ici))).arrayBuffer());
}
/* `dans` : quand l'impact doit s'entendre, en ms. */
function jouer(nom,dans=0,volume=.8){
  if(!tampon||son.getAttribute('aria-pressed')!=='true')return;
  const [d,duree,impact]=SONS[nom][Math.random()*SONS[nom].length|0], s=ctx.createBufferSource(), v=ctx.createGain();
  s.buffer=tampon; v.gain.value=volume; s.connect(v).connect(ctx.destination);
  sources.add(s);s.onended=()=>sources.delete(s);
  s.start(ctx.currentTime+Math.max(0,dans-impact)/1000,d/1000,duree/1000);
}
son.hidden=false;
son.addEventListener('click',async()=>{
  const oui=son.getAttribute('aria-pressed')!=='true';
  son.setAttribute('aria-pressed',oui);
  if(!oui){sources.forEach(s=>s.stop());return}   // le geste commencé va au bout, sans bruit
  try{await allumer()}catch{son.setAttribute('aria-pressed','false');son.lastElementChild.textContent=fr?'Son indisponible':'Sound unavailable';return}
  if(son.getAttribute('aria-pressed')!=='true')return;
  const attente=window.ramasser?.()??0;if(attente)jouer('rassemble',300,.6);
  clearTimeout(donne);donne=setTimeout(()=>{
    const fins=window.distribuer?.(60)??[];
    if(fins.length)fins.forEach((t,i)=>jouer(i===5?'grand':'atout',t,i===5?1:.55)); else jouer('atout');
  },attente);
});

/* L'affiche : une lettre se prend et se repose. */
$$('#scene .l').forEach((l,i)=>l.addEventListener('click',()=>{const t=window.claquer?.(i)??-1;if(t>0){jouer('atout',t);navigator.vibrate?.([0,t,12])}}));

/* Le dernier pli : le silence, puis la carte tombe sur le valet de la photo. La 3D (der.js) se charge quand on approche ; sans elle, on coupe d'une photo à l'autre. */
{
  const der=$('#der'), avant=$('#der .avant'), apres=$('#der .apres'), abattre=$('#abattre'), revoir=$('#revoir');
  const gl=()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch{return false}};
  if(doux()&&'IntersectionObserver' in window&&gl()){
    let scene=null, fini=false, attente;
    der.classList.add('vif');abattre.hidden=revoir.hidden=false;apres.inert=true;
    const impact=()=>{
      const garde=document.activeElement===abattre;
      der.classList.add('tombe');avant.inert=true;apres.inert=false;if(garde)revoir.focus({preventScroll:true});
      g.fromTo([apres.querySelector('img'),scene?.toile].filter(Boolean),{y:12,rotation:-.3,scale:1.04},{y:0,rotation:0,scale:1,duration:.6,ease:'elastic.out(1,.4)',clearProps:'transform'});if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.(14);
    };
    const tomber=()=>{if(fini)return;fini=true;clearTimeout(attente);garde.disconnect();if(scene)jouer('grand',1000*scene.abattre(impact));else{impact();jouer('grand')}};
    const garde=new IntersectionObserver(([e])=>{clearTimeout(attente);if(e.isIntersecting)attente=setTimeout(tomber,3600)},{threshold:.7});
    garde.observe(avant.querySelector('.vue'));
    abattre.addEventListener('click',tomber);avant.querySelector('.vue').addEventListener('click',tomber);
    revoir.addEventListener('click',()=>{fini=false;der.classList.remove('tombe');avant.inert=false;apres.inert=true;abattre.focus({preventScroll:true});scene?.reprendre();garde.observe(avant.querySelector('.vue'))});
    const proche=new IntersectionObserver(async([e])=>{
      if(!e.isIntersecting)return;proche.disconnect();
      try{const m=await import('./der.js'), s=await m.scene(der,matchMedia('(max-width:700px)').matches?'telephone':'large',new URL('cartes/',ici).href);if(fini)s.toile.remove();else scene=s}
      catch(err){console.warn('Carte 3D indisponible',err)}
    },{rootMargin:'900px'});
    proche.observe(der);
  }
}

/* Le troisième décompte : un total, une rature, un total, une rature, et le bon. */
if(doux()){
  const [a,b,c]=$('.decompte').children, barre=()=>({'--barre':1,duration:.22,ease:'power2.in'});
  g.set([a,b],{'--barre':0});g.set([a,b,c],{autoAlpha:0});
  vu($('.decompte'),()=>g.timeline().to(a,{autoAlpha:1,duration:.2}).to(a,barre(),'+=.7').to(b,{autoAlpha:1,duration:.2},'+=.25').to(b,barre(),'+=.8').fromTo(c,{y:-10},{y:0,autoAlpha:1,duration:.34,ease:'power3.out'},'+=.4'),1);
}

/* Un pli à finir. Les cartes permises et les points viennent de la page, comparés au moteur du jeu par site/controle.mjs. */
{
  const coups=JSON.parse($('#coups').textContent), dit=$('#coup-dit'), suite=$('#suite'), pli=$('.pli'), main=$('.main5'), toi=pli.querySelector('.toi');
  const places=['droite','face','gauche'], boutons=[...main.children], image=(i,c)=>{i.src=new URL(`cartes/signature-${c.id}.svg`,ici);i.alt=c.nom};
  const d=[[90,0],[0,-90],[-90,0]];
  let n=0;
  const arrivee=()=>{
    if(!doux())return;
    places.forEach((p,i)=>g.fromTo(pli.querySelector('.'+p+' img'),{xPercent:d[i][0],yPercent:d[i][1],rotation:i%2?-14:14,autoAlpha:0},{xPercent:0,yPercent:0,rotation:0,autoAlpha:1,duration:.42,ease:'power3.out',delay:.16*i,overwrite:true}));
    g.fromTo(boutons.map(b=>b.firstElementChild),{yPercent:45,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:.36,ease:'power3.out',stagger:.04,delay:.45,overwrite:true,clearProps:'transform'});
    places.forEach((_,i)=>jouer('petite',160*i+120,.5));
  };
  const poser=i=>{
    const c=coups[n=i];
    c.pli.forEach((x,k)=>image(pli.querySelector('.'+places[k]+' img'),x));
    boutons.forEach((b,k)=>{b.disabled=false;b.classList.remove('jouee');b.dataset.c=c.main[k].id;image(b.firstElementChild,c.main[k])});
    toi.hidden=true;suite.hidden=true;dit.textContent=c.consigne;
  };
  main.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const c=coups[n], x=c.main[boutons.indexOf(b)];
    dit.textContent=x.dit;
    if(!x.permise){if(doux())g.fromTo(b.firstElementChild,{rotation:0},{keyframes:{rotation:[0,-4,3,-1.5,0]},duration:.32,ease:'none',clearProps:'transform'});jouer('petite',0,.4);return}
    const de=b.getBoundingClientRect(), im=toi.querySelector('img');
    image(im,x);toi.hidden=false;b.classList.add('jouee');boutons.forEach(o=>{o.disabled=true});
    if(doux()){const a=toi.getBoundingClientRect();g.fromTo(im,{x:de.x+de.width/2-a.x-a.width/2,y:de.y+de.height/2-a.y-a.height/2,scale:1.12},{x:0,y:0,scale:1,duration:.3,ease:'power2.in',onComplete:()=>g.fromTo(places.map(p=>pli.querySelector('.'+p+' img')),{y:0},{y:-4,duration:.09,yoyo:true,repeat:1,stagger:.02})})}
    jouer(x.coupe?'coupe':'atout',300,x.coupe?1:.7);
    suite.textContent=n+1<coups.length?suite.dataset.suite:suite.dataset.encore;suite.hidden=false;suite.focus({preventScroll:true});
  });
  suite.addEventListener('click',()=>{poser((n+1)%coups.length);arrivee();boutons[0].focus({preventScroll:true})});
  poser(0);
  if(doux()){g.set([...pli.querySelectorAll('img'),...boutons.map(b=>b.firstElementChild)],{autoAlpha:0});vu(pli,()=>{g.set(toi.querySelector('img'),{autoAlpha:1});arrivee()},.4)}
}

/* Le code passe d'un regard à l'autre, chiffre après chiffre. */
if(doux()){
  const chiffres=$$('#code b'), question=$('.regards figcaption');
  g.set(chiffres,{autoAlpha:0});g.set(question,{autoAlpha:0});
  vu($('.regards'),()=>{
    const large=innerWidth*.5;
    g.timeline().to(question,{autoAlpha:1,duration:.5,ease:'power2.out'})
      .fromTo(chiffres,{x:-large,rotation:-24},{x:0,rotation:0,duration:.75,ease:'power2.out',stagger:{each:.13,from:'end'}},'+=.35')
      .to(chiffres,{autoAlpha:1,duration:.04,stagger:{each:.13,from:'end'}},'<');
  },.45);
}

/* Le roi et la dame d'atout : deux cartes à retourner, dans l'ordre qu'on veut. */
{
  const deux=$('.deux'), dit=$('#rebelote-dit'), jeux=$('.jeux'), cartes=[...deux.children];
  const mots=fr?['Touche les deux cartes.','« Belote. »','« Rebelote. » Vingt points.']:['Tap both cards.','“Belote.”','“Rebelote.” Twenty points.'];
  const noms=fr?{signature:'Signature, ton premier jeu de cartes.',biface:'Biface, après trois donnes.'}:{signature:'Signature, your first deck.',biface:'Biface, after three deals.'};
  let jeu='signature';
  deux.classList.add('vif');jeux.hidden=false;cartes.forEach(c=>{c.disabled=false});dit.textContent=mots[0];
  deux.addEventListener('click',e=>{
    const c=e.target.closest('button');if(!c)return;
    c.classList.toggle('face');const n=deux.querySelectorAll('.face').length;
    dit.textContent=mots[n];jouer(n===2?'roi':'glisse');
  });
  jeux.addEventListener('click',e=>{
    const c=e.target.closest('button');if(!c||c.dataset.jeu===jeu)return;
    jeu=c.dataset.jeu;jeux.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===c));
    cartes.forEach(b=>{const [dos,face]=b.querySelectorAll('img');dos.src=new URL(`cartes/${jeu}-dos.svg`,ici);face.src=new URL(`cartes/${jeu}-${b.dataset.c}.svg`,ici);b.classList.add('face')});
    jouer('glisse');dit.textContent=noms[jeu];
  });
}

/* Les écrans : un éventail que l'on tire, puis un agrandissement. */
{
  const bande=$('.bande'), vues=[...bande.children], zoom=$('#zoom'), grand=$('#grand'), n=vues.length;
  let i0=0;
  const legende=()=>{const a=vues[i0];$('#rang').textContent=`${i0+1} / ${n}`;$('.legende h3').textContent=a.dataset.titre;$('.legende .mot').textContent=a.dataset.mot};
  function eventail(pas,anime=true){
    i0=(i0+pas+n)%n;
    vues.forEach((a,i)=>{
      const d=(i-i0+n+2)%n-2, p={xPercent:d*31,yPercent:Math.abs(d)*3,rotation:d*9,scale:1-Math.abs(d)*.07};
      a.classList.add('pose');a.tabIndex=d?-1:0;
      d?a.removeAttribute('aria-current'):a.setAttribute('aria-current','true');
      if(!g){a.style.zIndex=3-Math.abs(d);a.style.transform=`translate(${p.xPercent}%,${p.yPercent}%) rotate(${p.rotation}deg) scale(${p.scale})`;return}
      g.killTweensOf(a);
      if(!anime||calme.matches)g.set(a,{...p,zIndex:3-Math.abs(d)});else{g.to(a,{...p,duration:.5,ease:'power3.out'});g.set(a,{zIndex:3-Math.abs(d),delay:.12})}
    });
    legende();
  }
  const agrandir=i=>{i0=(i+n)%n;grand.src=vues[i0].href;grand.alt=vues[i0].firstElementChild.alt;$('#zoom p').textContent=vues[i0].dataset.mot;eventail(0,false)};
  $('.legende').hidden=false;eventail(0,false);
  const boutons=(racine,f)=>{racine.querySelector('.avant').addEventListener('click',()=>f(-1));racine.querySelector('.apres').addEventListener('click',()=>f(1));
    racine.addEventListener('keydown',e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(s){e.preventDefault();f(s)}})};
  boutons($('#ecrans'),s=>{eventail(s);jouer('glisse',0,.5);if(bande.contains(document.activeElement))vues[i0].focus({preventScroll:true})});
  boutons(zoom,s=>agrandir(i0+s));
  let p0,tire=false;
  bande.addEventListener('dragstart',e=>e.preventDefault());
  bande.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.button){tire=false;p0={x:e.clientX,y:e.clientY,l:vues[i0].offsetWidth}}});
  bande.addEventListener('pointermove',e=>{
    if(!p0||!e.buttons)return;const dx=e.clientX-p0.x;
    if(!tire){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-p0.y)*1.2)return;tire=true;bande.setPointerCapture(e.pointerId);bande.classList.add('tire')}
    p0.dx=dx;if(doux()){const t=Math.max(-1,Math.min(1,dx/p0.l));g.set(vues[i0],{xPercent:t*70,rotation:t*8,yPercent:-Math.abs(t)*2})}
  });
  const fin=e=>{if(!p0)return;const dx=p0.dx||0,l=p0.l;p0=null;if(!tire)return;bande.classList.remove('tire');const s=e.type==='pointerup'&&Math.abs(dx)>l*.18?-Math.sign(dx):0;eventail(s);if(s)jouer('glisse',0,.5)};
  for(const e of ['pointerup','pointercancel'])bande.addEventListener(e,fin);
  bande.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();if(tire&&e.detail)return;
    const i=vues.indexOf(e.target.closest('a'));if(i<0)return;
    if(i!==i0)return eventail((i-i0+n+2)%n-2);
    if(!zoom.showModal)return void(location.href=vues[i].href);
    agrandir(i);zoom.showModal();
  });
  zoom.addEventListener('click',e=>{if(e.target===zoom)zoom.close()});
}
