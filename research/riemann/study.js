import * as T from './three.module.min.js';

const green=0x1f5d3e, orange=0xc74717, ink=0x62523b;
const V=(...a)=>new T.Vector3(...a);
const clamp=T.MathUtils.clamp;
function mount(index) {
  const f=document.querySelectorAll('figure')[index-1], flat=f.querySelector('canvas');
  const slice=index===10, inputs=[...f.querySelectorAll('input')];
  let renderer;
  try {renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})}
  catch {return} // Original diagrams remain usable without WebGL 2.
  const canvas=renderer.domElement, scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const stage=document.createElement('div'),bar=document.createElement('div'),note=document.createElement('p');
  stage.className='stage';bar.className='labbar';note.className='labnote';
  stage.append(canvas);flat.before(bar,stage,note);
  f.querySelector('div').classList.add('slice');
  const labels=[];
  function label(str,p){
    const el=document.createElement('span');el.textContent=str;stage.append(el);labels.push([el,V(...p)]);
  }
  function button(str,run){
    const b=document.createElement('button');b.type='button';b.textContent=str;b.onclick=run;bar.append(b);return b;
  }
  let yaw,pitch,zoom,frame;
  function reset(){yaw=slice ? .56 : -.54;pitch=slice ? .56 : .63;zoom=1;render()}
  function render(){
    if(frame||stage.hidden)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const w=stage.clientWidth,h=stage.clientHeight;
      if(!w||!h)return;
      renderer.setSize(w,h,false);
      const half=Math.max(slice?4.65:5.75,7*h/w)/zoom;
      camera.top=half;camera.bottom=-half;camera.right=half*w/h;camera.left=-camera.right;
      const center=V(0,slice?1.05:1.85,0);
      camera.position.setFromSphericalCoords(22,Math.PI/2-pitch,yaw).add(center);
      camera.lookAt(center);camera.updateProjectionMatrix();renderer.render(scene,camera);
      for(const [el,v] of labels){
        const p=v.clone().project(camera);
        el.style.left=(1+p.x)*w/2+'px';el.style.top=(1-p.y)*h/2+'px';
      }
    });
  }
  function view(on){
    stage.hidden=note.hidden=!on;flat.hidden=on;
    for(const b of tools)b.hidden=!on;
    three.setAttribute('aria-pressed',on);two.setAttribute('aria-pressed',!on);
    if(on)render();else plots[index-1]();
  }
  const three=button('3D',()=>view(true)),two=button('平面',()=>view(false));
  const tools=[button('−',()=>scale(.83)),button('＋',()=>scale(1.2)),button('复位',reset)];
  tools[0].className='gap';tools[0].setAttribute('aria-label','缩小');tools[1].setAttribute('aria-label','放大');
  function scale(k){zoom=clamp(zoom*k,.65,2.8);render()}
  function rotate(dx,dy){yaw-=dx*.009;pitch=clamp(pitch+dy*.009,.08,1.52);render()}
  canvas.tabIndex=0;canvas.setAttribute('aria-label',(slice?'阶梯体积':'ζ 的模曲面')+'，拖动或按方向键旋转');
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))rotate(e.movementX,e.movementY)};
  canvas.onkeydown=e=>{
    if(e.key.startsWith('Arrow')){e.preventDefault();rotate(({ArrowLeft:-14,ArrowRight:14})[e.key]||0,({ArrowUp:14,ArrowDown:-14})[e.key]||0)}
  };
  function preset(name,a,b){
    button(name,()=>{inputs[0].value=a;if(b!=null)inputs[1].value=b;inputs[0].dispatchEvent(new Event('input',{bubbles:true}))});
  }
  function line(points,color,group=scene,overlay=false){
    const g=new T.BufferGeometry().setFromPoints(points.map(p=>V(...p)));
    const l=new T.Line(g,new T.LineBasicMaterial({color,depthTest:!overlay}));
    if(overlay)l.renderOrder=4;
    group.add(l);return l;
  }
  function mesh(coords,indices,options,group){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setIndex(indices);g.computeVertexNormals();
    const obj=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,...options}));group.add(obj);return obj;
  }
  const light=new T.DirectionalLight(0xfff9eb,2.2);light.position.set(4,9,5);
  scene.add(light,new T.HemisphereLight(0xffffff,0xe7dbbe,1.85));
  const dynamic=new T.Group();scene.add(dynamic);
  function update(){
    dynamic.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});dynamic.clear();
    const [a,b]=inputs.map(i=>+i.value);
    if(slice)volume(a,b);else marker(a,b);
    render();
  }
  const X=x=>x-7,Z=y=>3-.66*y;
  function volume(a,b){
    const side=f.dataset.side==='1',H=x=>4*(2/x)**(b+1);
    for(let i=2;i<=11;i++){
      if(!la[i])continue;
      const front=Z(psi[i-1]),back=Z(psi[i]),selected=side&&i===a;
      const coords=[],indices=[],rim=[];
      for(let j=0;j<=(12-i)*16;j++){
        const x=i+j/16,u=X(x),h=H(x),k=j*4;
        coords.push(u,0,front,u,h,front,u,h,back,u,0,back);
        rim.push([u,h+.008,front]);
        if(j)for(let q=0;q<4;q++){
          const l=k+q,r=k+(q+1)%4;
          indices.push(l-4,l,r,r,r-4,l-4);
        }
      }
      const end=coords.length/3-4;
      indices.push(0,1,2,0,2,3,end,end+2,end+1,end,end+3,end+2);
      mesh(coords,indices,{color:selected?orange:(i%2?0x6bb498:0x9acbb0)},dynamic);
      line(rim,selected?orange:green,dynamic);
      line([[X(i),0,front],[X(i),H(i),front],[X(i),H(i),back],[X(i),0,back]],selected?orange:green,dynamic);
    }
    const x=X(a),z=Z(psi[a]),h=H(a);
    if(!side){
      const pts=[[x,0,3],[x,h,3],[x,h,z],[x,0,z]];
      const cut=mesh(pts.flat(),[0,1,2,0,2,3],{color:orange,transparent:true,opacity:.65,depthTest:false},dynamic);
      cut.renderOrder=2;
      line([...pts,pts[0]],orange,dynamic,true);
    }
    note.textContent='拖动旋转。图只画到 x = 12，高度按 x = 2 处归一化。'+(side?
      (la[a]?'橙色长条从 '+a+' 开始，宽 Λ('+a+') ≈ '+la[a].toFixed(3)+'，右端还会继续延伸。':a+' 不是质数幂，Λ('+a+') = 0，没有新的一层。试试竖切，之前的层还在。'):
      '橙色截面的宽 ψ('+a+') ≈ '+psi[a].toFixed(3)+'，实际高度为 '+a+' 的 −'+(b+1).toFixed(1)+' 次方 ≈ '+(a**(-b-1)).toFixed(5)+ '。');
  }
  const pos=(a,b,r)=>[(b-9)*.55,4*(r===Infinity?1:r/(1+r)),a];
  function sample(a,b){return a===1&&b===0?[Infinity,0]:zeta(a,b)}
  function terrain(){
    const coords=[],indices=[],colors=[],rows=120,cols=216;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const a=j/20-3,b=i/12,[r,h]=sample(a,b),k=j*(cols+1)+i;
      coords.push(...pos(a,b,r));
      colors.push(...new T.Color().setHSL(h/(2*Math.PI),.46,.16+.52*(r===Infinity?1:r/(1+r)),T.SRGBColorSpace).toArray());
      if(i&&j)indices.push(k-cols-2,k-1,k,k,k-cols-1,k-cols-2);
    }
    const surface=mesh(coords,indices,{vertexColors:true},scene);
    surface.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const path=[];
    for(let i=0;i<=cols;i++)path.push(pos(.5,i/12,sample(.5,i/12)[0]));
    // Draw a continuous highlighted cross-section through the sampled vertices.
    const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)));
    const band=new T.Mesh(new T.TubeGeometry(curve,520,.026,6,false),
      new T.MeshBasicMaterial({color:0xffd43b,depthTest:false}));
    band.renderOrder=3;scene.add(band);
    for(let i=0;i<=cols;i+=36){
      const section=[];
      for(let j=0;j<=rows;j++){
        const offset=3*(j*(cols+1)+i);
        section.push([coords[offset],coords[offset+1]+.008,coords[offset+2]]);
      }
      line(section,0x795e52);
    }
  }
  function marker(a,b){
    const p=pos(a,b,sample(a,b)[0]);
    const dot=new T.Mesh(new T.SphereGeometry(.14,18,12),new T.MeshBasicMaterial({color:orange,depthTest:false}));
    const halo=new T.Mesh(new T.SphereGeometry(.20,18,12),new T.MeshBasicMaterial({color:0xfff9dd,depthTest:false}));
    halo.position.set(...p);halo.renderOrder=5;dynamic.add(halo);
    dot.position.set(...p);dot.renderOrder=6;dynamic.add(dot);
    line([[p[0],0,p[2]],p],0x3b2819,dynamic,true);
    note.textContent='拖动旋转。高度为 |ζ| / (1 + |ζ|)，颜色表示相位，黄线标出实部 ½。'+(a===1&&!b?'极点处趋向无穷，图中把高度封顶为 1。':a===-2&&!b?'这里是负偶数零点，读数可能有舍入误差。':a===.5&&b===14.13?'第一个非平凡零点的虚部约为 14.134725，滑块只取到两位小数。':'橙点标出当前输入对应的高度。');
  }
  if(slice){
    preset('看 4',4);preset('看 6',6);
    for(let x=2;x<=12;x+=2){line([[X(x),0,3],[X(x),0,-3]],0xd6c6a8);label(x,[X(x),0,3.38])}
    label('x',[5.7,0,3]);label('ψ(x)',[-5,0,-3.3]);label('高度',[-5,4.36,3]);
    line([[-5,0,-3],[-5,0,3],[5.5,0,3]],ink);
  }else{
    preset('极点',1,0);preset('负偶数',-2,0);preset('首个零点附近',.5,14.13);
    terrain();
    for(let b=0;b<=18;b+=3){line([[pos(0,b,0)[0],0,-3],[pos(0,b,0)[0],0,3]],0xd6c6a8);label(b,[pos(0,b,0)[0],0,3.32])}
    line([[-4.95,0,-3],[-4.95,0,3],[4.95,0,3]],ink);
    label('虚部 t',[5.26,0,2.13]);label('实部 σ',[-4.9,0,-3.9]);
    for(let a of [-3,0,3])label(a,[-5.52,0,a]);
  }
  f.addEventListener('redraw',update);
  new ResizeObserver(render).observe(stage);
  reset();view(true);update();
}
for(const i of [10,14])mount(i);
