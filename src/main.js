import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#18265f');
scene.fog = new THREE.FogExp2('#18265f', 0.012);
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(13.8, 12.2, 18.5);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
host.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.enablePan = false;
controls.minDistance = 16;
controls.maxDistance = 32;
controls.minPolarAngle = 0.42;
controls.maxPolarAngle = 1.34;
controls.target.set(0, 4.4, 0);
controls.autoRotate = true;
controls.autoRotateSpeed = 0.38;

scene.add(new THREE.HemisphereLight(0xbacbff, 0x30324a, 2.2));
const moon = new THREE.DirectionalLight(0xdbe5ff, 3.1);
moon.position.set(-8, 15, 8);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
moon.shadow.camera.left = -15; moon.shadow.camera.right = 15; moon.shadow.camera.top = 15; moon.shadow.camera.bottom = -15;
scene.add(moon);
const warm = new THREE.PointLight(0xffbd66, 95, 18, 2);
warm.position.set(-1.1, 4, -.3); scene.add(warm);
const treeGlow = new THREE.PointLight(0xffd789, 65, 14, 2);
treeGlow.position.set(2.4, 4.8, 1); scene.add(treeGlow);

const gold = new THREE.MeshStandardMaterial({ color: '#bb8738', metalness: .83, roughness: .25 });
const paleGold = new THREE.MeshStandardMaterial({ color: '#f5d27c', metalness: .76, roughness: .22, emissive: '#a66a1c', emissiveIntensity: .23 });
const snow = new THREE.MeshStandardMaterial({ color: '#dce8ff', roughness: .91 });
const snowShade = new THREE.MeshStandardMaterial({ color: '#aabde8', roughness: .9 });
const darkGreen = new THREE.MeshStandardMaterial({ color: '#123b32', roughness: .84 });
const treeGreen = new THREE.MeshStandardMaterial({ color: '#0b4935', roughness: .7 });
const bark = new THREE.MeshStandardMaterial({ color: '#4e2a1f', roughness: .86 });
const wood = new THREE.MeshStandardMaterial({ color: '#713d28', roughness: .78 });
const glass = new THREE.MeshPhysicalMaterial({ color: '#d7e7ff', roughness: .08, metalness: .05, transmission: .12, thickness: .8, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, clearcoatRoughness: .06 });

const root = new THREE.Group(); scene.add(root);
const buildParts = [];
function part(parent, geometry, material, pos, scale, options = {}) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...pos); if (scale) mesh.scale.set(...scale);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  mesh.castShadow = options.castShadow ?? true; mesh.receiveShadow = options.receiveShadow ?? true;
  parent.add(mesh); if (options.build !== false) buildParts.push({ mesh, y: mesh.position.y, delay: options.delay ?? 0 });
  return mesh;
}
function cylinder(parent, rt, rb, h, material, pos, radial=12, opts={}) { return part(parent, new THREE.CylinderGeometry(rt, rb, h, radial), material, pos, null, opts); }
function box(parent, dims, material, pos, opts={}) { return part(parent, new THREE.BoxGeometry(...dims), material, pos, null, opts); }
function sphere(parent, radius, material, pos, scale, opts={}) { return part(parent, new THREE.SphereGeometry(radius, 16, 12), material, pos, scale, opts); }

// The stepped, illuminated brass plinth.
cylinder(root, 7.35, 7.55, .46, new THREE.MeshStandardMaterial({ color:'#352326', metalness:.72, roughness:.32 }), [0,0,0], 96, {delay:0});
cylinder(root, 7.32, 7.34, .19, gold, [0,.27,0], 96, {delay:0});
cylinder(root, 7.14, 7.26, .22, new THREE.MeshStandardMaterial({ color:'#f1eadb', roughness:.86 }), [0,.46,0], 96, {delay:.2});
for (const [r,y,t] of [[7.48,.12,.035],[7.47,.34,.045],[7.28,.56,.035]]) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r,t,8,128), paleGold); ring.rotation.x = Math.PI/2; ring.position.y=y; root.add(ring);
}
const snowDisk = cylinder(root, 7.08, 7.16, .16, snow, [0,.64,0], 96, {delay:.25});
// Soft raised snow banks around the rim.
for (let i=0;i<42;i++) {
  const a=i/42*Math.PI*2, r=6.55+Math.sin(i*12.8)*.12;
  sphere(root, .39+(i%3)*.035, i%4===0?snowShade:snow, [Math.cos(a)*r,.75,Math.sin(a)*r], [1.25,.42,.92], {delay:.45+i*.012});
}
// Brass studs around the base.
for (let i=0;i<84;i++) { const a=i/84*Math.PI*2; sphere(root,.055,paleGold,[Math.cos(a)*7.5,.04,Math.sin(a)*7.5],[1,1,1],{build:false}); }

// Oval frozen pond with a ring of dark stones.
const pondMat = new THREE.MeshStandardMaterial({ color:'#496fb9', metalness:.2, roughness:.28, emissive:'#182e68', emissiveIntensity:.2 });
const pond = cylinder(root, 1.65, 1.65, .045, pondMat, [-3.35,.77,-1.15], 48, {delay:.8}); pond.scale.z=.66;
for(let i=0;i<22;i++) { const a=i/22*Math.PI*2; const m=cylinder(root,.15,.17,.14,new THREE.MeshStandardMaterial({color:'#34466f',roughness:.8}),[-3.35+Math.cos(a)*1.75,.83,-1.15+Math.sin(a)*1.14],6,{delay:.84+i*.008}); m.rotation.y=a; }

// Stone path leading from the cabin to the tree.
for(let i=0;i<10;i++) {
  const z=2.6+i*.43, x=-.3+Math.sin(i*.42)*.48;
  const stone=cylinder(root,.22,.26,.13,snowShade,[x,.78,z],6,{delay:1+i*.045}); stone.rotation.y=i*.3; stone.scale.set(1.1,1,.82);
}

// Cozy log cabin, roof, chimney and glowing windows.
const cabin = new THREE.Group(); root.add(cabin); cabin.position.set(-2.1,.78,-2.7);
box(cabin,[3.15,1.55,2.55],bark,[0,.82,0],{delay:1.35});
for(let j=0;j<5;j++) {
  const y=.18+j*.3;
  cylinder(cabin,.105,.105,3.38,wood,[0,y,-1.28],8,{rotation:[0,0,Math.PI/2],delay:1.4+j*.025});
  cylinder(cabin,.105,.105,2.72,wood,[0,y,1.3],8,{rotation:[0,0,Math.PI/2],delay:1.4+j*.025});
}
const roofMat = new THREE.MeshStandardMaterial({color:'#e4edff',roughness:.82});
const roof = part(cabin,new THREE.ConeGeometry(2.45,.92,4),roofMat,[0,2.03,0],[1,.8,.77],{rotation:[0,Math.PI/4,0],delay:1.65});
box(cabin,[.48,.74,.48],bark,[-.92,2.48,-.45],{delay:1.75});
for(const x of [-.82,.82]) {
  const w=new THREE.MeshStandardMaterial({color:'#ffd98e',emissive:'#ffad48',emissiveIntensity:2.2,roughness:.25});
  box(cabin,[.58,.48,.07],w,[x,.85,1.31],{delay:1.8});
  box(cabin,[.68,.07,.09],wood,[x,.85,1.37],{delay:1.82});
  box(cabin,[.07,.56,.09],wood,[x,.85,1.37],{delay:1.82});
}
box(cabin,[.55,.96,.12],wood,[0,.64,1.34],{delay:1.85});
// Warm string lights under the roof eaves.
const bulbMat = new THREE.MeshStandardMaterial({color:'#ffe6a4',emissive:'#ffbb55',emissiveIntensity:2.4});
for(let i=0;i<13;i++) { const x=-1.42+i*.237; sphere(cabin,.055,bulbMat,[x,1.58,1.38],[1,1,1],{delay:1.9+i*.015}); }

// Main Christmas tree: layered fir boughs, spiral garland, ornaments, star.
const tree = new THREE.Group(); root.add(tree); tree.position.set(2.25,.76,.25);
cylinder(tree,.24,.32,.55,bark,[0,.28,0],10,{delay:2.05});
const tiers=[{y:.8,r:1.6,h:1.48},{y:1.62,r:1.32,h:1.38},{y:2.38,r:1.03,h:1.26},{y:3.04,r:.75,h:1.12},{y:3.61,r:.49,h:.98}];
for(const [ti,t] of tiers.entries()) {
  const c=cylinder(tree,.025,t.r,t.h,ti%2?darkGreen:treeGreen,[0,t.y,0],12,{delay:2.1+ti*.09}); c.position.y=t.y;
  // Snow caps catch the blue moonlight.
  const cap=cylinder(tree,.015,t.r*.92,.12,snow,[0,t.y+t.h*.49,0],12,{delay:2.15+ti*.09});
}
const garlandMat=new THREE.MeshStandardMaterial({color:'#ba2940',emissive:'#671020',emissiveIntensity:.25,roughness:.35});
const points=[];
for(let i=0;i<=240;i++) { const f=i/240, y=.52+f*3.92, r=1.63*(1-f*.88); const a=f*Math.PI*2*5.4; points.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r)); }
const garland=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),240,.035,6,false),garlandMat); tree.add(garland);
const ornamentColors=['#f5d078','#d7434f','#e9ecff','#4c9f89'];
const ornaments=ornamentColors.map(c=>new THREE.MeshStandardMaterial({color:c,metalness:.42,roughness:.23,emissive:c,emissiveIntensity:.18}));
for(let i=0;i<36;i++) { const f=(i+.35)/36, y=.65+f*3.62, r=1.62*(1-f*.88), a=f*Math.PI*2*5.4+.28; sphere(tree,.105,ornaments[i%ornaments.length],[Math.cos(a)*r,y,Math.sin(a)*r],[1,1,1],{delay:2.5+i*.025}); }
const starMat=new THREE.MeshStandardMaterial({color:'#ffe9a3',emissive:'#ffbf48',emissiveIntensity:3,metalness:.18,roughness:.2});
const star=part(tree,new THREE.OctahedronGeometry(.3,0),starMat,[0,4.53,0],null,{delay:3.15});
const starLight=new THREE.PointLight('#ffd16f',38,8,2); starLight.position.set(2.25,5.2,.25); scene.add(starLight);

// Tiny evergreen forest around the village.
function makeFir(x,z,s,delay) {
  const g=new THREE.Group(); root.add(g); g.position.set(x,.72,z); g.scale.setScalar(s);
  cylinder(g,.14,.18,.5,bark,[0,.25,0],7,{delay});
  for(let j=0;j<3;j++) {
    const h=1.05-j*.08, r=.78-j*.17, y=.7+j*.65;
    cylinder(g,.025,r,h,j===1?treeGreen:darkGreen,[0,y,0],9,{delay:delay+.08+j*.045});
    cylinder(g,.015,r*.86,.095,snow,[0,y+h*.48,0],9,{delay:delay+.11+j*.04});
  }
  for(let i=0;i<3;i++) { const a=i*2.2; const mat=bulbMat; sphere(g,.045,mat,[Math.cos(a)*.48,1.1+i*.27,Math.sin(a)*.48],[1,1,1],{delay:delay+.3+i*.04}); }
  return g;
}
const forest=[[-5.5,-3.8,.9],[-4.7,-4.6,.73],[-6,-1.8,.72],[-5.8,1,.92],[-4.3,4.5,.82],[-2.8,5.35,.68],[-.7,5.55,.8],[1.5,5.2,.68],[3.7,4.8,.86],[5.4,3.8,.9],[5.7,1.4,.72],[5.6,-1.4,.92],[4.9,-3.5,.77],[3.7,-4.5,.65]];
forest.forEach(([x,z,s],i)=>makeFir(x,z,s,3.3+i*.06));

// Lamp posts and benches.
function lamp(x,z,delay) {
  cylinder(root,.045,.07,1.55,new THREE.MeshStandardMaterial({color:'#202536',metalness:.6,roughness:.42}),[x,1.48,z],8,{delay});
  cylinder(root,.2,.19,.34,new THREE.MeshStandardMaterial({color:'#171c2b',metalness:.5,roughness:.4}),[x,2.36,z],8,{delay:delay+.05});
  sphere(root,.15,new THREE.MeshStandardMaterial({color:'#fff0be',emissive:'#ffd47a',emissiveIntensity:3}),[x,2.61,z],[1,1,1],{delay:delay+.08});
  const light=new THREE.PointLight('#ffd792',13,4,2); light.position.set(x,2.65,z); scene.add(light);
}
lamp(-.5,-3.5,4.2); lamp(4.4,-1.9,4.3); lamp(-4.8,.3,4.4); lamp(1.15,3.1,4.5);
// A friendly snowman by the frozen pond.
sphere(root,.38,snow,[-4.15,.99,-.1],[1,1,1],{delay:4.65});
sphere(root,.25,snow,[-4.15,1.57,-.1],[1,1,1],{delay:4.72});
const coal=new THREE.MeshStandardMaterial({color:'#232536',roughness:.4});
sphere(root,.035,coal,[-4.24,1.64,.12],[1,1,1],{delay:4.78}); sphere(root,.035,coal,[-4.06,1.64,.12],[1,1,1],{delay:4.78});
const nose=part(root,new THREE.ConeGeometry(.07,.38,8),new THREE.MeshStandardMaterial({color:'#df713e'}),[-4.15,1.53,.28],null,{delay:4.82}); nose.rotation.x=Math.PI/2;
// Small wooden market stall.
box(root,[1.15,.9,.85],wood,[4.35,.98,1.6],{delay:4.9});
const stallRoof=part(root,new THREE.ConeGeometry(1.02,.48,4),roofMat,[4.35,1.72,1.6],[1,.75,.62],{rotation:[0,Math.PI/4,0],delay:5});

// Glass hemisphere and fine gold lip. It reveals the village while catching highlights.
const domeGroup=new THREE.Group(); scene.add(domeGroup);
const dome=new THREE.Mesh(new THREE.SphereGeometry(7.22,72,48,0,Math.PI*2,0,Math.PI/2),glass);
dome.position.y=.65; dome.castShadow=false; dome.receiveShadow=false; dome.renderOrder=3; domeGroup.add(dome);
const rim=new THREE.Mesh(new THREE.TorusGeometry(7.22,.045,12,144),paleGold); rim.rotation.x=Math.PI/2; rim.position.y=.66; domeGroup.add(rim);
// A soft, slender highlight arc on the front-left of the globe.
const glintMat=new THREE.MeshBasicMaterial({color:'#e5eeff',transparent:true,opacity:.32});
const arcPoints=[]; for(let i=0;i<=36;i++){const a=-1.1+i/36*.85;arcPoints.push(new THREE.Vector3(Math.sin(a)*7.19, .67+Math.cos(a)*7.19, 0));}
const arc=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPoints),48,.025,5,false),glintMat); arc.position.z=1.5; domeGroup.add(arc);

// Falling snow stays inside the dome and drifts gently across the foreground.
const count=850, positions=new Float32Array(count*3), velocities=new Float32Array(count);
for(let i=0;i<count;i++){const r=Math.sqrt(Math.random())*6.85,a=Math.random()*Math.PI*2;positions[i*3]=Math.cos(a)*r;positions[i*3+1]=Math.random()*9+.8;positions[i*3+2]=Math.sin(a)*r;velocities[i]=.35+Math.random()*.8;}
const snowGeo=new THREE.BufferGeometry(); snowGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
const snowField=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:'#f4f7ff',size:.055,transparent:true,opacity:.82,depthWrite:false,sizeAttenuation:true})); scene.add(snowField);

// Repeated sparkle lights along the tree and cabin blink softly.
let start=performance.now(); let snowOn=true, spinning=true, assembled=false;
function setBuild(progress) {
  for(const item of buildParts){const p=THREE.MathUtils.clamp((progress-item.delay)/.42,0,1); item.mesh.scale.y=(item.mesh.userData.baseYScale??item.mesh.scale.y)*Math.max(.001,p); if(item.mesh.userData.baseYScale===undefined)item.mesh.userData.baseYScale=item.mesh.scale.y; item.mesh.position.y=item.y-(1-p)*.75;}
}
// Store original scales before the progressive assembly begins.
for(const item of buildParts) item.mesh.userData.baseYScale=item.mesh.scale.y;
function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.x=13.8*(w<600?.92:1);camera.position.z=18.5*(w<600?1.06:1);camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(host); resize();
function animate(now){requestAnimationFrame(animate);const t=(now-start)/1000; const progress=Math.min(1,t/6.3);setBuild(progress*6.3);
  if(t>6.7&&!assembled){assembled=true;document.querySelector('#intro').classList.add('done');}
  if(spinning) root.rotation.y=Math.sin(t*.12)*.035;
  tree.rotation.y=Math.sin(t*.24)*.025; star.rotation.y=t*.34; star.rotation.z=Math.sin(t*.7)*.08;
  warm.intensity=88+Math.sin(t*2.1)*7; treeGlow.intensity=58+Math.sin(t*2.7)*9;
  for(let i=0;i<count;i++){let y=positions[i*3+1]; y-=velocities[i]*.016; if(y<.72)y=9.7; positions[i*3+1]=y; positions[i*3]+=Math.sin(t*.35+i)*.0018;}
  snowGeo.attributes.position.needsUpdate=true; snowField.visible=snowOn;
  controls.autoRotate=spinning&&!controls.isDragging; controls.update(); renderer.render(scene,camera);
}
requestAnimationFrame(animate);
document.querySelector('#snow-toggle').addEventListener('click',e=>{snowOn=!snowOn;e.currentTarget.setAttribute('aria-label',snowOn?'Pause snowfall':'Resume snowfall');e.currentTarget.style.opacity=snowOn?'1':'.5';});
document.querySelector('#spin-toggle').addEventListener('click',e=>{spinning=!spinning;e.currentTarget.setAttribute('aria-label',spinning?'Pause rotation':'Resume rotation');e.currentTarget.style.opacity=spinning?'1':'.5';});
document.querySelector('#restart').addEventListener('click',()=>{start=performance.now();document.querySelector('#intro').classList.remove('done');assembled=false;});
