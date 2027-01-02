/* Shared AR session: ground finding, points that stay put, and plain errors. */
import * as T from './three.min.js';
/* A point held by an anchor when the phone gives one, or by its first position. Keeps the last good spot while tracking is lost. */
export class Spot{constructor(p){this.p=p;this.anchor=null}update(frame,space){if(this.anchor){let q=null;try{q=frame.getPose(this.anchor.anchorSpace,space)}catch(e){}if(q){const a=q.transform.position;this.p=[a.x,a.y,a.z]}}return this.p}drop(){this.dead=true;try{this.anchor?.delete()}catch(e){}this.anchor=null}}
export const level=m=>m[5]>.94; /* within about 20 degrees of flat */
export async function support(){if(!navigator.xr)return'This browser can\'t do AR. Open this page in Chrome on your S25+.';try{return await navigator.xr.isSessionSupported('immersive-ar')?'':'This device can\'t do AR in the browser.'}catch(e){return'AR is blocked on this page.'}}
export class AR{
 constructor(overlay){this.o=overlay;const r=this.r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.xr.enabled=true;r.xr.setReferenceSpaceType('local');this.scene=new T.Scene();this.cam=new T.PerspectiveCamera();
  this.ret=new T.Group();for(const[a,b,c]of[[.10,.13,0xffffff],[.13,.145,0x000000],[0,.015,0xffffff]]){const m=new T.Mesh(new T.RingGeometry(a,b,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,depthTest:false}));m.renderOrder=9;this.ret.add(m)}this.ret.visible=false;this.scene.add(this.ret);this.hit=null;this.want=null;this.finding=true;this.onframe=()=>{};this.onend=()=>{}}
 async start(){const s=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test','dom-overlay'],optionalFeatures:['anchors'],domOverlay:{root:this.o}});this.s=s;s.addEventListener('end',()=>{this.r.setAnimationLoop(null);const w=this.want;this.s=this.hit=this.want=null;w?.(null);this.ret.visible=false;this.src?.cancel?.();this.src=null;this.onend()});
  try{await this.r.xr.setSession(s);this.space=this.r.xr.getReferenceSpace();this.src=await s.requestHitTestSource({space:await s.requestReferenceSpace('viewer')})}catch(e){await s.end().catch(()=>{});throw e}this.r.setAnimationLoop((t,f)=>{if(f)this.tick(f)})}
 tick(f){this.hit=null;if(this.finding&&this.src)for(const h of f.getHitTestResults(this.src)){const q=h.getPose(this.space);if(q&&level(q.transform.matrix)){const a=q.transform.position;this.hit={h,p:[a.x,a.y,a.z]};break}}this.ret.visible=!!this.hit;if(this.hit)this.ret.position.set(...this.hit.p);
  if(this.want&&!this.hit){const w=this.want;this.want=null;w(null)}if(this.want&&this.hit){const ok=this.want,sp=new Spot(this.hit.p);this.want=null;if(this.hit.h.createAnchor)this.hit.h.createAnchor().then(a=>{if(sp.dead)a.delete();else sp.anchor=a}).catch(()=>{});ok(sp)}this.onframe(f,this.space);this.r.render(this.scene,this.cam)}
 mark(){return this.hit&&!this.want?new Promise(ok=>{this.want=ok}):null}
 eye(){const p=new T.Vector3();this.r.xr.getCamera().getWorldPosition(p);return p}
 stop(){return this.s?.end()}}
export const why=e=>e?.name==='NotAllowedError'?'The camera wasn\'t allowed, so AR can\'t start.':e?.name==='NotSupportedError'?'This phone\'s browser is missing something AR needs. Update Chrome and Google Play Services for AR.':'AR didn\'t start: '+(e?.message||e);
export function label(text,size=.5){const c=document.createElement('canvas'),g=c.getContext('2d'),F='700 72px system-ui,sans-serif';g.font=F;c.width=Math.ceil(g.measureText(text).width)+56;c.height=112;g.font=F;g.fillStyle='#0c0c0dd9';g.beginPath();g.roundRect(0,0,c.width,112,26);g.fill();g.fillStyle='#fff';g.textBaseline='middle';g.fillText(text,28,60);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false}));s.scale.set(size*c.width/112,size,1);s.renderOrder=8;return s}
export const clear=g=>{g.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});g.clear()};
export const offline=()=>{if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})};
export{T};
