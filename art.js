// Original vector landscapes and simulated topography. No remote assets.
function draw(canvas,kind){
 const w=canvas.clientWidth,h=canvas.clientHeight,g=canvas.getContext('2d');
 canvas.width=w*2;canvas.height=h*2;g.scale(2,2);
 let seed=9257;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {sin,cos,PI}=Math,T=2*PI;
 const rect=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)};
 function line(points,c,width=1,fill=false){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=width;g.stroke()}
 }
 function circle(x,y,r,c,stroke=0,a=0,b=T){g.beginPath();g.arc(x,y,r,a,b);if(stroke){g.lineWidth=stroke;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
 function grain(v){
  const im=g.getImageData(0,0,w*2,h*2),p=im.data;
  for(let i=0;i<p.length;i+=4){const a=(rand()-.5)*v;p[i]+=a;p[i+1]+=a;p[i+2]+=a}
  g.putImageData(im,0,0)
 }
 if(kind==='sun'){
 g.scale(w/550,h/328);
 const sky=g.createLinearGradient(0,0,0,248);
 ['#06101c','#18313f','#754035','#ad4b29'].forEach((c,i)=>sky.addColorStop(i/3,c));
 rect(0,0,550,328,sky);
 for(let i=0;i<80;i++){let x=rand()*550,y=rand()*165;rect(x,y,rand()*62,rand()*1.7,'#91bec413')}
 for(let i=0;i<155;i++)circle((i*83.4)%550,((i*i*7.62)%105),.28+(i%3)*.23,'#c6e7df78');
 const glow=g.createRadialGradient(390,107,28,390,107,103);
 glow.addColorStop(0,'#ff8d4190');glow.addColorStop(1,'#ed5b2000');rect(285,0,210,210,glow);
 circle(390,107,45,'#ffad62');
 for(let i=0;i<12;i++){const y=109+i*6;rect(296,y,178,1+i*.23,'#ad522caa')}
 for(let j=0;j<5;j++){
  const pts=[[0,328]];let a=0;
  for(let x=0;x<=550;x+=2){
   a=a*.95+rand()*5-2.5;
   pts.push([x,115+j*30+sin(x/64+j*3)*23+cos(x/25+j)*10+sin(x/8)*3+a])
  }pts.push([550,328]);line(pts,['#593438','#432932','#2a222a','#17212a','#0c191e'][j],1,true)
 }
 const ink='#071115',lit='#743c27';
 // Terraced concrete dam and distant service lights
 for(let i=0;i<21;i++){
  const x=138+i*18,y=173-i*.94;
  rect(x,y,18,81,'#322128');rect(x,y,3,81,'#9a5534');rect(x+4,y+4,11,35,ink);
  rect(x+5,y+6,1,32,lit);rect(x-1,y-5,20,5,ink);rect(x+1,y-7,2,3,'#ffc179');
 }
 for(let i=0;i<67;i++){
   let x=rand()*536,y=187+sin(x/58)*14+rand()*36;
   rect(x,y,rand()*32,69,ink);rect(x,y,rand()*19,1,'#dc7845');
   if(i%4===0)rect(x+3,y-11,1,12,ink)
 }
 function tower(x,y,k){
  g.save();g.translate(x,y);g.scale(k,k);
  for(const d of [-1,1]){
   line([[0,0],[5*d,55],[14*d,150]],ink,2);
   for(let i=0;i<7;i++)line([[d*(i*1.6+2),i*18+10],[-d*(i*1.6+3),i*18+28]],ink,1);
   for(let i=0;i<3;i++){let Y=i*18+13;line([[0,Y],[d*(23+i*5),Y+9],[0,Y+9]],ink,2)}
  }rect(-2,-4,4,5,'#ff5926');g.restore()
 }
 for(const [x,y,s] of [[97,57,1.28],[252,126,.53],[483,65,.87]]){
  tower(x,y,s);
  for(let j=0;j<3;j++){
   const X=x+(23+5*j)*s,Y=y+(22+j*18)*s;
   g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+92,Y+66,570,67+j*13);g.strokeStyle=ink;g.lineWidth=.75;g.stroke()
  }
 }
 for(let i=0;i<4;i++){let x=285+i*10,y=58+rand()*12;line([[x-5,y-2],[x,y],[x+4,y-3]],ink,1)}
 for(let i=0;i<180;i++)rect(rand()*550,202+rand()*47,rand()*3,1,rand()>.5?'#ff9a52':'#17272a');
 let shade=g.createLinearGradient(0,146,0,312);shade.addColorStop(0,'#101e2200');shade.addColorStop(.59,'#0c2025ea');shade.addColorStop(1,'#0c2025');
 rect(0,146,550,185,shade);grain(26);
 }else if(kind==='map'){
 g.scale(w/1600,h/450);
 rect(0,0,1600,450,'#374638');
 const field=(x,y)=>sin(x*.018+y*.004)+cos(y*.023-x*.005)+.48*sin((y+x)*.037+sin(x*.03))+.36*cos(x*.049-y*.028)+.14*sin(y*.13+cos(x*.14))+.08*cos(x*.19+y*.092);
 const im=g.createImageData(3200,900),p=im.data;
 for(let j=0;j<900;j++)for(let i=0;i<3200;i++){
  const x=i/2,y=j/2,z=field(x,y),v=z*4;
  const tone=43+z*7+(Math.abs(v-Math.round(v))<.045?26:0)+rand()*14;
  let k=(i+j*3200)*4;p[k]=tone-4;p[k+1]=tone+7;p[k+2]=tone*.76;p[k+3]=255
 }
 g.putImageData(im,0,0);
 for(let i=0;i<3700;i++){
  let x=rand()*1600,y=rand()*450;
  if(field(x,y)>.2)circle(x,y,rand()*4,'#1a301e59')
 }
 let river=[];for(let y=-20;y<490;y+=3)river.push([734+60*sin(y/93)+25*cos(y/44)+rand()*4,y]);
 line(river,'#c1b58690',100);line(river,'#1b3838',95);line(river,'#1c373b',86);
 for(let i=0;i<220;i++){let [x,y]=river[i%river.length];rect(x-32+rand()*61,y,rand()*14,.8,'#9cbab531')}
 for(const road of [
 [[320,465],[413,306],[563,242],[614,122],[670,101],[960,105],[1065,56],[1154,40],[1350,130]],
 [[267,131],[422,177],[514,276],[547,380],[727,367],[816,320],[888,216],[1043,216],[1148,295],[1352,311]],
 [[1116,468],[1043,333],[1010,280],[1000,120],[963,0]],
 [[342,383],[555,313],[630,292],[653,209],[615,103],[486,-33]]
 ]){line(road,'#242e22',7);line(road,'#bcaf82',4);line(road,'#716d4d',2)}
 for(const [x,y,r] of [[485,185,.35],[606,340,-.24],[902,239,-.1],[1088,120,.45],[1164,337,-.47],[568,76,-.38]]){
  g.save();g.translate(x,y);g.rotate(r);rect(-52,-36,104,72,'#b5ad873d');
  for(let j=0;j<5;j++)for(let i=0;i<6;i++)if(rand()>.25){
   let a=i*17-49,b=j*14-33;rect(a,b,15,10,'#212c23');rect(a,b,13,8,'#c4b992');rect(a+1,b+1,11,6,'#565540')
  }g.restore()
 }
 for(let i=0;i<1600;i+=80)rect(i,0,1,450,'#e6e3ad32');
 for(let i=0;i<450;i+=80)rect(0,i,1600,1,'#e6e3ad32');
 for(let i=0;i<1600;i+=80)for(let j=0;j<450;j+=80){rect(i-3,j,7,1,'#eeeab5a6');rect(i,j-3,1,7,'#eeeab5a6')}
 grain(17);
 }else{
 g.translate(w/2,h/2);
 for(let x=-800;x<=800;x+=20)for(let y=-225;y<=225;y+=20)rect(x,y,1,1,'#d8373444');
 for(let i=0;i<16;i++){
  let r=78+i*10;
  circle(0,0,r,'#ff594433',.65);
  for(let j=0;j<6;j++){
   const a=j*T/6+rand()*.7;
   circle(0,0,r,i%3?'#b32a283f':'#ff4d427c',rand()*3+1,a,a+rand()*.7)
  }
 }
 for(let i=0;i<180;i++){
  const a=i*T/180,r=i%5?151:144;
  line([[r*cos(a),r*sin(a)],[156*cos(a),156*sin(a)]],i%5?'#8a383a':'#ff8f72',1.5)
 }
 for(let s of [-1,1])for(let i=0;i<19;i++){
  let y=(i-9)*10;
  line([[s*176,y],[s*(241+Math.abs(y)),y],[s*(292+Math.abs(y)),y*1.65],[s*692,y*1.65]],'#e03b353b',.85)
 }
 for(let i=0;i<900;i++){let x=(rand()-.5)*1010,y=(rand()-.5)*410;rect(x,y,rand()*2,1,'#fd5b474f')}
 }
}
