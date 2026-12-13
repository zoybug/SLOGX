(() => {
// Last Dispatch. Draw the environment in small, whole pixels and scroll each layer at its own speed.
function makeWorld(canvas, topic, home) {
  const ctx=canvas.getContext('2d',{alpha:false});
  const ground=214, stops=[253,546,840], exit=1084;
  const indoor=['digital','warehouse','visit'].includes(topic);
  const pier=home||['terminal','trade'].includes(topic);
  const roof=topic==='drone';
  const fog=topic==='position';
  const snow=topic==='digital';
  const rainy=fog||topic==='transport'||roof;
  const palettes={
    terminal:['#20224c','#874768','#ff965c','#ffe59b','#805270','#40354e','#161e33','#ff8749'],
    trade:['#111633','#403d80','#cb6b83','#ffc286','#624569','#323453','#162039','#fa7a51'],
    drone:['#141a43','#414682','#dc7292','#ffcc92','#885078','#443f6d','#151c39','#ffb74b'],
    transport:['#101935','#364477','#669bba','#ffbb94','#50708d','#344f72','#131e35','#fd804a'],
    autonomy:['#351d44','#ac4960','#fb9369','#ffe0ac','#a45a62','#583a54','#211c34','#ffe08e'],
    position:['#051e32','#15475c','#4f929b','#c0d5ae','#447586','#2c5366','#102739','#6ef5db'],
    digital:['#0b1c39','#16496a','#5489a3','#fece8b','#467592','#244061','#121b31','#64ebed'],
    warehouse:['#101832','#313056','#7e5563','#fcaa70','#574758','#343350','#191c34','#ffc67e'],
    visit:['#051d32','#1c4864','#4793a2','#f1c077','#36627d','#21405e','#0f2037','#ffa55e']
  };
  const [night,upper,lower,horizon,far,mid,ink,glint]=palettes[topic];
  let g=ctx, width=0, height=0, camera=0, time=0, seaLevel=172;
  let seed=5;
  function rnd(n=1){seed=(Math.imul(seed,1664525)+1_013_904_223)>>>0;return seed/4_294_967_296*n}
  const int=n=>Math.floor(rnd(n));
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
  function stroke(x,y,x1,y1,c,thickness=1){
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x),Math.abs(y1-y))));
    for(let i=0;i<=steps;i++)rect(x+(x1-x)*i/steps,y+(y1-y)*i/steps,thickness,thickness,c);
  }
  function glow(x,y,r,color){
    const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
    rect(x-r,y-r,r*2,r*2,grad);
  }
  function oval(x,y,rx,ry,c){
    for(let j=-ry;j<=ry;j++){const v=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));rect(x-v,y+j,2*v+1,1,c)}
  }
  function words(t,x,y,size,c) {
    g.font='bold '+size+'px monospace';g.fillStyle=c;g.fillText(t,x,y);
  }
  function makeLayer(w,h,draw){
    const layer=document.createElement('canvas');
    layer.width=w;layer.height=h;g=layer.getContext('2d');draw();g=ctx;return layer;
  }
  const sky=makeLayer(900,340,()=>{
    const grad=g.createLinearGradient(0,0,0,175);
    [night,upper,lower,horizon].forEach((c,i)=>grad.addColorStop([0,.42,.8,1][i],c));
    rect(0,0,900,340,grad);
    for(let i=0;i<295;i++){
      const x=int(900),y=int(114);
      rect(x,y,1,1,['#ffffffb0','#ffeacd73','#ffffff59'][int(3)]);
      if(i%34===0){rect(x-1,y,3,1,'#ffecdb88');rect(x,y-1,1,3,'#ffecdb88')}
    }
    for(let i=0;i<42;i++){
      const x=int(900),y=int(105)+45;
      for(let j=0;j<7;j++){
        rect(x+int(70),y-int(4),int(40)+10,1+int(4),'#fbb79926');
        rect(x+int(65),y+int(4),int(45)+10,1+int(3),'#452b5833');
      }
    }
  });
  const skyline=makeLayer(1200,240,()=>{
    seed=648;
    for(let i=0;i<2;i++) {
      const col=[far,mid][i];
      for(let x=0;x<1200;){
        const w=9+int(22),y=(pier?130:117)+int(38)-int(31)+i*17;
        rect(x,y,w,194-y,col);rect(x+1,y-2,w-5,3,col);
        rect(x+2,y-6,8,7,col);
        if(int(4)===0){rect(x+4,y-17,1,14,col);rect(x+4,y-18,1,1,'#ffd7bc')}
        rect(x+w-4,y,4,190-y,'#1b18352e');
        for(let l=y+4;l<171;l+=5) for(let j=x+3;j<x+w-3;j+=4){
          if(int(10)<4)rect(j,l,2,2,['#ffde949c','#ffcc8d55','#78e4ff83'][int(3)]);
        }
        x+=w+int(5);
      }
    }
    if(pier){
      rect(0,seaLevel,1200,50,upper);
      for(let n=0;n<800;n++)rect(int(1200),seaLevel+int(44),int(18)+1,1,[lower+'8c',glint+'a0',ink+'8c'][int(3)]);
    }
  });
  function crane(x,y,s,body,edge) {
    g.save();g.translate(x,y);g.scale(s,s);
    for(const a of [-27,24]){
      stroke(a,0,a*.6,-111,ink,7);stroke(a,0,a*.6,-111,body,4);
      rect(a-3,-7,14,7,ink);
    }
    for(let j=-97;j<-12;j+=18){
      stroke(-17,j,21,j+15,body,2);stroke(21,j,-17,j+15,body,2);
    }
    rect(-24,-71,51,6,body);rect(-25,-69,50,3,ink);
    rect(-57,-112,158,8,ink);rect(-58,-114,160,6,body);rect(-58,-114,160,1,edge);
    for(let j=-57;j<98;j+=8)stroke(j,-109,j+5,-113,ink);
    rect(-7,-159,6,49,body);rect(-8,-158,3,51,edge);
    for(const k of [-51,40,99])stroke(-5,-158,k,-115,ink);
    stroke(-19,-113,-5,-158,body,3);stroke(12,-113,-5,-158,body,3);
    rect(-8,-160,4,2,'#ff7460');glow(-6,-159,9,'#ff473b99');
    rect(-59,-126,30,12,body);rect(-59,-125,30,2,edge);
    rect(18,-107,17,12,ink);rect(21,-104,11,6,'#ffd48b');rect(25,-104,2,6,ink);
    for(let x of [70,88])rect(x,-107,1,36,ink);
    rect(66,-72,27,3,ink);rect(69,-69,22,10,body);rect(69,-69,22,1,edge);
    g.restore();
  }
  function container(x,y,c,number){
    rect(x,y-33,78,33,'#101d2e');rect(x+1,y-32,76,30,c);
    rect(x+1,y-32,76,2,'#ffffff3c');rect(x+1,y-5,76,3,'#00000042');
    for(let j=4;j<74;j+=6){rect(x+j,y-28,3,22,'#06152a47');rect(x+j,y-28,1,22,'#07192f70');rect(x+j+3,y-28,1,22,'#ffcd9c3d')}
    if(number){rect(x+5,y-26,32,12,c);words(number,x+7,y-17,8,'#fff0cfc4')}
    rect(x+68,y-12,5,4,'#ffe7ba');rect(x+69,y-10,3,1,ink);
  }
  function carton(x,y,w=20,h=19){
    rect(x,y-h,w,h,'#4c323e');rect(x+1,y-h+1,w-2,h-2,'#b36a3d');
    rect(x+1,y-h+1,w-5,h-5,'#da9454');rect(x+1,y-h+1,w-3,2,'#ffd981');
    rect(x+w*.4,y-h+1,4,8,'#946344');rect(x+3,y-9,6,4,'#ffe9b7');rect(x+4,y-8,3,1,ink);
  }
  function rack(x,y) {
    rect(x,y-130,103,130,'#101b33');
    for(let j=0;j<3;j++){
      const sy=y-j*39;
      for(let a=0;a<4;a++){
        const sx=x+6+a*23;
        if(int(5))carton(sx,sy-5,21,15+int(14));
      }
      rect(x,sy-5,103,5,'#975537');rect(x,sy-5,103,1,'#ec9563');
      rect(x+28,sy-5,7,3,'#a8b2bc');
    }
    rect(x,y-130,4,130,'#36516b');rect(x+99,y-130,4,130,'#36516b');
    for(let i=0;i<13;i++)rect(x+1,y-125+i*10,2,3,'#101827');
  }
  function lamp(x,y) {
    rect(x,y-94,4,94,ink);rect(x+3,y-93,1,93,'#765762');
    rect(x-3,y-12,10,12,ink);stroke(x,y-92,x+10,y-103,ink,3);
    rect(x+10,y-103,20,3,ink);rect(x+19,y-100,13,3,'#ffe59c');
    for(let i=0;i<95;i++)rect(x+18-i*.28,y-97+i,15+i*.56,1,'#ffdd7311');
    glow(x+24,y-94,35,'#ffc45069');
  }
  function building(x,y,w,h) {
    const top=y-h;
    rect(x,top,w,h,ink);rect(x,top,w,4,'#456280');rect(x+4,top-5,w-8,5,mid);
    for(let i=x+6;i<x+w-6;i+=12)for(let j=top+10;j<y-8;j+=13){
      rect(i,j,7,7,['#254665','#296081','#d98857','#244061','#1e3348'][int(5)]);
      rect(i,j+1,7,1,'#ffffff26');
    }
  }
  function truck(x,y,col) {
    rect(x,y-33,83,24,ink);rect(x+2,y-32,79,20,col);rect(x+2,y-32,78,2,'#ffddab');
    rect(x+2,y-17,80,3,'#203c55');rect(x+9,y-32,3,19,'#00000044');
    rect(x+82,y-28,23,21,col);rect(x+104,y-21,6,13,col);
    rect(x+87,y-26,16,10,'#132439');rect(x+98,y-26,3,10,'#526382');
    rect(x,y-11,110,5,ink);rect(x+106,y-16,4,3,'#ffe092');
    for(const wheel of [15,30,93]){oval(x+wheel,y-7,7,7,'#0e1626');oval(x+wheel,y-7,3,3,'#757883')}
  }
  const landscape=makeLayer(1700,240,()=>{
    seed=733;
    if(pier){
      for(let x=55;x<1750;x+=245)crane(x,172,.68,mid,far);
      for(let x=0;x<1400;x+=375){
        rect(x,166,153,16,'#202840');for(let j=0;j<14;j++)rect(x+153+j,166,1,16-j,ink);
        for(let j=0;j<6;j++)rect(x+8+j*24,155,22,11,[mid,'#b7554a','#875552'][j%3]);
        rect(x+12,135,23,20,'#ede0c5');rect(x+8,137,32,3,ink);rect(x+21,123,2,12,ink);
      }
      for(let x=115;x<1700;x+=445)crane(x,193,1.02,'#ae4f3d','#ffae69');
    }else if(indoor){
      for(let x=0;x<1650;x+=118){
        if(!snow&&int(4)!==0)rack(x,204);
        else {
          rect(x,72,108,133,'#344861');rect(x+7,81,94,119,'#10273e');
          for(let j=0;j<24;j++)rect(x+9,83+j*5,90,4,'#29415b');
          rect(x+13,94,82,12,'#568795');
          for(let j=0;j<5;j++)rect(x+19+j*16,94,2,12,'#283e57');
          words('0'+(1+int(8)),x+40,148,23,'#9cc7c450');
        }
      }
      rect(0,0,1700,48,ink);
      for(let x=0;x<1700;x+=75){
        stroke(x,38,x+43,67,ink,4);stroke(x+43,67,x+75,38,ink,4);
        rect(x,58,77,5,'#0a1a2e');
        if(x%150===0){
          rect(x+14,63,46,3,'#e1fcff');glow(x+36,66,54,'#9fe7fb55');
          for(let j=0;j<135;j++)rect(x+14-j*.23,67+j,46+j*.46,1,'#aeedff0b');
        }
      }
      rect(0,67,1700,155,'#07153050');
    }else{
      for(let x=0;x<1630;x+=93)building(x,208,55+int(36),47+int(66));
      if(roof){
        for(let x=82;x<1600;x+=362){
          stroke(x,135,x,35,ink,3);
          for(let j=0;j<4;j++)rect(x-12,39+j*6,27-j*3,2,ink);
          for(let j=0;j<362;j++)rect(x+j,60+Math.sin(j/362*Math.PI)*42,1,1,ink);
          rect(x,33,3,2,'#ff6554');
        }
      }else{
        rect(0,149,1700,11,'#1c2a43');rect(0,148,1700,2,'#b7927b');
        for(let x=35;x<1650;x+=104){
          rect(x,158,12,50,'#22334f');rect(x-6,158,24,6,ink);
          rect(x+9,164,3,42,'#0e1e34');
        }
      }
    }
  });
  const track=makeLayer(1650,365,()=>{
    seed=42;
    for(let i=0;i<1650;i+=30){
      rect(i,189,2,25,ink);rect(i,188,30,2,ink);rect(i,195,30,1,ink);
      rect(i,188,30,1,'#e1a5717d');
    }
    if(pier){
      for(const x of [-85,332,639,1130]){
        container(x,214,'#ad4835','SLOGX');
        container(x+80,214,'#386680','SG '+(x+90));
        container(x+5,181,'#346173','LD');
        if(x>350)container(x+85,181,'#ac603b');
      }
    }
    if(indoor){
      for(let x=28;x<1600;x+=290){
        rect(x,0,14,214,ink);rect(x+1,0,4,211,'#324159');
        for(let i=0;i<4;i++)stroke(x,184+i*7,x+11,180+i*7,'#e9ad45',3);
        carton(x+17,214,24,20);
        if(!snow)carton(x+37,214,23,26);
      }
    }
    if(roof){
      for(let x=365;x<1600;x+=299){
        rect(x-12,178,72,36,ink);rect(x-9,181,65,28,'#405276');
        for(let j=0;j<5;j++)rect(x,184+j*5,42,3,'#1c323e');
        rect(x-12,176,72,2,'#d7a09c');
      }
    }
    if(!indoor&&!pier&&!roof){
      for(let x=335;x<1600;x+=303)truck(x,207,topic==='autonomy'?'#dca03e':'#336583');
      for(let x=34;x<1540;x+=303){
        rect(x,126,5,85,ink);
        rect(x-4,120,14,32,ink);
        for(let i=0;i<3;i++)oval(x+3,126+10*i,3,3,i===0?'#ff4e46':'#344559');
        glow(x+3,126,12,'#ff453473');
      }
    }
    if(!indoor)for(let x=76;x<1600;x+=292)lamp(x,214);
    rect(0,214,1650,150,'#101929');
    for(let x=0;x<1650;x+=74){
      rect(x,214,73,9,'#667180');rect(x,214,73,2,'#c7a786');
      rect(x,222,73,3,'#34374d');
      rect(x+1,225,72,4,'#1a2636');rect(x+3,226,14,2,'#edac45');rect(x+48,226,14,2,'#edac45');
      rect(x,231,71,28,'#192436');rect(x+2,233,67,23,'#111a2b');
      rect(x+34,230,4,35,'#253144');
    }
    for(let n=0;n<1180;n++)rect(int(1650),215+int(8),int(7)+1,1,'#16162a66');
    for(let x=0;x<1600;x+=100){
      rect(x,242,100,6,'#25344a');rect(x,242,99,1,'#475069');rect(x,246,99,2,'#131729');
      rect(x+6,240,5,10,'#34445c');
      for(let j=0;j<100;j++)rect(x+j,240+29*Math.sin(j*Math.PI/100),1,2,'#040c19');
    }
  });
  function vehicle(x,y) {
    rect(x-30,y-18,62,15,ink);rect(x-20,y-29,33,12,ink);
    for(let i=0;i<12;i++)rect(x-19-i*.7,y-28+i,32+1.6*i,1,'#e8bc5c');
    rect(x-17,y-26,12,8,'#314766');rect(x-2,y-26,13,8,'#193043');
    rect(x-29,y-17,60,11,'#dfa544');rect(x-28,y-16,58,2,'#ffe9a7');
    rect(x+26,y-15,5,3,'#ffeb94');glow(x+30,y-14,12,'#ffd57b88');
    for(let a of [-17,17]){oval(x+a,y-6,6,6,'#071224');oval(x+a,y-6,3,3,'#919aa8')}
  }
  function drone(x,y,scale,landed) {
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);
    for(let d of [-1,1]){
      stroke(0,0,d*21,-6,ink,3);rect(d*21-3,-9,6,6,'#354962');
      const span=landed?10:7+5*Math.sin(time*32);rect(d*21-span,-10,span*2,1,'#d7f0ff');
      rect(d*21-1,-5,3,2,d===1?'#52fcdd':'#ff6957');
      stroke(d*6,2,d*10,12,ink,2);
    }
    rect(-13,-5,26,10,ink);rect(-10,-7,20,5,'#fcdfb6');rect(-14,-4,28,3,'#dd8435');
    rect(-4,-2,8,5,'#182539');rect(-2,-1,4,2,'#9bfff1');
    carton(-7,15,14,11);g.restore();
  }
  function prop(kind,x){
    const y=ground;
    if(kind==='crate'){
      carton(x-19,y,33,25);carton(x-11,y-25,24,16);
      rect(x-22,y-4,40,4,'#81502e');rect(x-20,y-5,36,2,'#f3c175');
    }else if(kind==='car')vehicle(x,y);
    else if(kind==='locker'){
      rect(x-19,y-46,38,46,ink);rect(x-20,y-47,40,3,'#f3ad50');
      for(let j=0;j<3;j++)for(let k=0;k<2;k++){
        rect(x-16+k*17,y-42+j*14,15,12,j===1&&k===1?'#d98a44':'#507187');
        rect(x-6+k*17,y-37+j*14,3,2,'#b3ffde');
      }
    }else if(kind==='bot'){
      rect(x-19,y-11,38,9,ink);rect(x-18,y-14,36,9,'#ffac34');
      rect(x-13,y-12,27,3,ink);rect(x-5,y-12,11,2,'#52e6ea');
      rect(x-14,y-28,28,13,'#5b7d93');rect(x-10,y-26,21,3,ink);
      for(let d of [-11,11])oval(x+d,y-4,4,4,ink);
    }else if(kind==='radio'){
      carton(x-16,y,33,21);rect(x-9,y-38,19,17,ink);rect(x-7,y-36,15,9,'#335775');
      rect(x-7,y-50,2,13,ink);rect(x+1,y-29,5,2,'#65ffc3');
      for(let j=0;j<3;j++)rect(x-6,y-35+j*3,5,1,'#b9effc');
      for(let j=1;j<=3;j++)if(time*2%4>j-1){
        rect(x-9-j*4,y-52-j*3,4+j*2,1,'#7ffbdf');rect(x-12-j*4,y-51-j*3,2,3,'#7ffbdf');
      }
    }else{
      rect(x-6,y-35,12,35,'#111d31');rect(x-15,y-4,30,4,'#2f4257');
      rect(x-19,y-48,38,30,'#111a2c');rect(x-18,y-47,36,28,'#4e6378');
      rect(x-15,y-44,30,21,'#102f41');rect(x-19,y-49,38,2,'#b4d2d7');
      if(kind==='map'){
        stroke(x-12,y-27,x-4,y-38,'#63edd7',2);stroke(x-4,y-38,x+3,y-31,'#63edd7',2);
        stroke(x+3,y-31,x+10,y-40,'#63edd7',2);rect(x+8,y-42,4,4,'#ff995d');
      }else if(kind==='charge'){
        rect(x-10,y-40,17,12,'#9ceacc');rect(x-8,y-38,13,8,'#17243c');rect(x-7,y-37,4,6,'#ffc450');
        rect(x+7,y-36,3,4,'#9ceacc');
      }else{
        for(let a=-10;a<13;a+=4)rect(x+a,y-40,2,13+(a%3),'#48c5c6');
        rect(x-13,y-43+Math.sin(time*3)*7+8,26,1,'#e0ffce');
      }
      glow(x,y-34,24,'#57ffe929');
    }
  }
  function gate(x,open) {
    rect(x-26,131,57,83,'#0e1b2b');rect(x-22,140,48,74,'#effebf');
    rect(x-23,130,51,10,'#33595b');words('EXIT',x-8,138,8,'#d8ffbb');
    for(let n=0;n<12*(1-open);n++){
      rect(x-22,141+n*6,48,6,'#273b50');rect(x-22,141+n*6,48,1,'#657889');
    }
    glow(x,186,66,'#ffe388'+Math.round(open*140).toString(16).padStart(2,'0'));
    rect(x-20,133,5,4,open?'#49efa3':'#ff4e63');
  }
  // A small jointed runner. Feet and hands swing in opposite phases.
  function runner(x,y,pace,air,cheer,slide){
    g.save();g.translate(Math.round(x),Math.round(y));
    if(slide){
      // The leading boot stays out while Kit ducks below the load.
      rect(-6,-9,24,9,'#131d35');rect(3,-7,14,4,'#325078');
      rect(15,-9,5,7,'#162038');rect(18,-8,2,7,'#d59e76');
      rect(-7,-16,15,12,'#101427');rect(-6,-16,12,10,'#ed8729');
      rect(-5,-9,11,2,'#ffd766');rect(-14,-16,11,5,'#51eaca');
      rect(-4,-26,15,12,'#17243c');rect(0,-24,11,8,'#ffc586');
      rect(7,-22,2,4,ink);rect(-6,-26,20,3,'#ffb429');
      rect(-4,-30,13,5,'#f9b627');rect(-3,-30,6,1,'#ffef9f');
      stroke(-6,-13,-13,-6,'#f49b26',4);rect(-15,-4,5,4,'#ffdc9b');
      g.restore();return;
    }
    let stride=pace?Math.sin(time*16):0;
    for(let d of [-1,1]){
      const footX=Math.round(d*(4+stride*7)), lift=air?(d===1?10:4):Math.round(Math.max(0,d*stride)*5);
      const pants=d===1?'#34517a':'#202f53';
      stroke(-3,-16,footX-3,-6-lift,'#0d162a',6);
      stroke(-2,-16,footX-2,-6-lift,pants,4);
      rect(footX-3,-5-lift,8,5,'#101932');rect(footX-2,-2-lift,8,1,'#ae7757');
    }
    const bob=Math.round(pace?Math.abs(stride)*2:Math.sin(time*3)*.65);
    g.translate(0,bob); if(pace)g.transform(1,0,-.08,1,0,0);
    rect(-8,-28,16,15,'#151931');rect(-7,-28,14,13,'#c96122');
    rect(-4,-27,10,9,'#feac29');rect(-6,-18,13,2,'#ffec93');rect(3,-27,1,9,'#8a4023');
    rect(-11,-37,2,12,'#0f2030');rect(-13,-28,8,13,'#111831');
    rect(-12,-27,6,9,'#387787');rect(-12,-24,5,2,'#8bd6c3');
    rect(-10,-31,17,5,'#07656a');rect(-9,-31,15,3,'#40e2bf');
    stroke(-9,-30,-16-Math.abs(stride)*3,-32+Math.sin(time*6)*2,'#30cda8',3);
    const handX=cheer?-16:Math.round(-5-stride*6),handY=cheer?-39:(air?-29:-20);
    stroke(-7,-26,handX-2,handY,'#111831',6);
    stroke(-6,-27,handX-1,handY,'#ffb52e',4);
    rect(handX-1,handY,4,4,'#ffdf9c');
    rect(-9,-43,18,13,'#1a172a');rect(-6,-32,14,3,'#231727');
    rect(-4,-40,12,9,'#e69060');rect(0,-39,8,7,'#ffc586');
    rect(7,-35,3,2,'#ffc586');rect(-7,-37,5,4,'#dc825f');
    rect(-7,-40,7,4,'#432036');rect(-9,-38,3,8,'#251d34');rect(-2,-39,6,2,'#412236');
    rect(4,-37,2,time%4<.14?1:3,'#141530');rect(5,-32,2,1,'#9b4536');
    rect(-10,-45,18,6,'#341d2b');rect(-8,-48,13,4,'#341d2b');
    rect(-9,-44,16,4,'#ee831f');rect(-7,-47,12,5,'#ffbd30');
    rect(-6,-47,8,1,'#fff5b0');rect(-4,-45,1,4,'#e69026');
    rect(-10,-41,22,2,'#ffc636');rect(1,-39,11,1,'#9d4125');
    rect(-9,-39,5,6,'#112839');rect(-8,-38,3,4,'#65cbbb');
    g.restore();
  }

  let offset=0;
  function size(){
    const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    width=Math.round(Math.max(260,Math.min(720,ratio*310)));
    height=Math.round(width/Math.max(.25,ratio));
    offset=Math.round(height*(ratio<1 ? .60 : .69))-ground;
    if(home&&ratio<1)offset+=Math.min(72,Math.round(height*.1));
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;canvas.height=height;ctx.imageSmoothingEnabled=false;
    }
  }
  function hazard(x){
    rect(x-17,210,36,4,ink);rect(x-13,201,4,11,'#172841');rect(x+10,201,4,11,'#172841');
    rect(x-19,194,38,12,'#1c1c31');rect(x-17,196,34,8,'#ffbb51');
    for(let i=0;i<4;i++)stroke(x-17+i*8,201,x-13+i*8,196,ink,3);
    for(let d of [-1,1]){
      rect(x+d*13-2,190,5,4,'#ff6035');
      if(time%1<.58)glow(x+d*13,191,12,'#fe482bbb');
    }
  }
  function crossing(x){
    // The second crossing leaves room underneath, never above.
    const low=178;
    if(pier||indoor){
      const top=low-33;
      for(const d of [-27,27]){
        stroke(x+d,top,x+d*.6,34,ink,2);
        stroke(x+d,top,x+d*.6,34,'#846266');
      }
      rect(x-32,top-5,64,5,ink);
      container(x-39,low,indoor?'#a56231':'#a4453b','SLOGX');
    }else{
      rect(x-33,low-10,69,10,ink);
      rect(x-31,low-8,65,6,'#fcaf44');
      for(let j=0;j<7;j++)stroke(x-30+j*9,low-5,x-27+j*9,low-8,ink,3);
      if(roof){
        rect(x-31,low-29,64,19,'#243656');
        for(let j=0;j<5;j++)rect(x-25+j*11,low-27,7,14,'#6886a0');
        for(let j of [-22,22])rect(x+j,7,2,142,ink);
      }else{
        rect(x-36,low-57,75,47,ink);
        rect(x-34,low-55,71,42,'#266575');
        words('TUNNEL',x-18,low-41,10,'#d9fff0');
        for(let j of [-28,31])rect(x+j,low-10,3,46,ink);
        for(let j of [-16,0,16]){
          stroke(x+j-4,low-29,x+j,low-24,'#adffcf',2);
          stroke(x+j+4,low-29,x+j,low-24,'#adffcf',2);
        }
      }
    }
    for(let d of [-1,1]){
      rect(x+d*27-2,low-4,5,4,'#ff4930');
      glow(x+d*27,low-3,11,'#ff4328c0');
    }
  }
  function rescue(x,open){
    // Dispatch sends a vehicle into the scene after the player makes the call.
    if(!open)return;
    const pos=Math.floor(x+48+290*(1-open)**2);
    if(topic==='terminal'||topic==='autonomy'||topic==='visit'){
      rect(pos,168,108,41,ink);rect(pos+2,170,104,35,'#ffc15b');
      rect(pos+2,188,104,9,'#2d8e91');rect(pos+3,172,19,21,'#223253');
      for(let i=0;i<5;i++)rect(pos+26+i*16,172,13,13,'#244261');
      rect(pos+24,189,14,16,ink);rect(pos+26,190,10,12,open===1?'#ffe5ae':'#2d435a');
      for(let j of [14,89]){oval(pos+j,207,7,7,ink);oval(pos+j,207,3,3,'#9b95a1')}
    }else{
      g.save();g.translate(pos+(snow?110:31),214);g.scale(-1,1);
      if(snow)truck(0,0,'#2d8894');
      else vehicle(0,0);
      g.restore();
    }
    glow(pos,201,23,'#fff5a387');
  }
  function frame(t,state){
    time=t;
    const {player,run,jump,slide,goal,items,open,won}=state;
    const x=home?Math.round(width*.73):player;
    camera=home?0:Math.round(Math.max(0,x-width*.34));
    g.save();rect(0,0,width,height,night);g.translate(0,offset);
    rect(0,ground,width,height,'#0b1325');
    g.drawImage(sky,-Math.floor(camera*.08),0);
    const sun=Math.round(width*(home ? .66 : .69)-camera*.08);
    glow(sun,90,90,'#ffd28960');oval(sun,90,29,29,roof||fog?'#fff5dc':'#ffe6a0');
    for(let j=0;j<5;j++)rect(sun-31,92+j*5,62,1+j*.35,lower+'b3');
    if(!indoor){
      for(let i=0;i<4;i++){
        const bx=width-((time*10+i*13+camera*.32)%(width+70));
        const by=60+Math.sin(i*9+time)*7,wing=Math.sin(time*5+i)*2;
        stroke(bx-3,by+wing,bx,by,mid);stroke(bx,by,bx+3,by+wing,mid);
      }
    }
    g.drawImage(skyline,-Math.floor(camera*.24),0);
    g.drawImage(landscape,-Math.floor(camera*.52),0);
    if(!pier&&!roof&&!indoor){
      const vx=(time*60-camera*.52+1800)%(width+120)-60;
      g.save();g.scale(.6,.6);vehicle(vx/.6,246);g.restore();
    }
    if(fog)for(let i=0;i<8;i++)glow(width-(i*131+time*16)%(width+60),168,116,'#97daba50');
    g.translate(-camera,0);g.drawImage(track,0,0);
    if(home){
      carton(x+44,ground,36,32);carton(x+75,ground,24,21);
      carton(x+50,ground-32,21,17);
    }else{
      stops.forEach((s,i)=>prop(items[i][0],s));
      hazard(barriers[0]);crossing(barriers[1]);
      gate(exit,open);
      if(!['warehouse','trade','drone'].includes(topic))rescue(exit,open);
    }
    if((roof||home)&&!won){
      const landing=items[2]?.[0]==='locker'?Math.min(1,Math.max(0,(x-640)/160)):0;
      const bob=Math.sin(time*2.7)*4;
      const dx=home?x+18:(x+Math.sin(time*1.6)*23)*(1-landing)+stops[2]*landing+open*193;
      const dy=home?(width<=height?132:99)+bob:(94+bob)*(1-landing)+151*landing-open*180;
      if(!home&&landing<1)for(let i=0;i<ground-dy-12;i++)rect(dx-3-i*.23,dy+12+i,7+i*.46,1,'#97fef61e');
      if(landing<1||!open)drone(dx,dy,home?1.18:1,landing===1);
    }
    if(goal){
      glow(goal,184,47,'#ffe35550');
      const yy=142+Math.sin(time*5)*3;
      for(let n=-6;n<=6;n++)rect(goal-6+Math.abs(n),yy+n,13-2*Math.abs(n),1,'#ffe484');
      rect(goal-1,yy-3,3,6,'#8e491b');
      for(let j=0;j<8;j++){
        const phase=(j*31+time*15)%48;
        rect(goal+Math.sin(j*13+time)*24,211-phase,1,2,'#ffde72');
      }
    }
    oval(Math.round(x),ground-1,15,2,'#0c1229af');
    if(run&&!jump)for(let i=0;i<4;i++){
      const n=(time*44+i*6)%20;rect(x-5-n,ground-2-n*.34,3,2,'#ffdb9266');
    }
    runner(x,ground-jump,run,jump>0,won,slide);
    if(rainy||snow){
      for(let i=0;i<130;i++){
        let ax=(i*383-time*(snow?9:58)+camera*.68)%width;
        const ay=(i*677+time*(snow?24:270))%height-offset;
        if(ax<0)ax+=width;
        if(snow)rect(ax+camera+Math.sin(time+i)*6,ay,1+(i%3===0),1,'#e2f5ffaf');
        else stroke(ax+camera,ay,ax+camera-2,ay+6,'#b8e4ff52');
      }
    }
    if(won)for(let j=0;j<50;j++){
      rect(x+Math.sin(j*13)*86,ground-122+(j*19+time*35)%123,2,3,['#ffce4d','#83ffe3','#ff8a59'][j%3]);
    }
    g.restore();
    return {left:(goal-camera)/width*100,top:(ground+offset)/height*100,unit:canvas.clientHeight/height};
  }
  const barriers=stops.slice(0,2).map(s=>s+94);
  size();
  return {size,frame,stops,barriers,exit};
}
// The journal remains the default document when scripts or Canvas are unavailable.
const game=document.getElementById('play');
const journal=document.getElementById('journal');
const data=JSON.parse(document.getElementById('episode-data').textContent);
const {year,episodes,story,index}=data;
const home=!story;
const episode=episodes[index];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const $=s=>game.querySelector(s);
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const local=path=>path+(location.protocol==='file:'?'index.html':'');
const other=year==='2026'?'2025':'2026';
const order=n=>String(n+1).padStart(2,'0');
const key='slogx/'+year+'/dispatch/';
function mark(name,value){
  try{
    if(value===undefined)return localStorage.getItem(key+name);
    if(value===null)localStorage.removeItem(key+name);
    else localStorage.setItem(key+name,value);
  }catch{ /* Storage is optional. */ }
}
const icons={
  menu:'M3 5h18M3 12h18M3 19h18',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  sound:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6M19 6q6 6 0 12',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5M21 10l-5 5',
  next:'M4 12h16M13 5l7 7-7 7',
  close:'M5 5l14 14M19 5L5 19',
  radio:'M4 9h16v11H4z M6 9V3 M9 13h7M9 16h3 M12 5q3-4 6 0'
};
const icon=name=>'<svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="'+icons[name]+'"/></svg>';
function logo(){
  const glyphs={
    L:[16,16,16,16,16,16,31],A:[14,27,27,27,31,27,27],S:[15,24,24,14,3,3,30],
    T:[31,31,4,4,4,4,4],D:[30,27,27,27,27,27,30],I:[31,14,14,14,14,14,31],
    P:[30,27,27,30,24,24,24],C:[15,24,24,24,24,24,15],H:[27,27,27,31,27,27,27]
  };
  return '<svg viewBox="0 0 47 17" role="img" aria-label="Last Dispatch">'+['LAST','DISPATCH'].map((word,i)=>{
    let d='';
    [...word].forEach((letter,col)=>glyphs[letter].forEach((line,row)=>{
      for(let j=0;j<5;j++)if(line&(16>>j))d+='M'+(col*6+j)+' '+(row+9*i)+'h1v1h-1z';
    }));
    return '<path d="'+d+'" fill="#1b1529" stroke="#1b1529" stroke-width=".58" transform="translate(0 .55)"/><path d="'+d+'" fill="'+(i?'#ffc04a':'#fff4d8')+'"/>';
  }).join('')+'</svg>';
}
// Two original radio portraits, drawn with the same palette as the runner.
function portrait(nia){
  const colors=['transparent','#151735','#472741','#ed925e','#ffc689',nia?'#529da8':'#e6842e',nia?'#82fff1':'#ffce46','#fff1cc'];
  const rows=nia?[
    '....aaaaaa....','..aabbbbbaa...','.abbbbbbbbba..','.abbbbbbbbbba.','abbdddbdddbba.','abedddddddeba.','aeedadddadeea.','aeedcdddcdeea.','abbdddddddbba.','abbbcdddcbbba.','.abbacccabba..','..aefffffea...','.aefeeffefea..','aefeeeffeeefa.'
  ]:[
    '....aaaaaa....','...afffffea...','..affffeeeea..','..aeeeeeeeea..','.affffffffffa.','.abbbddddddba.','.aebcdaddadba.','.afbcdaddadba.','.aebcddddddba.','..aabcddddca..','....afcccfa...','...affffffea..','..aeeafffaeea.','.aefeaeeeaefa.'
  ];
  return '<svg class="g-face" aria-hidden="true" viewBox="0 0 14 14">'+rows.map((row,y)=>[...row].map((v,x)=>v==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+colors['.abcdefg'.indexOf(v)]+'"/>').join('')).join('')+'</svg>';
}
game.innerHTML=`
  <canvas aria-hidden="true"></canvas><div class="g-shade"></div>
  <div class="g-top">
    ${home?`<div class="g-brand">SLOGX <span> / </span> ${year}</div>`:`
    <button class="g-icon g-menu" aria-label="Episodes" title="Episodes">${icon('menu')}</button>
    <div class="g-episode"><b>${order(index)}</b> ${escape(episode.title)}</div>`}
    <div class="g-tools">
      ${home?`<a href="${local(data.switchYear)}" class="g-tool">Play ${other}</a>`:
        '<button class="g-log g-tool" aria-label="Collected clues" title="Collected clues"></button>'}
      <button class="g-icon g-audio"></button>
      <a href="${home?'#sessions':'#intro'}" title="Course journal" class="g-icon" aria-label="Course journal">${icon('book')}</a>
    </div>
  </div>
  ${home?`<div class="g-title">
    <div class="g-kicker">Introduction to Smart Logistics</div>
    ${logo()}
    <div class="g-tag">Find clues. Make the call. Get out.</div>
    <div class="g-links"><a class="g-yellow g-start"></a>
    <button class="g-menu">${icon('menu')} Episodes</button></div>
  </div>`:`
  <button class="g-target" hidden><span></span></button>
  <div class="g-dialogue" aria-live="polite" aria-atomic="true"></div>`}
  <dialog aria-labelledby="g-heading"><div class="g-pop"></div></dialog>`;
const canvas=$('canvas');
if(!canvas.getContext('2d',{alpha:false}))return;
const world=makeWorld(canvas,home?'terminal':episode.topic,home);
const dialog=$('dialog');
const target=$('.g-target');
const box=$('.g-dialogue');
const scene={player:125,jump:0,run:false,open:0,won:false,items:story?.items||[],goal:0};
let step=0,collected=0,heard=null,mode=home?'title':'intro',motion=null;
let elapsed=0,raf=0,last=0;
let muted=mark('mute')!=='no',audio;
function tune(notes){
  if(muted||!window.AudioContext)return;
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume();
    notes.forEach((hz,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.088;
      osc.type='triangle';osc.frequency.value=hz;
      gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.22);
      osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.24);
    });
  }catch{ /* The game can always continue silently. */ }
}
function speaker(){
  const b=$('.g-audio');
  b.innerHTML=icon(muted?'mute':'sound');
  b.title=muted?'Enable sound':'Mute sound';
  b.setAttribute('aria-label',b.title);
}
speaker();
$('.g-audio').onclick=()=>{muted=!muted;mark('mute',muted?'yes':'no');speaker();tune([392,523])};
function startLink(){
  const pending=episodes.filter(e=>!mark(e.key));
  const last=pending.find(e=>e.key===mark('last'));
  const next=last||pending[0]||episodes[0];
  const label=!pending.length?'Play again':last||pending.length<episodes.length?'Continue':'Start game';
  $('.g-start').href=local(next.path);
  $('.g-start').innerHTML='▶ &nbsp;'+label;
}
function popup(list){
  const header=list?'Episodes · '+year:'Clues · '+collected+' / 3';
  const lines=list?episodes.map((e,i)=>`<a class="g-row" href="${local(e.path)}" ${index===i?'aria-current="page"':''}>
    <b>${mark(e.key)?'★':order(i)}</b><span>${escape(e.title)}<small>${escape(e.name)}</small></span>${icon('next')}</a>`).join('')
    :story.items.slice(0,collected).map(it=>'<p><b>'+escape(it[1])+'</b>'+escape(it[2])+'</p>').join('')||
      '<p>Tap the glowing object to inspect it. Each clue you find will appear here.</p>';
  $('.g-pop').innerHTML=`<div class="g-heading"><strong id="g-heading">${header}</strong><button class="g-icon g-close" aria-label="Close">${icon('close')}</button></div>
      ${lines}
      ${!list&&heard!==null?'<p><b>Nia · '+(data.reports?'Student synthesis':'Field notes')+'</b>'+escape(data.views[heard].text)+' <a href="#work-'+data.finding+'">Explore both ↗</a></p>':''}
      <div class="g-poplinks">${list?`<a href="${local(data.switchYear)}">Play ${other}</a>`:'<a href="#work">Class notes</a><a href="#analysis">Synthesis</a>'}
      ${home?'':`<a href="${local(data.home)}">Title screen</a><button class="g-reset">Restart</button>`}</div>
      <small>Kit and Nia are fictional students. Their emergencies are invented. Nia shares ideas from anonymized student work and course observations.</small>`;
  $('.g-close').onclick=()=>dialog.close();
  if(!home)$('.g-reset').onclick=()=>{dialog.close();begin()};
  dialog.showModal();
  dialog.scrollTop=0;
}
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a'))dialog.close()};
dialog.onclose=()=>{last=0;paint()};
$('.g-menu').onclick=()=>popup(true);
if(!home)$('.g-log').onclick=()=>popup(false);
function paint(){
  if(game.hidden||dialog.open)return;
  const {left,top,unit}=world.frame(reduced.matches?1.5:elapsed,scene);
  if(scene.goal){
    target.style.left=left+'%';
    target.style.top=top+'%';
    target.style.height=(84*unit)+'px';
    target.style.setProperty('--shift',Math.min(0,canvas.clientWidth*(1-left/100)-target.offsetWidth/2-9)+'px');
  }
  if(!raf&&(!reduced.matches||motion))raf=requestAnimationFrame(loop);
}
function loop(t){
  raf=0;
  if(game.hidden||dialog.open)return;
  const dt=last?Math.min(.06,(t-last)/1000):0;
  last=t;elapsed+=dt;
  if(motion){
    const {from,to,kind,finish,duration}=motion;
    motion.progress+=dt;
    const a=reduced.matches?1:Math.min(1,motion.progress/duration);
    scene.player=from+(to-from)*a;
    if(kind==='slide')scene.slide=Math.abs(scene.player-world.barriers[step])<53;
    if(kind==='leap'){
      const v=Math.max(0,1-Math.pow((scene.player-world.barriers[step])/62,2));
      scene.jump=v*46;
    }
    if(kind==='escape')scene.open=Math.min(1,a*2);
    if(a===1){
      motion=null;scene.run=false;scene.jump=0;scene.slide=false;finish();
    }
  }
  paint();
}
function move(to,kind,finish){
  enter(kind);
  scene.run=true;
  motion={kind,from:scene.player,to,progress:0,duration:Math.abs(to-scene.player)/162,finish};
  paint();
}
function enter(next){
  mode=next;
  game.dataset.mode=mode;
  target.hidden=true;box.hidden=true;box.replaceChildren();scene.goal=0;
  $('.g-log').innerHTML=[0,1,2].map(n=>n<collected?'<b>◆</b>':'◇').join(' ');
  $('.g-log').setAttribute('aria-label','Collected clues, '+collected+' of 3');
}
function promptAt(x,label,verb){
  scene.goal=x;
  target.hidden=false;
  target.querySelector('span').textContent=label;
  target.setAttribute('aria-label',verb+' '+label);
  paint();
}
function talk(name,line,nia=false){
  box.hidden=false;
  const actionable=!['choose','clear','call'].includes(mode);
  box.innerHTML=`<${actionable?'button':'div'} class="g-speech ${nia?'g-nia':''}">
    ${portrait(nia)}<span><b>${escape(name)}</b>${escape(line)}</span>
    ${actionable?'<i aria-hidden="true">▶</i>':''}</${actionable?'button':'div'}>`;
  if(actionable)$('.g-speech').onclick=advance;
  paint();
}
function begin(){
  collected=0;step=0;motion=null;heard=null;
  Object.assign(scene,{player:125,run:false,jump:0,slide:false,open:0,won:false});
  enter('intro');
  talk('Kit  /  '+episode.name,story.intro);
}
function seek(){
  enter('seek');
  promptAt(world.stops[step],story.items[step][1],'Inspect');
}
function inspect(){
  move(world.stops[step]-40,'inspect',()=>{
    collected=step+1;
    tune([659,988]);
    if(step===2){choose();return}
    enter(step===1?'call':'found');
    talk('Kit  /  '+story.items[step][1],story.items[step][2]);
    if(step===1){
      box.insertAdjacentHTML('beforeend','<div class="g-ask">'+icon('radio')+' Radio Nia · Pick a topic</div>');
      options(data.views.map(v=>v.label),i=>{
        heard=i;
        enter('radio');tune([784,698,784]);
        talk('Nia  /  '+(data.reports?'Student synthesis':'Field notes'),data.views[i].text,true);
      });
    }
  });
}
function barrier(){
  move(world.barriers[step]-62,'run',()=>{
    enter('jump');promptAt(world.barriers[step],step===0?'Jump':'Slide under','Tap to');
  });
}
function options(labels,select){
  const answers=document.createElement('div');answers.className='g-links';
  labels.forEach((action,i)=>{
    const b=document.createElement('button');
    b.textContent=action;
    b.onclick=()=>select(i);
    answers.append(b);
  });
  box.append(answers);
}
function choose(){
  enter('choose');
  talk('Kit  /  Make the call',story.items[step][2]);
  options(story.actions,i=>{
    if(i!==story.correct){
      tune([233,175]);enter('retry');talk('Kit  /  Try again',story.miss);return;
    }
    tune([392,494,587,784]);
    move(world.exit,'escape',win);
  });
}
function win(){
  scene.won=true;
  mark(episode.key,'cleared');
  const next=episodes.slice(index+1).find(e=>!mark(e.key))||episodes.find(e=>e!==episode&&!mark(e.key));
  mark('last',next?.key||null);
  enter('clear');
  talk('Escaped!  /  '+episode.title,story.end);
  const onward=`<a class="g-yellow g-next" href="${local(next?.path||data.home)}">${next?'Next episode':'Title screen'} ${icon('next')}</a>`;
  box.insertAdjacentHTML('beforeend',`<div class="g-links">${onward}<button class="g-debrief">Call Nia</button></div>`);
  $('.g-debrief').onclick=()=>{
    tune([659,784]);
    talk('Nia  /  What we learned',story.lesson,true);
    box.insertAdjacentHTML('beforeend',`<div class="g-links">${onward}<a href="#analysis">Synthesis</a></div>`);
  };
  tune([523,659,784,1047]);
}
function advance(){
  if(dialog.open||game.hidden||motion||home)return;
  switch(mode){
    case 'intro':seek();break;
    case 'seek':inspect();break;
    case 'found':
    case 'radio':barrier();break;
    case 'jump':
      tune([330,494,659]);
      move(world.stops[step+1]-128,step===0?'leap':'slide',()=>{step++;seek()});
      break;
    case 'retry':choose();break;
  }
}
function resize(){
  if(game.hidden)return;
  world.size();paint();
}
function surface(){
  const show=!location.hash||location.hash==='#play';
  game.hidden=!show;journal.hidden=show;
  document.body.classList.toggle('playing',show);
  if(!show){if(dialog.open)dialog.close();return}
  if(home)startLink();else mark('last',episode.key);
  last=0;resize();
  if(location.hash==='#play')game.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{
  if(game.hidden||dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  if(e.key==='Escape'){e.preventDefault();popup(true);return}
  if((mode==='choose'||mode==='call')&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();box.querySelectorAll('button')[Number(e.key==='ArrowRight')].focus();return;
  }
  if(e.target.closest('a,button')||![' ','Enter','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  if(home)$('.g-start').click();
  else if(mode==='choose'||mode==='call')box.querySelector('button').focus();
  else if(mode==='clear')$('.g-next').click();
  else advance();
});
if(!home){
  target.onclick=advance;
  canvas.onclick=advance;
  begin();
}
window.addEventListener('resize',resize);
new ResizeObserver(resize).observe(canvas);
window.addEventListener('hashchange',surface);
window.addEventListener('pageshow',surface);
journal.querySelector('.return-game').hidden=false;
surface();
})();
