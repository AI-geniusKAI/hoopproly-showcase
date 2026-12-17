'use strict';
(() => {
  const $ = sel => document.querySelector(sel);
  const all = sel => [...document.querySelectorAll(sel)];
  const menu = $('#menu'), nav = $('#navigation');
  const links = all('nav a');
  const sections = links.map(a=>$(a.hash));
  const hideMenu = () => { menu.setAttribute('aria-expanded','false'); nav.classList.remove('open'); };
  menu.addEventListener('click',event=>{
    if(menu.getAttribute('aria-expanded')==='true') return hideMenu();
    menu.setAttribute('aria-expanded','true');
    nav.classList.add('open');
    if(event.detail===0) links[0]?.focus({preventScroll:true});
  });
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) hideMenu()});
  const trackReading = () => {
    const y = Math.max($('#header').offsetHeight+10,innerHeight*.26);
    let active = sections.reduce((a,n,i) => n.getBoundingClientRect().top<=y ? i : a,0);
    if(innerHeight + scrollY >= document.documentElement.scrollHeight-4) active=3;
    links.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  };
  window.addEventListener('scroll',trackReading,{passive:true});
  window.addEventListener('resize',trackReading);
  trackReading();

  const orbit=$('#orbit'), player=$('#player'), slider=$('#turn'), run=$('#run'), expand=$('#expand');
  const film=$('#demo'), cinema=$('#cinema');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Pixel centres measured from the angle marker in each of the 390 exported frames.
  // Easing near the ends means playback time is not proportional to the camera angle.
  const centres=[740,741,741,741,742,742,742,743,743,744,745,745,746,747,748,749,750,752,753,754,756,757,759,760,762,764,766,768,770,772,774,776,778,781,783,786,788,791,794,796,799,802,805,808,811,814,816,819,822,825,828,831,834,836,839,842,845,848,851,853,856,859,862,865,868,870,873,876,879,882,885,888,890,893,896,899,902,905,908,910,913,916,919,922,925,927,930,933,936,939,942,944,947,950,953,956,959,962,964,967,970,973,976,979,982,984,987,990,993,996,999,1001,1004,1007,1010,1013,1016,1018,1021,1024,1027,1030,1033,1036,1038,1041,1044,1047,1050,1053,1056,1058,1061,1064,1067,1070,1073,1075,1078,1081,1084,1087,1090,1092,1095,1098,1101,1104,1107,1110,1112,1115,1118,1121,1124,1127,1130,1132,1135,1138,1141,1144,1147,1149,1152,1155,1158,1161,1164,1166,1169,1172,1175,1178,1181,1184,1186,1189,1192,1195,1198,1201,1204,1206,1209,1212,1215,1218,1221,1223,1226,1229,1232,1235,1238,1240,1243,1246,1249,1252,1255,1258,1260,1263,1266,1269,1272,1275,1278,1280,1283,1286,1289,1292,1295,1297,1300,1303,1306,1309,1312,1314,1317,1320,1323,1326,1329,1332,1334,1337,1340,1343,1346,1349,1352,1354,1357,1360,1363,1366,1369,1371,1374,1377,1380,1383,1386,1388,1391,1394,1397,1400,1403,1406,1408,1411,1414,1417,1420,1423,1426,1428,1431,1434,1437,1440,1443,1445,1448,1451,1454,1457,1460,1462,1465,1468,1471,1474,1477,1480,1482,1485,1488,1491,1494,1497,1499,1502,1505,1508,1511,1514,1517,1519,1522,1525,1528,1531,1534,1536,1539,1542,1545,1548,1551,1554,1556,1559,1562,1565,1568,1571,1574,1576,1579,1582,1585,1588,1591,1593,1596,1599,1602,1605,1608,1610,1613,1616,1619,1622,1625,1628,1630,1633,1636,1639,1642,1645,1648,1650,1653,1656,1659,1662,1665,1667,1670,1673,1676,1679,1682,1684,1687,1690,1693,1695,1698,1700,1703,1705,1707,1709,1711,1713,1715,1717,1719,1721,1722,1724,1725,1727,1728,1729,1731,1732,1733,1734,1735,1736,1736,1737,1738,1738,1739,1739,1739,1740,1740,1740];
  const angleAt=i=>(centres[Math.max(0,Math.min(389,i))]-740)*.36;
  const frameFor=deg=>{
    const x=740+deg/.36;
    let l=0,h=389;
    while(l<h){let m=(l+h)>>1; if(centres[m]<x) l=m+1; else h=m;}
    if(deg>=360) return 389;
    return l>0 && x-centres[l-1] < centres[l]-x ? l-1:l;
  };
  let frame=317, wanted=!reduced.matches, inView=true, drag=null, pending=null, scheduled=0, anim=0;
  const presets=all('[data-angle]');
  const setReadout=i=>{
    frame=Math.min(389,Math.max(0,i));
    let a=Math.round(angleAt(frame));
    slider.value=a;
    slider.setAttribute('aria-valuetext',a+' degrees');
    presets.forEach(b=>b.classList.toggle('selected',orbit.paused && (+b.dataset.angle===a%360)));
  };
  const showState=()=>{
    run.classList.toggle('playing',!orbit.paused);
    run.title=orbit.paused?'Play orbit':'Pause orbit';run.setAttribute('aria-label',run.title);
    setReadout(frame);
  };
  const sync=()=>{
    if(orbit.paused) return;
    setReadout(Math.floor(orbit.currentTime*30+.001));
    anim=requestAnimationFrame(sync);
  };
  const playIfNeeded=()=>{
    if(wanted && (inView || player.classList.contains('large')) && !document.hidden && !cinema.open && !drag){
      if(orbit.paused) orbit.play().catch(e=>{if(e.name!=='AbortError'){wanted=false;showState();}});
    }else orbit.pause();
  };
  function pause(){wanted=false;orbit.pause();showState()}
  function toggle(){wanted=orbit.paused;playIfNeeded()}
  const seekFrame=i=>{
    pause();
    setReadout(i);
    pending=frame;
    if(scheduled)return;
    scheduled=requestAnimationFrame(()=>{
      scheduled=0;
      if(orbit.readyState && pending!==null){orbit.currentTime=(pending+.35)/30; pending=null;}
    });
  };
  const seek=deg=>seekFrame(frameFor(Math.min(360,Math.max(0,deg))));
  orbit.addEventListener('play',()=>{cancelAnimationFrame(anim);showState();sync()});
  orbit.addEventListener('pause',()=>{cancelAnimationFrame(anim);showState()});
  orbit.addEventListener('loadedmetadata',()=>{
    if(pending!==null){orbit.currentTime=(pending+.35)/30;pending=null}
    else if(orbit.paused&&!orbit.currentTime)orbit.currentTime=(317+.35)/30;
  });
  orbit.addEventListener('seeked',()=>{if(!drag&&orbit.paused&&pending===null)setReadout(Math.floor(orbit.currentTime*30+.001))});
  const normalise=deg=>(deg%360+360)%360;
  const moveTo=x=>{
    if(!drag)return;
    const {rect,angle,start,bar}=drag;
    const diff=x-start;
    if(Math.abs(diff)>3)drag.moved=true;
    if(bar)seek(((x-rect.left)*1920/rect.width-740)*.36);
    else if(drag.moved)seek(normalise(angle+diff*360/rect.width));
  };
  slider.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    e.preventDefault();slider.focus({preventScroll:true});
    const rect=slider.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
    drag={rect,angle:angleAt(frame),start:e.clientX,moved:false,bar:y>.9&&x>.36&&x<.93,playing:!orbit.paused};
    orbit.pause();
    slider.setPointerCapture(e.pointerId);
    if(drag.bar)moveTo(e.clientX);
  });
  slider.addEventListener('pointermove',e=>{if(drag && e.isPrimary)moveTo(e.clientX)});
  function release(e){
    if(!drag||!e.isPrimary)return;
    const old=drag;drag=null;
    if(e.type==='pointercancel'){wanted=old.playing}
    else if(!old.bar&&!old.moved)wanted=!old.playing;
    else wanted=false;
    setReadout(frame);playIfNeeded();
  }
  slider.addEventListener('pointerup',release);
  slider.addEventListener('pointercancel',release);
  slider.addEventListener('input',()=>{if(!drag)seek(+slider.value)});
  slider.addEventListener('keydown',e=>{
    const moves={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageUp:15,PageDown:-15};
    if(e.key in moves){e.preventDefault();seekFrame((frame+moves[e.key]+390)%390)}
    if(e.key==='Home'||e.key==='End'){e.preventDefault();seek(e.key==='Home'?0:360)}
    if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}
  });
  run.addEventListener('click',toggle);
  presets.forEach(b=>b.addEventListener('click',()=>seek(+b.dataset.angle)));
  $('#side').addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    seek(90);
    slider.focus({preventScroll:true});
    $('#visual').scrollIntoView({block:'center'});
  });
  const outsidePlayer=all('.skip, #header, .intro, #figure-caption, main > .section, footer');
  const large=on=>{
    player.classList.toggle('large',on);
    outsidePlayer.forEach(el=>{el.inert=on});
    expand.title=on?'Exit full screen':'Full screen';expand.setAttribute('aria-label',expand.title);
    if(!on)expand.focus({preventScroll:true});
    playIfNeeded();
  };
  expand.addEventListener('click',async()=>{
    if(player.classList.contains('large')){
      if(document.fullscreenElement){await document.exitFullscreen().catch(()=>{});}
      large(false);return;
    }
    large(true);
    if(player.requestFullscreen)try{await player.requestFullscreen()}catch{/* CSS expansion is available offline. */}
  });
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&player.classList.contains('large'))large(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(nav.classList.contains('open')){hideMenu();menu.focus()}
      if(player.classList.contains('large')&&!document.fullscreenElement)large(false);
    }
  });
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
    inView=entries[0].isIntersecting;playIfNeeded();
  },{threshold:0}).observe(player);
  document.addEventListener('visibilitychange',playIfNeeded);
  reduced.addEventListener?.('change',e=>{if(e.matches)pause()});
  orbit.controls=false;orbit.muted=true;
  player.classList.add('enhanced');
  showState();
  if(orbit.readyState&&orbit.paused&&!orbit.currentTime)orbit.currentTime=(317+.35)/30;
  playIfNeeded();

  const chapters=all('[data-time]');
  let returnTo=null;
  let cue=null;
  film.addEventListener('loadedmetadata',()=>{
    if(cue!==null){film.currentTime=cue;cue=null}
  });
  function jump(t,still=false){
    if(still)film.pause();
    if(!film.readyState){
      cue=t;
      if(still){film.preload='auto';film.load()}
    }else{
      cue=null;film.currentTime=t;
    }
    if(!still)film.play().catch(()=>{});
  }
  all('[data-film]').forEach(a=>a.addEventListener('click',event=>{
    if(!cinema.showModal||event.ctrlKey||event.metaKey||event.shiftKey)return;
    event.preventDefault();
    returnTo=a;orbit.pause();cinema.showModal();cinema.scrollTop=0;
    jump(+a.dataset.film,a.hasAttribute('data-still'));
  }));
  chapters.forEach(b=>b.addEventListener('click',()=>{jump(+b.dataset.time);cinema.scrollTop=0}));
  film.addEventListener('timeupdate',()=>{
    const active=film.currentTime<5?0:film.currentTime<19?1:2;
    chapters.forEach((b,i)=>i===active?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  });
  $('#close').addEventListener('click',()=>cinema.close());
  cinema.addEventListener('click',e=>{if(e.target===cinema&& !cinema.matches(':hover'))cinema.close()});
  cinema.addEventListener('close',()=>{film.pause();cinema.querySelector('details').open=false;returnTo?.focus({preventScroll:true});playIfNeeded()});
})();
