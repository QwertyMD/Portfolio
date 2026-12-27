import{A as e,B as t,Bt as n,G as r,Gt as i,I as a,N,O as s,Ot as c,P as l,R,T,U,Vt as p,Wt as m,Xt as y,_,_t as g,c as d,h,j,kt as D,n as S,t as C,tn as w,v,vt as E,x,zt as O}from"./stage-CtcllJHx.js";var k=[60,61.5,63.1,64.6,66.3,67.9,69.6,71.4,73.2,75,76.9,78.9,80.8,82.9,85,87.1,89.3,91.5,93.8,96.2,98.6,101.1,103.6,106.2,108.9,111.7,114.5,117.3,120.3,123.3,126.4,129.6,132.9,136.2,139.6,143.2,146.8,150.4,154.2,158.1,162.1,166.2,170.3,174.6,179,183.5,188.1,192.9,197.7,202.7,207.8,213,218.4,223.9,229.5,235.3,241.2,247.3,253.5,259.9,266.4,273.1,280,287,294.2,301.7,309.2,317,325,333.2,341.6,350.1,359,368,377.2,386.7,396.5,406.4,416.7,427.1,437.9,448.9,460.2,471.8,483.6,495.8,508.3,521.1,534.2,547.6,561.4,575.5,590,604.8,620,635.6,651.6,668,684.8,702,719.7,737.8,756.4,775.4,794.9,814.9,835.4,856.4,878,900.1,922.7,945.9,969.7,994.1,1019.1,1044.7,1071,1098,1125.6,1153.9,1182.9,1212.7,1243.2,1274.5,1306.5,1339.4,1373.1,1407.6,1443,1479.3,1516.6,1554.7,1593.8,1633.9,1675,1717.2,1760.4,1804.6,1850,1896.6,1944.3,1993.2,2043.3,2094.7,2147.4,2201.5,2256.8,2313.6,2371.8,2431.5,2492.6,2555.4,2619.6,2685.5,2753.1,2822.4,2893.4,2966.1,3040.8,3117.2,3195.7,3276.1,3358.5,3443,3529.6,3618.4,3709.4,3802.7,3898.4,3996.4,4097,4200,4305.7,4414,4525,4638.9,4755.6,4875,4995,5115,5235,5355,5475,5595,5715,5835,5955,6075,6195,6315,6435,6555,6675,6795,6915,7035,7155,7275,7395,7515,7635,7755,7875,7995,8115,8235,8355,8475,8595,8715,8835,8955,9075,9195,9315,9435,9555,9675,9795,9915,10035,10155,10275,10395,10515,10635,10755,10875,10995,11115,11235,11355,11475,11595,11715,11835,11955,12075,12195,12315,12435,12555,12675,12795,12915,13035,13155,13275,13395,13515,13635,13755,13875,13995,14115,14235,14355,14475,14595,14715,14835,14955,15075,15195,15315,15435,15555,15675,15795,15915,16035,16155,16275,16395,16515,16635,16755,16875,16995,17115,17235,17355,17475,17595,17715,17835,17955,18075,18195,18315,18435,18555,18675,18795,18915,19035,19155,19275,19395,19515,19635,19755,19875,19995,20115,20235,20355,20475,20595,20715,20835,20955,21075,21195,21315,21435,21555,21675,21795,21915,22035,22155,22275,22395,22515,22635,22755,22875,22995,23116.1,23242,23373,23509.3,23651,23798.5,23952,24111.6,24277.8,24450.6,24630.4,24817.4,25012.1,25214.6,25425.2,25644.4,25872.4,26109.7,26356.5,26613.3,26880.5,27158.5,27447.7,27748.6,28061.6,28387.3,28726.1,29078.7,29445.5,29827.1,30224.1,30637.1,31066.9,31506.9,31946.9,32386.9,32826.9,33266.9,33706.9,34146.9,34586.9,35026.9,35466.9,35906.9,36346.9,36786.9,37226.9,37666.9,38106.9,38546.9,38986.9,39426.9,39866.9,40306.9,40746.9,41186.9,41626.9,42066.9,42506.9,42946.9,43386.9,43826.9,44266.9,44706.9,45146.9,45586.9,46026.9],A=2134,b=25*Math.PI/180,M=76*Math.PI/180,o=16,P={west:-7020.9,east:38016,north:26206.3,south:-807.9},F=new w(.905,.423,-.047).normalize(),I=`
  uniform sampler2D uSky;
  vec2 skyAt(vec3 d){ float a = atan(d.x, -d.z); return vec2(.364 + (a - 1.5184)/6.2831853, 1. - (1.5707963 - asin(clamp(d.y, -.09, 1.)))/1.6650); }`;async function L(){let{width:t,height:n,data:r}=await v(`dashain/height.webp`),[i,a]=[t,n],N=new Int32Array(i*a).fill(-1),c=new Float32Array(i),l=new Float32Array(i);for(let e=0;e<i;e++){let n=-M+2*M*e/(t-.5);c[e]=Math.sin(n),l[e]=Math.cos(n)}let R=0;for(let e=0;e<a;e++)for(let n=0;n<i;n++)r[(e*t+n)*4+2]>128&&(N[e*i+n]=R++);let T=new Float32Array(R*3);for(let e=0;e<a;e++){let n=k[e];for(let a=0;a<i;a++){let s=N[e*i+a];if(s<0)continue;let R=(e*t+a)*4;T[s*3]=c[a]*n,T[s*3+1]=(r[R]<<8|r[R+1])/7-500-A,T[s*3+2]=-l[a]*n}}let U=new e(T,3),p=Math.ceil((i-1)/o),y=[];for(let t=0;t<o;t++){await x();let n=[],r=new s,c=new w;for(let e=0;e<a-1;e++)for(let a=t*p;a<Math.min(i-1,(t+1)*p);a++){let t=N[e*i+a],s=N[e*i+a+1],l=N[(e+1)*i+a],R=N[(e+1)*i+a+1];t<0||s<0||l<0||R<0||(n.push(t,s,l,s,R,l),r.expandByPoint(c.fromArray(T,t*3)).expandByPoint(c.fromArray(T,R*3)))}let l=new j;l.setAttribute(`position`,U),l.setIndex(new e(new Uint32Array(n),1)),l.boundingSphere=r.getBoundingSphere(new m),y.push(l)}return y}async function u(){let e=_(`dashain/sky.avif`,{repeat:!0}),t=_(`dashain/ground.avif`,{aniso:16}),a={uSky:{value:e},uGround:{value:t},uTime:{value:0},uSun:{value:F},uNoise:{value:S()}},N=new n,s=new g(new i(50,48,32),new p({uniforms:a,side:1,depthWrite:!1,depthTest:!1,vertexShader:`varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*vec4(mat3(viewMatrix)*position, 1.); gl_Position = p.xyww; }`,fragmentShader:`
        varying vec3 vD; ${I} uniform vec3 uSun; uniform float uTime;
        void main(){
          vec3 d = normalize(vD); vec2 uv = skyAt(d); vec2 dx = dFdx(uv), dy = dFdy(uv); dx.x = fract(dx.x + .5) - .5; dy.x = fract(dy.x + .5) - .5;
          vec3 c = textureGrad(uSky, uv, dx, dy).rgb;
          float s = max(dot(d, uSun), 0.);
          c = c*1.25 + vec3(1.,.86,.66)*(pow(s, 900.)*30. + pow(s, 40.)*.35);
          // Below the horizon there is only hillside; this part feeds the light on the terrace.
          c = mix(c, vec3(.10,.12,.07), smoothstep(-.02, -.10, d.y));
          gl_FragColor = vec4(c, 1.); }`}));s.frustumCulled=!1,s.renderOrder=-1,N.add(s);let l=await L(),R=new p({uniforms:a,side:2,vertexShader:`
        varying vec3 vP; varying vec2 vUv;
        void main(){ vP = position; float s = ${Math.sin(b).toFixed(6)}, c = ${Math.cos(b).toFixed(6)};
          float e = position.x*c - position.z*s, n = -position.x*s - position.z*c;
          vUv = vec2((e - (${P.west.toFixed(1)}))/${(P.east-P.west).toFixed(1)}, (n - (${P.south.toFixed(1)}))/${(P.north-P.south).toFixed(1)});
          gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,fragmentShader:`
        varying vec3 vP; varying vec2 vUv; uniform sampler2D uGround; uniform float uTime; uniform vec3 uSun; ${I} ${C}
        void main(){
          float dist = length(vP); vec3 v = vP/dist; float alt = vP.y + ${A.toFixed(1)};
          vec3 c = texture2D(uGround, vUv).rgb; float lum = dot(c, vec3(.3,.6,.1));
          float snow = smoothstep(.22, .55, lum)*smoothstep(3600., 4600., alt);
          // The satellite sees eleven metres to a pixel. Closer than that, trees.
          vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); if(dot(n, v) > 0.) n = -n;
          float near = smoothstep(9000., 900., dist);
          float woods = smoothstep(.0, .035, c.g - max(c.r, c.b)*.92)*(1. - snow);
          float px = dist*.0011;
          float a = vnoise(vP.xz*.085 + vP.y*.05), b = vnoise(vP.xz*.24 + vP.y*.16), e = vnoise(vP.xz*.62 + vP.y*.4);
          float tree = a*.45*smoothstep(12., 5., px) + b*.35*smoothstep(4., 1.6, px) + e*.3*smoothstep(1.6, .5, px);
          c *= 1. + (tree - .42)*near*mix(.55, 1.3, woods);
          // Crowns catch the sun on one side.
          vec2 q = vP.xz*.11 + vP.y*.03, w2 = vec2(.42, -.05); float lit = (vnoise(q + w2) - vnoise(q))*smoothstep(8., 3., px) + (vnoise(q*2.7 + w2) - vnoise(q*2.7))*.8*smoothstep(3.4, 1.2, px);
          c *= clamp(1. - lit*near*mix(.7, 2.2, woods), .25, 2.2);
          // Terraced fields follow the contours.
          float step_ = fract(alt*.11 + vnoise(vP.xz*.006)*3.); c *= 1. - smoothstep(.06, .16, lum)*(1. - snow)*near*.16*smoothstep(.25, .0, abs(step_ - .5))*smoothstep(5., 1.5, px);
          // Rock and ice keep their edges at a distance.
          float crag = fbm(vec2(vP.x + vP.z*.6, vP.y*1.4)*.012) - .47; c *= 1. + crag*.55*smoothstep(3000., 3900., alt)*(1. - snow*.55);
          float bare = smoothstep(.66, .40, abs(n.y) + (vnoise(vec2(vP.x + vP.z, vP.y)*.02) - .5)*.35)*snow; c *= mix(vec3(1.), vec3(.60,.58,.60), bare*.75);
          c *= mix(vec3(1.32,1.20,1.02), vec3(1.42,1.38,1.36), snow);

          // Air: blue over distance, thicker low down, brighter towards the sun.
          vec3 air = textureLod(uSky, skyAt(normalize(vec3(v.x, max(v.y, 0.)*.4 + .05, v.z))), log2(float(textureSize(uSky, 0).x)/96.)).rgb*1.2;
          float hazy = 1. - exp(-dist*(.000022 + .000030*exp(-max(alt - 1200., 0.)/1500.)));
          float s = max(dot(v, uSun), 0.);
          air += vec3(1.,.80,.55)*pow(s, 5.)*.35;
          c = mix(c, air*vec3(.86,.95,1.06), hazy*.92);

          // Morning cloud lying in the valleys.
          vec2 w = vP.xz*.00034 + vec2(uTime*.004, uTime*.0016); float roll = fbm(w + fbm(w*1.9 + 4.)*.8);
          float top = 1850. + roll*1500. + 260.*sin(vP.x*.0004);
          float mist = smoothstep(top, top - 900., alt)*smoothstep(1900., 6500., dist)*smoothstep(.30, .62, roll);
          float band = smoothstep(.56, .78, fbm(vec2(vP.x*.00028 + uTime*.006, vP.z*.0002 + 7.)))*smoothstep(260., 0., abs(alt - 3700. - 500.*vnoise(vP.xz*.0003)))*smoothstep(7000., 11000., dist);
          c = mix(c, air*1.05 + vec3(.30,.27,.24)*(.6 + .6*s), clamp(mist*.86 + band*.6, 0., .92));
          gl_FragColor = vec4(c, 1.); }`}),U=new r;for(let e of l)U.add(new g(e,R));return N.add(U),{scene:N,camera:new c(45,1,25,7e4),ready:[e,t],light(e){let t=new T(e);U.visible=!1;let n=t.fromScene(N,0,1,100);return U.visible=!0,t.dispose(),n},update(e){a.uTime.value=e}}}var z=1024,B=z/2,V=(e,t,...n)=>{e.fillStyle=t,e.beginPath(),n.forEach(([t,n],r)=>r?e.lineTo(t*z,n*z):e.moveTo(t*z,n*z)),e.closePath(),e.fill()},H=(e,t,n,r,i)=>{e.fillStyle=t,e.beginPath(),e.arc(n*z,r*z,i*z,0,7),e.fill()},f=(e,t,n,r)=>{e.fillStyle=t,e.fillRect(0,n*z,z,(r-n)*z)},W={"stream-site":[`#c8102e`,`#f7f3ea`,(e,t,n)=>(f(e,t,0,1),f(e,n,.44,.56))],"traffic-analyzer":[`#0c7a4a`,`#f4f0e2`,(e,t,n)=>(f(e,t,0,1),V(e,n,[0,0],[.5,.5],[0,1]),V(e,n,[1,0],[.5,.5],[1,1]))],"rental-fleet":[`#4b2a7b`,`#f2b61c`,(e,t,n)=>(f(e,t,0,1),H(e,n,.5,.42,.13))],zootopia:[`#e8650a`,`#231512`,(e,t,n)=>(f(e,t,0,1),H(e,n,.36,.44,.075),H(e,n,.64,.44,.075))],devsphere:[`#1746a2`,`#f6f3ea`,(e,t,n)=>(f(e,t,0,1),V(e,n,[0,.62],[.5,.12],[1,.62],[1,.78],[.5,.28],[0,.78]))],"chat-app":[`#0b8f9c`,`#f7f4ec`,(e,t,n)=>(f(e,n,0,1),e.fillStyle=t,e.fillRect(0,0,B,z))],winboat:[`#1f8fe0`,`#f7f4ec`,(e,t,n)=>(f(e,t,0,1),V(e,n,[.5,.2],[.8,.5],[.5,.8],[.2,.5]),f(e,t,.482,.518),e.fillStyle=t,e.fillRect(494,0,36,z))],"password-manager":[`#f2b705`,`#1c1a18`,(e,t,n)=>(f(e,t,0,1),V(e,n,[.5,.26],[.74,.5],[.5,.74],[.26,.5]),V(e,t,[.5,.36],[.64,.5],[.5,.64],[.36,.5]))],"music-player":[`#d1156b`,`#ffd9e6`,(e,t,n)=>(f(e,t,0,1),f(e,n,.3,.36),f(e,n,.42,.48),f(e,n,.54,.6))],"this-site":[`#b80f2a`,`#14357f`,(e,t,n)=>(f(e,t,0,.5),f(e,n,.5,1),H(e,`#f8f5ee`,.5,.5,.11))],mine:[`#d4142f`,`#faf7f0`,(e,t,n)=>(f(e,n,0,1),V(e,t,[0,0],[1,0],[.5,.5]),V(e,t,[0,1],[1,1],[.5,.5]))]},G=()=>{let e=new D(1,1,20,20),t=e.attributes.position,n=e.attributes.uv;for(let e=0;e<t.count;e++){let r=t.getX(e),i=t.getY(e),a=(r-i)/2,N=(r+i)/2;t.setXYZ(e,a*3,N*3,0),n.setXY(e,a+.5,N+.5)}return e},K=`
  uniform float uTime, uSeed, uSlack;
  vec3 bend(vec3 p){
    p.z -= p.x*p.x*.17 + max(0., -p.y)*max(0., -p.y)*.05;
    float edge = abs(p.x)*.6 + abs(p.y)*.35;
    // Paper bellies between the sticks and shivers at the edges.
    p.z -= sin(min(1., abs(p.x)*1.1)*3.14)*.05*smoothstep(1.5, .2, abs(p.y));
    p.z += sin(uTime*(8.+uSlack*3.) + p.y*3.4 + uSeed)*(.03 + .10*uSlack)*edge;
    return p; }`,q=`
  ${K} varying vec2 vUv; varying vec3 vW;
  void main(){ vUv = uv; vec4 w = modelMatrix*vec4(bend(position), 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,J=`
  uniform vec3 uSun; varying vec3 vW;
  vec3 tissue(vec3 c, vec3 n){
    vec3 v = normalize(cameraPosition - vW); if(dot(n, v) < 0.) n = -n;
    float s = dot(n, uSun); float hit = max(s, 0.), through = max(-s, 0.);
    vec3 sky = mix(vec3(.20,.22,.20), vec3(.42,.52,.66), n.y*.5 + .5);
    float pale = dot(c, vec3(.33)); c *= mix(1.12, .66, smoothstep(.25, .9, pale));
    vec3 o = c*(sky*.95 + vec3(1.,.90,.74)*hit*1.35) + pow(c, vec3(1.35))*vec3(1.,.88,.68)*(through*1.45 + .25);
    float gl = pow(max(dot(n, normalize(uSun + v)), 0.), 40.); return o + vec3(1.,.9,.75)*gl*.12; }`,Y=`
  uniform sampler2D uMap; varying vec2 vUv; ${h} ${J}
  void main(){
    vec3 c = texture2D(uMap, vUv).rgb;
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    // Creases left from folding
    vec2 q = vUv*13.; n = normalize(n + vec3(vnoise(q) - .5, vnoise(q + 7.) - .5, 0.)*.34 + vec3(vnoise(q*4.) - .5, vnoise(q*4. + 3.) - .5, 0.)*.12);
    vec3 o = tissue(c, n);
    // Bamboo behind the paper
    vec2 p = vUv - .5; float bow = p.y - (.27 - 1.08*p.x*p.x); float stick = min(abs(p.x), abs(bow)*.8);
    o *= mix(.62, 1., smoothstep(.002, .012, stick));
    gl_FragColor = vec4(o, 1.);
  }`,X=new a(`#b98a4c`),Z=e=>new p({uniforms:{...e,uC:{value:X}},vertexShader:`${K} varying vec3 vN, vW; void main(){ vec3 p = position; vec3 b = bend(vec3(p.xy, 0.)); p.z += b.z; vec4 w = modelMatrix*vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*w; }`,fragmentShader:`varying vec3 vN, vW; uniform vec3 uSun, uC; void main(){ gl_FragColor = vec4(uC*(.35 + 1.5*max(dot(normalize(vN), uSun), 0.)), 1.); }`});function Q(e,t){let n=e??`mine`,i={uMap:{value:function(e,t){let n=document.createElement(`canvas`);n.width=n.height=z;let r=n.getContext(`2d`),[i,a,s]=W[e];s(r,i,a);let c=d(t*77);for(let e=0;e<1500;e++){r.strokeStyle=c()>.5?`rgba(255,255,255,.07)`:`rgba(0,0,0,.06)`,r.lineWidth=c.range(.6,1.8);let e=c()*z,t=c()*z,n=c.range(20,90),i=c()*6.3;r.beginPath(),r.moveTo(e,t),r.quadraticCurveTo(e+Math.cos(i)*n*.5+c.range(-14,14),t+Math.sin(i)*n*.5+c.range(-14,14),e+Math.cos(i)*n,t+Math.sin(i)*n),r.stroke()}r.beginPath(),r.moveTo(B,0),r.lineTo(z,B),r.lineTo(B,z),r.lineTo(0,B),r.closePath(),r.strokeStyle=`rgba(20,5,0,.22)`,r.lineWidth=42,r.stroke(),r.strokeStyle=`rgba(20,5,0,.4)`,r.lineWidth=3,r.stroke(),r.fillStyle=`rgba(20,5,0,.16)`;for(let e of[.2,.5,.8])r.fillRect(478,e*z-20,68,40);let l=new N(n);return l.colorSpace=O,l.anisotropy=8,l}(n,t)},uSun:{value:F},uTime:{value:0},uSeed:{value:t*2.1},uSlack:{value:0}},s=new r,c=new g(G(),new p({uniforms:i,vertexShader:q,fragmentShader:Y,side:2}));c.frustumCulled=!1;let T=Z(i),m=new g(new R(.014,.018,3*1.01,8,20).translate(0,0,.018),T),_=new l(Array.from({length:25},(e,t)=>{let n=t/24-.5;return new w(n*3*.995,(.27-1.08*n*n)*3,.022)})),h=new g(new y(_,48,.011,6),T);m.frustumCulled=h.frustumCulled=!1;let D=new a(W[n][0]),S=new g(new j().setAttribute(`position`,new U([0,.3,0,-.3,-.36,0,.3,-.36,0],3)),new p({uniforms:{uSun:i.uSun,uC:{value:D}},side:2,vertexShader:`varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,fragmentShader:`uniform vec3 uC; ${J} void main(){ gl_FragColor = vec4(tissue(uC, normalize(cross(dFdx(vW), dFdy(vW)))), 1.); }`}));return S.position.set(0,-1.5,-.12),s.add(c,m,h,S),{group:s,uniforms:i,colors:W[n].slice(0,2)}}var $=class{constructor(n,r=22){this.n=r;let i=new j;this.pos=new Float32Array(n*(r+1)*6);let N=new Float32Array(this.pos.length),s=new a,c=[];for(let e=0;e<n;e++){s.set(e===0?`#ffe3e8`:`#e9eef4`);for(let t=0;t<=r;t++){let n=(e*(r+1)+t)*2;s.toArray(N,n*3),s.toArray(N,n*3+3),t<r&&c.push(n,n+1,n+2,n+1,n+3,n+2)}}i.setAttribute(`position`,new e(this.pos,3).setUsage(t)),i.setAttribute(`color`,new e(N,3)),i.setIndex(c),this.mesh=new g(i,new E({vertexColors:!0,side:2})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=2}set(e,t,n,r,i,a,N=0,s=0){let{n:c,pos:l}=this,R=t.x,T=t.y;for(let U=0;U<=c;U++){let p=U/c,m=4*p*(1-p),y=t.x+(n.x-t.x)*p+m*(r*.35+Math.sin(p*40+s*70)*N),_=t.y+(n.y-t.y)*p-m*r,g=t.z+(n.z-t.z)*p,d=y-R,h=_-T;U===0&&(d=n.x-t.x,h=n.y-t.y-r*3);let j=Math.hypot(d,h)||1,D=a*Math.max(1,i.z-g),S=(e*(c+1)+U)*6;l[S]=y-h/j*D,l[S+1]=_+d/j*D,l[S+2]=g,l[S+3]=y+h/j*D,l[S+4]=_-d/j*D,l[S+5]=g,R=y,T=_}}hide(e){let t=(this.n+1)*6;this.pos.fill(0,e*t,(e+1)*t)}commit(){this.mesh.geometry.attributes.position.needsUpdate=!0}};export{u as a,F as i,J as n,Q as r,$ as t};