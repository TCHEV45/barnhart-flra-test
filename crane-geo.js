/* Crane footprint numbers and maths. Inches. Origin is centre pin, x = toward the front of the carrier, y = toward its right side. */
export const IN=0.0254,PADS=['RF','LF','RR','LR'],PADN={RF:'Right front',LF:'Left front',RR:'Right rear',LR:'Left rear'};
/* LTM 1095-5.1: Liebherr brochure p.16, operator manual p.33 */
export const CRANES={'ltm1095-5.1':{name:'Liebherr LTM 1095-5.1',src:'Liebherr brochure page 16 and operator manual page 33',
 padX:{RF:178,LF:168,RR:-110,LR:-122},pad:22,stances:[['full','Full',276],['reduced','Reduced',197],['in','Retracted',98.8]],
 body:{front:317,rear:-134,w:117},swing:{on:172,off:152}}};
export const fi=i=>{const r=Math.round(Math.abs(i)),f=Math.floor(r/12),n=r%12;return f?f+"'"+(n?n+'"':''):n+'"'};
export const side=p=>p[0]==='R'?1:-1;
export const stance=(c,s)=>c.stances.find(x=>x[0]===s)||c.stances[0];
export const padAt=(c,s,p)=>[c.padX[p],side(p)*stance(c,s)[2]/2];
export const mat0=k=>k==='wood'?{on:false,round:true,l:48,w:48,f:0,o:0,a:0}:{on:false,round:false,l:48,w:48,f:0,o:0,a:0};
export const state0=()=>({v:1,stance:'full',winch:true,mats:Object.fromEntries(PADS.map(p=>[p,{wood:mat0('wood'),steel:mat0('steel')}]))});
const num=(v,lo,hi,d)=>typeof v==='number'&&isFinite(v)?Math.min(hi,Math.max(lo,v)):d;
/* anything odd in the saved copy falls back to the default */
export function clean(s,c){const d=state0();if(!s||s.v!==1)return d;if(c.stances.some(x=>x[0]===s.stance))d.stance=s.stance;d.winch=s.winch!==false;
 for(const p of PADS)for(const k of['wood','steel']){const m=s.mats?.[p]?.[k],q=d.mats[p][k];if(m)Object.assign(q,{on:!!m.on,round:typeof m.round==='boolean'?m.round:q.round,l:num(m.l,6,480,48),w:num(m.w,6,480,48),f:num(m.f,-240,240,0),o:num(m.o,-240,240,0),a:num(m.a,-180,180,0)})}return d}
/* mat centre: f = toward the front, o = outward from the crane, so "all four" mirrors side to side */
export const matAt=(c,s,p,m)=>{const a=padAt(c,s,p);return[a[0]+m.f,a[1]+side(p)*m.o]};
/* crane (x,y) to world metres for a pin, heading and height. Yaw 0 faces +X and the right side is +Z. */
export const yawOf=(pin,aim)=>Math.atan2(-(aim[2]-pin[2]),aim[0]-pin[0]);
export const toWorld=(pin,yaw,x,y)=>{const X=x*IN,Z=y*IN,c=Math.cos(yaw),s=Math.sin(yaw);return[pin[0]+X*c+Z*s,pin[1],pin[2]-X*s+Z*c]};
