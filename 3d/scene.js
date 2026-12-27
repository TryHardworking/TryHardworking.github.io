import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.183.2/build/three.module.js';
const viewer=document.querySelector('#viewer'), degrees=document.querySelector('#degrees');
const scene=new THREE.Scene();
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.25; viewer.append(renderer.domElement);
const camera=new THREE.PerspectiveCamera(28,1,.1,100); camera.position.set(0,1.65,7.1);
scene.add(new THREE.HemisphereLight(0xdde8ff,0x192019,2.5)); const key=new THREE.DirectionalLight(0xffe8c7,4);key.position.set(-3,5,4);scene.add(key);const rim=new THREE.DirectionalLight(0xb8d8ff,3);rim.position.set(4,3,-4);scene.add(rim);
const man=new THREE.Group();scene.add(man); const skin=new THREE.MeshStandardMaterial({color:0xc98063,roughness:.72}); const skinLight=new THREE.MeshStandardMaterial({color:0xd99979,roughness:.68}); const shirt=new THREE.MeshStandardMaterial({color:0x202426,roughness:.62}); const denim=new THREE.MeshStandardMaterial({color:0x303b46,roughness:.8}); const hair=new THREE.MeshStandardMaterial({color:0x211b1a,roughness:.9}); const white=new THREE.MeshStandardMaterial({color:0xf3eee3,roughness:.3}); const dark=new THREE.MeshStandardMaterial({color:0x161719,roughness:.35});
function mesh(g,m,p,sc=[1,1,1],parent=man){const x=new THREE.Mesh(g,m);x.position.set(...p);x.scale.set(...sc);parent.add(x);return x} function sphere(m,p,sc){return mesh(new THREE.SphereGeometry(1,32,24),m,p,sc)} function limb(m,a,b,r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),x=mesh(new THREE.CapsuleGeometry(r,d.length(),8,20),m,A.clone().addScaledVector(d,.5).toArray());x.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return x}
// pedestal and body
mesh(new THREE.CylinderGeometry(1.35,1.45,.18,64),new THREE.MeshStandardMaterial({color:0x2d3529,roughness:.5}),[0,.08,0]);mesh(new THREE.TorusGeometry(1.18,.018,8,64),new THREE.MeshBasicMaterial({color:0xc9efa9}),[0,.18,0]).rotation.x=-Math.PI/2;
limb(denim,[-.28,.24,0],[-.27,1.05,0],.22);limb(denim,[.28,.24,0],[.27,1.05,0],.22);sphere(denim,[0,1.12,0],[.62,.52,.38]);
// jacket torso, shoulders and arms
sphere(shirt,[0,1.78,0],[.98,1.02,.52]);limb(shirt,[-.73,2.15,0],[-1.03,1.26,.03],.22);limb(shirt,[.73,2.15,0],[1.03,1.26,.03],.22);limb(skin,[-1.03,1.25,.03],[-1.02,.98,.05],.13);limb(skin,[1.03,1.25,.03],[1.02,.98,.05],.13);
// neck and head
limb(skin,[0,2.18,0],[0,2.63,0],.27);sphere(skinLight,[0,3.28,.02],[.68,.78,.59]);
// ears, nose, cheek and chin
for(const x of[-1,1]){sphere(skinLight,[x*.68,3.3,.02],[.13,.2,.09]);sphere(skinLight,[x*.3,3.05,.53],[.16,.1,.07]);sphere(dark,[x*.245,3.45,.55],[.095,.12,.045]);sphere(white,[x*.245,3.47,.59],[.045,.058,.018]);sphere(dark,[x*.245,3.47,.61],[.017,.022,.01]);}
limb(skinLight,[0,3.35,.56],[0,3.18,.7],.11);sphere(skinLight,[0,2.98,.54],[.24,.15,.13]);limb(dark,[-.14,2.82,.57],[.14,2.82,.57],.035);
// hairstyle mass and curls
sphere(hair,[0,3.82,-.02],[.72,.48,.62]);for(let i=0;i<13;i++){const a=-1.1+i*.18; sphere(hair,[Math.sin(a)*.59,3.68+Math.cos(a)*.22,.18+Math.cos(a)*.18],[.16,.3,.16]);}sphere(hair,[-.3,3.98,.25],[.38,.24,.3]);
// actual portrait crop as a face reference, recessed behind facial geometry
const tex=new THREE.TextureLoader().load('../assets/images/portrait-hero.webp');tex.colorSpace=THREE.SRGBColorSpace;const faceMat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.42,depthWrite:false});const face=mesh(new THREE.PlaneGeometry(.72,.92),faceMat,[0,3.32,.595]);face.rotation.x=-.06;
// clothing details
const collar=new THREE.MeshStandardMaterial({color:0xd9ddd1,roughness:.5});limb(collar,[-.04,2.35,.35],[0,2.75,.48],.08);limb(collar,[.04,2.35,.35],[0,2.75,.48],.08);mesh(new THREE.BoxGeometry(.18,.38,.05),dark,[0,2.17,.52]);
let angle=-.18,target=angle,tilt=.03,targetTilt=tilt,zoom=1,targetZoom=1,drag=null;function resize(){const w=viewer.clientWidth,h=viewer.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(viewer);resize();
function rotate(){man.rotation.y=angle;man.rotation.x=tilt;camera.position.z=7.1/zoom;degrees.textContent=`${Math.round((((angle+.18)*180/Math.PI)%360+360)%360)}°`}
viewer.onpointerdown=e=>{viewer.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY}};viewer.onpointermove=e=>{if(!drag)return;target+=(e.clientX-drag.x)*.012;targetTilt=THREE.MathUtils.clamp(targetTilt-(e.clientY-drag.y)*.004,-.18,.25);drag={x:e.clientX,y:e.clientY}};viewer.onpointerup=()=>drag=null;viewer.onwheel=e=>{e.preventDefault();targetZoom=THREE.MathUtils.clamp(targetZoom*(e.deltaY>0?.92:1.08),.72,1.35)},{passive:false};
document.querySelector('#flip').onclick=()=>target+=Math.PI;document.querySelector('#reset').onclick=()=>{target=-.18;targetTilt=.03;targetZoom=1};document.querySelector('#zoom-in').onclick=()=>targetZoom=THREE.MathUtils.clamp(targetZoom*1.15,.72,1.35);document.querySelector('#zoom-out').onclick=()=>targetZoom=THREE.MathUtils.clamp(targetZoom/1.15,.72,1.35);viewer.onkeydown=e=>{if(e.key==='ArrowLeft')target-=.2;if(e.key==='ArrowRight')target+=.2;if(e.key==='ArrowUp')targetTilt+=.1;if(e.key==='ArrowDown')targetTilt-=.1;if(e.key==='+'||e.key==='=')targetZoom*=1.15;if(e.key==='-')targetZoom/=1.15};
function loop(){angle+=(target-angle)*.12;tilt+=(targetTilt-tilt)*.12;zoom+=(targetZoom-zoom)*.12;rotate();renderer.render(scene,camera);requestAnimationFrame(loop)}loop();
