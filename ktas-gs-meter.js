// ==UserScript==
// @name         GeoFS KTAS / KGS Counters
// @namespace   geofs-addons
// @version      1
// @description  KTAS and ground speed drum counters above the airspeed gauge
// @author       Pilot 8055
// @match        https://www.geo-fs.com/*
// @match        https://beta.geo-fs.com/geofs.php*
// @grant        none
// @run-at       document-idle
// ==/UserScript==


(function(){
 if(window.__speedCounters)window.__speedCounters();
   var GAUGE="#geofs-ui-3dview > div:nth-of-type(3) > div:nth-of-type(21)"   // 21st div, breaks if the panel order changes
  const HOST='#geofs-ui-3dview'
 const SIZE=.32,KTAS_X=-.52,KGS_X=.53,UP=.4
     let GLASS=0.7
  const FPS=60
   const MS_TO_KT=1.943844,DIGITS=4,D=170,DW=32,DH=42
 var BEZEL=7
  function pickNum(){for(var i=0;i<arguments.length;i++){var a=arguments[i]
      if(typeof a=='number'&&isFinite(a))return a}
    return null}
   function getSpeeds(){var g=window.geofs
  var v=g&&g.animation&&g.animation.values||{}
      var inst=g&&g.aircraft&&g.aircraft.instance||{}
  var tas2=typeof inst.trueAirSpeed=='number'?inst.trueAirSpeed*MS_TO_KT:null
    return {tas:pickNum(v.ktas,tas2),gs:pickNum(v.groundSpeedKnt,inst.groundSpeedKnt)}}

  var css=document.createElement('style');css.textContent=`
    .sc-plate{--glass:0;position:fixed;width:${D}px;height:${D}px;box-sizing:border-box;border-radius:50%;transform-origin:0 0;pointer-events:none;user-select:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-family:Arial,Helvetica,sans-serif;color:#e9edf2;text-align:center;background:radial-gradient(circle at 50% 38%,rgba(70,77,87,calc(1 - var(--glass)*.78)),rgba(26,29,35,calc(1 - var(--glass)*.60)) 80%);box-shadow:0 3px 10px rgba(0,0,0,calc(.55 - var(--glass)*.55)),inset 0 4px 10px rgba(0,0,0,calc(.45 - var(--glass)*.10))}
    .sc-plate::before{content:'';position:absolute;left:14%;top:5%;width:72%;height:42%;border-radius:50%;pointer-events:none;background:linear-gradient(to bottom,rgba(255,255,255,calc(.16 + var(--glass)*.06)),rgba(255,255,255,0))}
    .sc-plate::after{content:'';position:absolute;inset:0;border-radius:50%;padding:${BEZEL}px;pointer-events:none;background:conic-gradient(from 200deg,rgba(168,175,186,calc(1 - var(--glass)*.40)),rgba(34,38,45,calc(1 - var(--glass)*.50)),
        rgba(214,220,229, calc(1 - var(--glass) * .36)),
          rgba(30,34,40, calc(1 - var(--glass) * .50)),
        rgba(168,175,186, calc(1 - var(--glass) * .40)));
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor; mask-composite: exclude;
      box-shadow:0 0 0 1px rgba(0,0,0,calc(.7 - var(--glass)*.35))}
    .sc-title{position:relative;font-size:15px;font-weight:bold;letter-spacing:1px;text-shadow:0 1px 2px #000}.sc-unit{position:relative;font-size:11px;letter-spacing:1px;color:#cfd5de;text-shadow:0 1px 2px #000}
    .sc-drums{position:relative;display:inline-flex;gap:2px;padding:3px;border-radius:4px;background:rgba(10,11,13,calc(1 - var(--glass)*.88));border:1px solid rgba(0,0,0,calc(1 - var(--glass)*.70));box-shadow:inset 0 0 6px rgba(0,0,0,calc(1 - var(--glass)*.70))}
    .sc-digit { position: relative; width: ${DW}px; height: ${DH}px; overflow: hidden; border-radius: 2px;
         background: rgba(20,22,26, calc(1 - var(--glass) * .92)); }
    .sc-digit::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(to bottom,rgba(0,0,0,calc(.75 - var(--glass)*.45)) 0%,rgba(0,0,0,0) 28%,rgba(0,0,0,0) 72%,rgba(0,0,0,calc(.75 - var(--glass)*.45)) 100%)}
    .sc-strip{position:absolute;left:0;top:0;width:100%;will-change:transform}
    .sc-strip div{height:${DH}px;line-height:${DH}px;text-align:center;font:bold 32px "Courier New",monospace;color:#fff;text-shadow:0 0 3px rgba(0,0,0,calc(.2 + var(--glass)*.6)),0 1px 2px rgba(0,0,0,.9)}
    .sc-screw{position:absolute;width:9px;height:9px;border-radius:50%;z-index:1;background:radial-gradient(circle at 35% 30%,#9aa1ac,#3a3f47 70%);box-shadow:0 0 0 1px #111;opacity:calc(1 - var(--glass)*.25)}
    .sc-screw::before{content:'+';position:absolute;inset:0;font:bold 9px/9px Arial;text-align:center;color:#1a1d22}.sc-na .sc-strip{opacity:.35}
  `;document.head.appendChild(css)

   function div(cls,txt){var d=document.createElement('div')
      d.className=cls;if(txt!==undefined)d.textContent=txt
    return d}

  function makePlate(name,offX){
      var node=div('sc-plate'),drums=div('sc-drums')
    var strips=[]
   for(var i=0;i<DIGITS;i++){var digit=div('sc-digit'),strip=div('sc-strip')
       for(var n=0;n<=10;n++)strip.appendChild(div('',String(n%10)))
     digit.appendChild(strip);drums.appendChild(digit);strips.push(strip)}
    node.appendChild(div('sc-title',name));node.appendChild(drums)
      node.appendChild(div('sc-unit','KNOTS'))
    ;[45,135,225,315].forEach(function(deg){var a=deg*Math.PI/180,r=D/2-14
        var s=div('sc-screw')
      s.style.left=(D/2+Math.cos(a)*r-4.5)+'px';s.style.top=(D/2+Math.sin(a)*r-4.5)+'px'
        node.appendChild(s)})

    function setVal(value){
        if(value===null){node.classList.add('sc-na');value=0}else node.classList.remove('sc-na')
      var v=Math.min(Math.max(value,0),Math.pow(10,DIGITS)-0.001)
       for(var i=0;i<DIGITS;i++){var x=v/Math.pow(10,i),whole=Math.floor(x),frac=x-whole,pos
          // only roll the higher drums near the end of the lower one
        if(i==0)pos=x
          else pos=whole+Math.max(0,(frac-.9)/.1)
        pos=((pos%10)+10)%10
      strips[DIGITS-1-i].style.transform='translateY('+(-pos*DH)+'px)'}}
    return {node:node,offX:offX,setVal:setVal}}

  var ktas=makePlate('KTAS',KTAS_X),kgs=makePlate('KGS',KGS_X)
   var plates=[ktas,kgs]
 let gauge=null,prevState='',prevBox='',lastT=-1,firstRun=true
    function fadeOf(el,stop){var o=1
  while(el&&el!==stop&&el!==document.documentElement){var cs=getComputedStyle(el)
       if(cs.display=='none'||cs.visibility=='hidden')return 0
     var n=parseFloat(cs.opacity);if(!isNaN(n))o=o*n
        el=el.parentElement}
    return o}

   // keeps the plates in the same layer as the gauges so menus cover them too
  function update(){
    if(!gauge||!gauge.isConnected)gauge=document.querySelector(GAUGE)
      var r=gauge&&gauge.getBoundingClientRect()
    var ok=gauge&&r.width>30&&r.height>30
   var host=ok?(gauge.closest(HOST)||document.body):null
     var fade=ok?fadeOf(gauge,host):0,z=ok?(parseInt(getComputedStyle(gauge).zIndex,10)||60):0
    var state=fade+'|'+z
    if(state!=prevState){prevState=state;prevBox=''
        for(var i=0;i<plates.length;i++){plates[i].node.style.display=fade>0?'':'none'
      plates[i].node.style.opacity=String(fade);plates[i].node.style.zIndex=String(z)}}
   if(fade<=0)return
    plates.forEach(function(p){if(p.node.parentNode!==host){host.appendChild(p.node);prevBox=''}})
      var cx=r.left+r.width/2,cy=r.top+r.height/2
    var box=cx.toFixed(1)+'|'+cy.toFixed(1)+'|'+r.width.toFixed(1)
   if(box==prevBox)return
    prevBox=box
     var size=r.width*SIZE,scale=size/D
    plates.forEach(function(p){var left=cx+p.offX*r.width-size/2
        var top=cy-UP*r.width-size/2
      p.node.style.transform='scale('+scale+')';p.node.style.left=left.toFixed(1)+'px'
        p.node.style.top=top.toFixed(1)+'px'
     var b=p.node.getBoundingClientRect(),dx=b.left-left,dy=b.top-top
      if(Math.abs(dx)>.5||Math.abs(dy)>.5){p.node.style.left=(left-dx).toFixed(1)+'px'
          p.node.style.top=(top-dy).toFixed(1)+'px'}})}

  var raf=0
    function loop(){var s=getSpeeds()
   ktas.setVal(s.tas);kgs.setVal(s.gs)
      var t=document.body.classList.contains('geofs-transparentUI')?GLASS:0
    if(t!==lastT){lastT=t
        plates.forEach(function(p){p.node.style.setProperty('--glass',String(t))})}
  update();firstRun=false
      raf=requestAnimationFrame(loop)}
 loop()

   window.__speedCounters=function(){cancelAnimationFrame(raf)
    plates.forEach(function(p){p.node.remove()});css.remove()
      delete window.__speedCounters}
})();
