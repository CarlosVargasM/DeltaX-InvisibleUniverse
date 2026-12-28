/* DeltaX Scan3D. Original implementation. Units: metres, seconds (host monotonic ms), y up. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ScanCore=api})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const RAD=Math.PI/180, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function crc8(a,n=a.length){let c=0;for(let i=0;i<n;i++){c^=a[i];for(let b=0;b<8;b++)c=((c<<1)^((c&128)?0x4d:0))&255}return c}
class LDParser{
 constructor(cb){this.cb=cb;this.buffer=[];this.good=0;this.bad=0}
 feed(data,received=performance.now()){
  for(const b of data)this.buffer.push(b);
  let p=0;const result=[];
  while(this.buffer.length-p>=2){if(this.buffer[p]!==0x54||this.buffer[p+1]!==0x2c){p++;continue}if(this.buffer.length-p<47)break;
   const a=this.buffer.slice(p,p+47), u=i=>a[i]+256*a[i+1];if(crc8(a,46)!==a[46]||u(4)>=36000||u(42)>=36000){this.bad++;p++;continue}
   p+=47;this.good++;let start=u(4)/100,end=u(42)/100,sweep=(end-start+360)%360,speed=u(2);const points=[];
   for(let i=0;i<12;i++)points.push({angle:(start+sweep*i/11)%360,distance:u(6+3*i),intensity:a[8+3*i],offsetMs:speed>0?(-sweep*(11-i)/11/speed*1000):0});
   result.push({points,stamp:u(44),speed,sweep});
  }
  if(p)this.buffer.splice(0,p);
  let lag=0;for(let i=result.length-1;i>=0;i--){const f=result[i];f.time=received-lag;lag+=f.speed>0?f.sweep/f.speed*1000*12/11:0}
  for(const frame of result)this.cb(frame);
 }
}
const qnorm=q=>{let n=Math.hypot(...q);if(!Number.isFinite(n)||n<1e-9)throw Error('Invalid quaternion');return q.map(v=>v/n)};
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qinv=q=>[-q[0],-q[1],-q[2],q[3]];
const axisQ=(axis,deg)=>{let h=deg*RAD/2,s=Math.sin(h);return [axis[0]*s,axis[1]*s,axis[2]*s,Math.cos(h)]};
const eulerQ=(x,y,z)=>qnorm(qmul(qmul(axisQ([1,0,0],x),axisQ([0,1,0],y)),axisQ([0,0,1],z)));
const deviceQ=(a,b,g)=>qnorm(qmul(qmul(axisQ([0,0,1],a),axisQ([1,0,0],b)),axisQ([0,1,0],g)));
const rotate=(q,v)=>{let [x,y,z,w]=q,[a,b,c]=v,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return [a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx]};
function slerp(a,b,t){let d=a.reduce((s,v,i)=>s+v*b[i],0);if(d<0){b=b.map(v=>-v);d=-d}if(d>.9995)return qnorm(a.map((v,i)=>v+t*(b[i]-v)));let theta=Math.acos(clamp(d,-1,1)),s=Math.sin(theta);return a.map((v,i)=>(v*Math.sin((1-t)*theta)+b[i]*Math.sin(t*theta))/s)}
class PoseBuffer{
 constructor(maxAge=90){this.maxAge=maxAge;this.poses=[]}
 clear(){this.poses=[]}
 push(t,p,q){if(!Number.isFinite(t)||p.length!==3||!p.every(Number.isFinite)||q.length!==4||!q.every(Number.isFinite))return false;let pose={t,p:[...p],q:qnorm(q)};if(this.poses.length&&t<=this.poses.at(-1).t)return false;this.poses.push(pose);while(this.poses.length>2&&this.poses[1].t<t-2000)this.poses.shift();return true}
 at(t){const a=this.poses;if(!a.length)return null;let i=a.findIndex(p=>p.t>=t);if(i===0)return a[0].t-t<=this.maxAge?a[0]:null;if(i<0)return t-a.at(-1).t<=this.maxAge?a.at(-1):null;let l=a[i-1],r=a[i];if(r.t-l.t>2*this.maxAge)return t-l.t<=this.maxAge?l:r.t-t<=this.maxAge?r:null;let f=(t-l.t)/(r.t-l.t);return {t,p:l.p.map((v,j)=>v+(r.p[j]-v)*f),q:slerp(l.q,r.q,f)}}
}
function pointWorld(sample,pose,mount={p:[0,0,0],q:[0,0,0,1]}){let r=sample.distance/1000,a=sample.angle*RAD;let local=rotate(mount.q,[r*Math.cos(a),0,r*Math.sin(a)]).map((v,i)=>v+mount.p[i]);return rotate(pose.q,local).map((v,i)=>v+pose.p[i])}
const STRIDE=15,CHUNK=8192; // xyz, intensity, angle, mm, host ms, sensor stamp, position xyz, quaternion xyzw
class Cloud{
 constructor(){this.clear()}
 clear(){this.chunks=[];this.count=0;this.min=[Infinity,Infinity,Infinity];this.max=[-Infinity,-Infinity,-Infinity]}
 add(row){if(row.length!==STRIDE||!row.every(Number.isFinite))return false;let i=this.count%CHUNK;if(i===0)this.chunks.push(new Float64Array(CHUNK*STRIDE));this.chunks.at(-1).set(row,i*STRIDE);this.count++;for(let j=0;j<3;j++){this.min[j]=Math.min(this.min[j],row[j]);this.max[j]=Math.max(this.max[j],row[j])}return true}
 *rows(){for(let n=0;n<this.count;n++){const i=(n%CHUNK)*STRIDE;yield this.chunks[Math.floor(n/CHUNK)].subarray(i,i+STRIDE)}}
 sample(max=350000){let skip=Math.max(1,Math.ceil(this.count/max)),out=new Float32Array(Math.ceil(this.count/skip)*5),o=0;for(let n=0;n<this.count;n+=skip){let i=(n%CHUNK)*STRIDE,c=this.chunks[Math.floor(n/CHUNK)];out.set([c[i],c[i+1],c[i+2],c[i+3]/255,c[i+5]/1000],o);o+=5}return out}
}
function encodeRow(xyz,s,frame,pose){return [...xyz,s.intensity,s.angle,s.distance,frame.time+s.offsetMs,frame.stamp,...pose.p,...pose.q]}
const CSV_HEADER='x_m,y_m,z_m,intensity,angle_deg,distance_mm,host_ms,sensor_stamp,pose_x,pose_y,pose_z,qx,qy,qz,qw';
function csvParts(c){const parts=[CSV_HEADER+'\n'];let batch=[];for(const r of c.rows()){batch.push(Array.from(r,v=>v.toString()).join(','));if(batch.length===4096){parts.push(batch.join('\n')+'\n');batch=[]}}if(batch.length)parts.push(batch.join('\n')+'\n');return parts}
function parseCSV(s){let c=new Cloud(),lines=s.replace(/^\uFEFF/,'').trim().split(/\r?\n/);if(lines.shift()!==CSV_HEADER)throw Error('Formato CSV Scan3D no reconocido');for(const [i,line] of lines.entries()){if(!line.trim())continue;let cells=line.split(',');if(cells.some(v=>!v.trim())||!c.add(cells.map(Number)))throw Error('Fila inválida '+(i+2))}return c}
function color(t){t=clamp(t,0,1);let stops=[[.15,.30,.85],[.06,.82,.84],[.28,.95,.50],[1,.76,.24],[1,.28,.17]],v=t*4,i=Math.min(3,Math.floor(v)),u=v-i;return stops[i].map((a,j)=>Math.round(255*(a+(stops[i+1][j]-a)*u)))}
function plyParts(c,mode='height',range=12){let head='ply\nformat binary_little_endian 1.0\ncomment DeltaX Scan3D y-up metres; colours are pseudocolour\nelement vertex '+c.count+'\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nproperty uchar intensity\nend_header\n',out=[head],index=0,written=0,part=new Uint8Array(Math.min(CHUNK,c.count)*16),v=new DataView(part.buffer);for(const r of c.rows()){if(index===part.length){out.push(part);written+=part.length/16;part=new Uint8Array(Math.min(CHUNK,c.count-written)*16);v=new DataView(part.buffer);index=0}for(let j=0;j<3;j++)v.setFloat32(index+j*4,r[j],true);const t=mode==='intensity'?r[3]/255:mode==='distance'?r[5]/1000/range:(r[1]-c.min[1])/Math.max(.001,c.max[1]-c.min[1]);part.set([...color(t),clamp(Math.round(r[3]),0,255)],index+12);index+=16}if(index)out.push(part.subarray(0,index));return out}
return {RAD,crc8,LDParser,PoseBuffer,axisQ,qmul,qinv,qnorm,deviceQ,eulerQ,rotate,pointWorld,Cloud,encodeRow,CSV_HEADER,csvParts,parseCSV,plyParts,color,clamp};
});
