/* Real-time 3D smartphone hero — Three.js + GSAP ScrollTrigger */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function initHero(canvas){
  const stage = canvas.parentElement;
  const fallback = stage.querySelector(".stage-fallback");
  const mobile = window.innerWidth < 760;
  let renderer;
  try{
    renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:"high-performance"});
  }catch(e){ canvas.style.display="none"; return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, mobile?1.6:2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
  camera.position.set(0, .4, 11.4);

  /* lighting */
  scene.add(new THREE.AmbientLight(0xffffff, .55));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(5, 7, 6); key.castShadow = true;
  key.shadow.mapSize.set(1024,1024); scene.add(key);
  const rimA = new THREE.PointLight(0x8b5cf6, 60, 30); rimA.position.set(-6,3,-3); scene.add(rimA);
  const rimB = new THREE.PointLight(0xd4af37, 42, 30); rimB.position.set(6,-2,-2); scene.add(rimB);
  const fill = new THREE.PointLight(0x7dd3fc, 18, 26); fill.position.set(0,-4,6); scene.add(fill);

  const accentColor = () =>
    new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--accent").trim()||"#8b5cf6");
  const accent2Color = () =>
    new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--accent2").trim()||"#d4af37");

  /* phone */
  const phone = new THREE.Group();
  const W=2.85, H=6.05, D=.34;
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color:0x191430, metalness:.85, roughness:.28, clearcoat:1, clearcoatRoughness:.18});
  const body = new THREE.Mesh(new RoundedBoxGeometry(W,H,D,6,.34), bodyMat);
  body.castShadow = true; phone.add(body);

  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(W+.07,H+.07,D-.1,6,.38),
    new THREE.MeshPhysicalMaterial({color:0xc9a227, metalness:1, roughness:.22}));
  frame.position.z = -.045; phone.add(frame);

  const loader = new THREE.TextureLoader();
  const screenFiles=["assets/02-keyboard-english.jpg","assets/03-keyboard-urdu.jpg","assets/04-themes.jpg","assets/05-translation.jpg"];
  const textures=screenFiles.map((f,i)=>loader.load(f,t=>{
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    if(i===0&&fallback)fallback.style.display="none";
  }));
  const tex=textures[0];
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(W-.24,H-.24),
    new THREE.MeshBasicMaterial({map:tex}));
  screen.position.z = D/2 + .012; phone.add(screen);

  /* glass sheen */
  const sheen = new THREE.Mesh(
    new THREE.PlaneGeometry(W-.24,H-.24),
    new THREE.MeshPhysicalMaterial({transparent:true, opacity:.14, roughness:.05, metalness:0,
      color:0xffffff, clearcoat:1}));
  sheen.position.z = D/2 + .02; phone.add(sheen);

  /* punch-hole camera + side buttons */
  const cam = new THREE.Mesh(new THREE.CircleGeometry(.055,24),
    new THREE.MeshBasicMaterial({color:0x05040c}));
  cam.position.set(0,H/2-.34,D/2+.03); phone.add(cam);
  [[.9,.62],[-.1,.95]].forEach(([y,len])=>{
    const b=new THREE.Mesh(new RoundedBoxGeometry(.07,len,.16,3,.03),
      new THREE.MeshPhysicalMaterial({color:0xc9a227,metalness:1,roughness:.3}));
    b.position.set(W/2+.03,y,0); phone.add(b);
  });
  const camModule=new THREE.Mesh(new RoundedBoxGeometry(.92,.92,.09,4,.22),
    new THREE.MeshPhysicalMaterial({color:0x241d47,metalness:.9,roughness:.25,clearcoat:1}));
  camModule.position.set(-.78,H/2-.85,-D/2-.035);phone.add(camModule);
  [[-.98,2.42],[-.58,2.42],[-.78,2.02]].forEach(([x,y])=>{
    const lens=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.07,28),
      new THREE.MeshPhysicalMaterial({color:0x0a0820,metalness:.6,roughness:.12,clearcoat:1}));
    lens.rotation.x=Math.PI/2;lens.position.set(x,y,-D/2-.09);phone.add(lens);
    const glass=new THREE.Mesh(new THREE.CircleGeometry(.09,24),
      new THREE.MeshBasicMaterial({color:0x35507a}));
    glass.position.set(x,y,-D/2-.13);glass.rotation.y=Math.PI;phone.add(glass);
  });
  phone.rotation.set(.06,-.42,0);
  scene.add(phone);

  /* floating glass keycaps and orbs */
  const floaters=new THREE.Group();
  const keyGeo=new RoundedBoxGeometry(.52,.52,.14,4,.13);
  [[-3.1,1.9,-.6,"Q"],[3.15,1.35,-.9,"V"],[-2.85,-1.7,-1.2,"128"],[2.95,-2.05,-.4,"★"],[-3.35,.1,-1.6,"Urdu"],[3.4,-.35,-1.5,"Aa"]].forEach(([x,y,z],i)=>{
    const m=new THREE.Mesh(keyGeo,new THREE.MeshPhysicalMaterial({
      color:i%2?accent2Color():accentColor(),metalness:.35,roughness:.18,clearcoat:1,
      transparent:true,opacity:.88}));
    m.position.set(x,y,z);m.rotation.set(.3*i,.45*i,.12*i);
    m.userData={y,phase:i*1.37,speed:.55+i*.09};
    floaters.add(m);
  });
  for(let i=0;i<(mobile?7:13);i++){
    const orb=new THREE.Mesh(new THREE.SphereGeometry(.07+Math.random()*.11,20,20),
      new THREE.MeshPhysicalMaterial({color:i%2?accentColor():accent2Color(),metalness:.2,roughness:.1,clearcoat:1,transparent:true,opacity:.85}));
    orb.position.set((Math.random()-.5)*8.4,(Math.random()-.5)*6.4,-1.8+Math.random()*1.6);
    orb.userData={y:orb.position.y,phase:Math.random()*6.28,speed:.7+Math.random()*.7};
    floaters.add(orb);
  }
  scene.add(floaters);

  /* glowing rings */
  const rings = new THREE.Group();
  [[3.55,.016,1.15,.2],[4.25,.012,-.9,.55],[4.95,.009,1.9,-.3]].forEach(([r,tube,rx,rz],i)=>{
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r,tube,12,140),
      new THREE.MeshBasicMaterial({color:i%2?accent2Color():accentColor(), transparent:true, opacity:.55}));
    ring.rotation.set(rx,0,rz); ring.userData.speed=(i%2?-.14:.11);
    rings.add(ring);
  });
  rings.position.z=-1.1; scene.add(rings);

  /* particles */
  const count = mobile?260:650;
  const pos = new Float32Array(count*3);
  for(let i=0;i<count;i++){
    pos[i*3]=(Math.random()-.5)*15; pos[i*3+1]=(Math.random()-.5)*10; pos[i*3+2]=-3+Math.random()*4;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos,3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color:0xcdbcf5, size:.045, transparent:true, opacity:.75, depthWrite:false}));
  scene.add(particles);

  /* soft floor shadow */
  const shadowTex = (()=>{const c=document.createElement("canvas");c.width=c.height=256;
    const g=c.getContext("2d");const gr=g.createRadialGradient(128,128,8,128,128,128);
    gr.addColorStop(0,"rgba(0,0,0,.5)");gr.addColorStop(1,"rgba(0,0,0,0)");
    g.fillStyle=gr;g.fillRect(0,0,256,256);return new THREE.CanvasTexture(c);})();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.5,2.6),
    new THREE.MeshBasicMaterial({map:shadowTex, transparent:true, depthWrite:false}));
  floor.position.set(0,-3.55,-.6); scene.add(floor);

  /* accent changes recolour the scene */
  new MutationObserver(()=>{
    rimA.color.copy(accentColor()); rimB.color.copy(accent2Color());
    rings.children.forEach((r,i)=>r.material.color.copy(i%2?accent2Color():accentColor()));
  }).observe(document.documentElement,{attributes:true,attributeFilter:["style","data-accent","data-mode"]});

  /* sizing */
  function resize(){
    const w=stage.clientWidth, h=stage.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h; camera.updateProjectionMatrix();
  }
  resize(); window.addEventListener("resize",resize);

  /* pointer tilt */
  let tx=0, ty=0;
  if(window.matchMedia("(pointer:fine)").matches){
    stage.addEventListener("pointermove",e=>{
      const r=stage.getBoundingClientRect();
      tx=((e.clientX-r.left)/r.width-.5)*.55;
      ty=((e.clientY-r.top)/r.height-.5)*.34;
    });
    stage.addEventListener("pointerleave",()=>{tx=0;ty=0;});
  }

  /* cinematic scroll (GSAP ScrollTrigger when available) */
  const scrollState={p:0};
  if(window.gsap && window.ScrollTrigger){
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.to(scrollState,{p:1,ease:"none",
      scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:.6}});
    window.gsap.utils.toArray("[data-parallax]").forEach(el=>{
      window.gsap.to(el,{y:parseFloat(el.dataset.parallax)||-40,ease:"none",
        scrollTrigger:{trigger:el,start:"top bottom",end:"bottom top",scrub:.8}});
    });
  }

  let visible=true;
  new IntersectionObserver(es=>{visible=es[0].isIntersecting;}).observe(stage);

  const clock=new THREE.Clock();
  (function animate(){
    requestAnimationFrame(animate);
    if(!visible)return;
    const t=clock.getElapsedTime(), p=scrollState.p;
    phone.position.y=Math.sin(t*1.15)*.17 + p*1.15;
    phone.position.x=p*1.5;
    const targetY=-.42 + Math.sin(t*.45)*.16 + tx + p*4.55;
    const targetX=.06 + ty - p*.35;
    phone.rotation.y += (targetY-phone.rotation.y)*.055;
    phone.rotation.x += (targetX-phone.rotation.x)*.055;
    const s=1 - p*.22 + Math.sin(t*1.15)*.008;
    phone.scale.setScalar(s);
    camera.position.z=11.4 - Math.sin(Math.min(p,1)*Math.PI)*2.1;
    camera.position.y=.4 + p*.7;
    camera.lookAt(0,0,0);
    const screenIndex=Math.floor(t/4.2)%textures.length;
    if(screen.material.map!==textures[screenIndex]){screen.material.map=textures[screenIndex];screen.material.needsUpdate=true;}
    floaters.children.forEach(f=>{
      f.position.y=f.userData.y+Math.sin(t*f.userData.speed+f.userData.phase)*.22;
      f.rotation.y+=.006;f.rotation.x+=.003;
    });
    floaters.position.x=p*-1.1;floaters.rotation.y=p*.35;
    rings.children.forEach(r=>{r.rotation.z+=r.userData.speed*.016;});
    rings.rotation.y=t*.05;
    particles.rotation.y=t*.018;
    particles.position.y=Math.sin(t*.3)*.18;
    floor.material.opacity=.85-Math.sin(t*1.15)*.12;
    floor.scale.setScalar(1-p*.18);
    renderer.render(scene,camera);
  })();
}
