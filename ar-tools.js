/* Tape measure and photo sheet for the crane page. */
import{T,label,clear}from'./ar-core.js';
const V=T.Vector3;
/* two points on real things, joined by a line with its length. Ends are Spots, so they stay put. */
export class Tape{constructor(text){this.text=text;this.g=new T.Group();this.marks=[];this.first=null;this.live=this.make();this.live.g.visible=false}
 make(){const g=new T.Group(),l=new T.Line(new T.BufferGeometry().setFromPoints([new V,new V]),new T.LineBasicMaterial({color:0xffffff,depthTest:false})),d=[0,1].map(()=>new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshBasicMaterial({color:0xffffff,depthTest:false})));l.frustumCulled=false;for(const x of[l,...d])x.renderOrder=7;g.add(l,...d);this.g.add(g);return{g,l,d,txt:'',s:null}}
 draw(m,a,b,e){const p=m.l.geometry.attributes.position;p.setXYZ(0,...a);p.setXYZ(1,...b);p.needsUpdate=true;const A=new V(...a),B=new V(...b),c=A.clone().lerp(B,.5),t=this.text(A.distanceTo(B)),size=x=>Math.max(.15,x.distanceTo(e));m.d.forEach((x,i)=>{const q=i?B:A;x.position.copy(q);x.scale.setScalar(size(q)*.006)});if(t!==m.txt){m.txt=t;if(m.s){m.g.remove(m.s);m.s.material.map.dispose();m.s.material.dispose()}m.s=label(t,1);m.s.userData.w=m.s.scale.x;m.g.add(m.s)}const z=size(c);m.s.position.copy(c);m.s.scale.set(m.s.userData.w*z*.045,z*.045,1)}
 frame(f,sp,hit,eye,on){if(this.first)this.first.update(f,sp);for(const m of this.marks){m.a.update(f,sp);m.b.update(f,sp);this.draw(m,m.a.p,m.b.p,eye)}const v=on&&!!this.first&&!!hit;this.live.g.visible=v;if(v)this.draw(this.live,this.first.p,hit.p,eye)}
 add(s){if(!this.first){this.first=s;return}const m=this.make();m.a=this.first;m.b=s;this.first=null;this.marks.push(m);if(this.marks.length>6)this.gone(this.marks.shift())}
 gone(m){m.a.drop();m.b.drop();clear(m.g);this.g.remove(m.g)}
 undo(){if(this.first)this.stop();else if(this.marks.length)this.gone(this.marks.pop())}
 stop(){this.first?.drop();this.first=null;this.live.g.visible=false}
 wipe(){this.stop();for(const m of this.marks)this.gone(m);this.marks=[]}}
/* the picture, with Ask Claude, Save and Close. words() gives the text that goes with it, stop() ends AR if sharing needs that. */
export class Photo{constructor(box,name,words,stop){Object.assign(this,{box,name,words,stop});const d=document.createElement('div'),b=(t,f,c)=>{const x=document.createElement('button');x.textContent=t;x.onclick=f;if(c)x.className=c;return x},r=document.createElement('div'),w=document.createElement('div');this.el=d;d.className='sheet';d.hidden=true;this.pic=new Image();this.pic.alt='Photo with the AR drawing in place';this.p=document.createElement('p');this.p.className='dim';r.className='seg';r.append(b('Ask Claude',()=>this.ask(),'go'),b('Save',()=>this.save()),b('Close',()=>{d.hidden=true}));w.append(this.p,r);d.append(this.pic,w);box.append(d)}
 show(blob){if(this.url)URL.revokeObjectURL(this.url);this.b=blob;this.text=this.words();this.pic.src=this.url=URL.createObjectURL(blob);this.p.textContent='Ask Claude opens your share list. Pick Claude there.';this.el.hidden=false}
 async ask(){try{await navigator.share({files:[new File([this.b],this.name,{type:'image/jpeg'})],text:this.text})}catch(e){if(e.name==='AbortError')return;this.p.textContent=await this.stop()?'Chrome can\'t share while AR is open, so I closed it. Tap Ask Claude again.':'Sharing didn\'t work. Save it and attach it in Claude.'}}
 save(){const a=document.createElement('a');a.href=this.url;a.download=this.name;a.click();this.p.textContent='Saved to your Downloads.'}}
