// A fictional spiral survey. The star catalogue is exact, the sky is imagined.
const Sky = (() => {
  const {cos,sin,exp,sqrt,PI,floor,hypot} = Math;
  function sequence(seed) {
    return () => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const phase = r => 3.05*Math.log(.12+r);
  const tilt = -.46;
  const ct = cos(tilt), st = sin(tilt);
  const targets = [
    [[.31,.229],[.751,.323],[.242,.618],[.667,.766]],
    [[.367,.728],[.194,.372],[.656,.214],[.806,.582]],
    [[.236,.492],[.485,.19],[.73,.698],[.4,.8]],
    [[.205,.686],[.422,.299],[.795,.421],[.564,.768]],
    [[.345,.188],[.165,.53],[.609,.817],[.777,.286]]
  ];
  function catalogue(stars, chapters) {
    const labels = new Map();
    chapters.forEach((c,i) => c.options.forEach((p,j) => labels.set(p,targets[i][j])));
    return stars.map(p => {
      const rand = sequence(Math.imul(p, 2654435761));
      const r = .04+rand()**.84 * 1.03;
      const a = phase(r) + (rand() < .5 ? PI : 0) + (rand()+rand()+rand()-1.5)*.71;
      const u = r*cos(a), v = .72*r*sin(a);
      let x = .5 + .47*(u*ct-v*st), y = .5 + .47*(u*st+v*ct);
      if (rand() < .28) { x=rand(); y=rand(); }
      if (labels.has(p)) [x,y] = labels.get(p);
      return {p,x,y,size:.28+rand()**12*1.65, warm:rand() < .32, power:rand()};
    });
  }

  const rng = sequence(137);
  const noise = Float32Array.from({length:65536},rng);
  function cloud(x,y) {
    const i=floor(x), j=floor(y);
    let u=x-i, v=y-j;
    u=u*u*(3-2*u); v=v*v*(3-2*v);
    const a=(i&255)+((j&255)<<8), b=((i+1)&255)+((j&255)<<8);
    return (noise[a]*(1-u)+noise[b]*u)*(1-v)
      + (noise[(a+256)&65535]*(1-u)+noise[(b+256)&65535]*u)*v;
  }

  // Two winding arms, broken into filaments with multi-scale value noise.
  function mist(ctx, size) {
    const field=ctx.createImageData(size,size);
    const pixels=field.data;
    for (let j=0;j<size;j++) for(let i=0;i<size;i++) {
      const k=(j*size+i)*4;
      const x=(i/size-.5)/.47, y=(j/size-.5)/.47;
      const u=x*ct+y*st, v=(y*ct-x*st)/.72;
      const r=hypot(u,v);
      const radius=hypot(x,y);
      const edge=Math.min(1,Math.max(0,(1.06-radius)*4));
      if (!edge) { pixels[k+3]=255; continue; }
      const angle=Math.atan2(v,u)-phase(r);
      const dx=r*cos(angle), dy=r*sin(angle);
      const fog=cloud(8*x,8*y)-.5;
      const grain=cloud(49*dx,49*dy)*.33 + cloud(103*dx,103*dy)*.24
        + cloud(230*x,230*y)*.23 + cloud(564*x,564*y)*.20;
      const density=cloud(dx*12,dy*21)*.37+grain*.63;
      const arms=sin(angle+fog*.63+grain*.48);
      const light=exp(-arms*arms*7)*.7+exp(-arms*arms*1.5)*.3;
      const lane=1-.82*exp(-((arms+.19)**2)*95);
      const halo=exp(-r*r*1.64);
      const gas=(.124+.95*light)*lane*halo*density**3.6*10;
      const warmth=Math.max(0,Math.min(1,.39+.42*cos(angle+.5)+fog*.9));
      const blue=gas*(1-warmth), gold=gas*warmth;
      const core=exp(-r*r*34)*(.19+density)+exp(-r*r*310)*1.2;
      const haze=(fog+.55)*halo*(.2+grain);
      pixels[k]=edge*(blue*54+gold*230+core*244+haze*36);
      pixels[k+1]=edge*(blue*110+gold*99+core*171+haze*30);
      pixels[k+2]=edge*(blue*227+gold*41+core*89+haze*82);
      pixels[k+3]=255;
    }
    ctx.putImageData(field,0,0);
  }
  function bloom(ctx,x,y,r,colour) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,colour);
    gradient.addColorStop(1,colour+'00');
    ctx.fillStyle=gradient;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function flare(ctx,x,y,r,colour) {
    ctx.beginPath();
    ctx.moveTo(x,y-r);
    ctx.quadraticCurveTo(x,y,x+r*.75,y);
    ctx.quadraticCurveTo(x,y,x,y+r);
    ctx.quadraticCurveTo(x,y,x-r*.75,y);
    ctx.quadraticCurveTo(x,y,x,y-r);
    ctx.fillStyle=colour;
    ctx.fill();
  }
  function draw(ctx,size,stars) {
    mist(ctx,size);
    ctx.save();
    const unit=size/1000;
    ctx.scale(unit,unit);
    ctx.globalCompositeOperation='lighter';
    for(const star of stars) {
      const x=star.x*1000, y=star.y*1000, r=star.size;
      const colour=star.warm?'#ffba73':'#95caff';
      if(r>1.36) {
        ctx.globalAlpha=.19+star.power*.15;
        bloom(ctx,x,y,r*4.6,colour);
        if(star.power>.66) flare(ctx,x,y,r*6.2,colour);
      }
      ctx.globalAlpha=.31+star.power*.65;
      ctx.fillStyle=r>1.4?'#fffce4':colour;
      ctx.beginPath();ctx.arc(x,y,r*.74,0,2*PI);ctx.fill();
    }
    ctx.globalAlpha=.55;
    bloom(ctx,500,500,95,'#ffac52');
    ctx.restore();
  }
  return {catalogue,draw};
})();
if(typeof module !== 'undefined') module.exports=Sky;
