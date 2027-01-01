import{B as e,E as t,Gt as n,Ht as r,Kt as i,M as a,O as o,Pt as s,R,Rt as l,Xt as u,bt as d,ct as m,dt as v,f,h,jt as g,lt as _,p,qt as y,ut as b,z}from"./stage-DiTovgpP.js";var S={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},C=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},w=new d(-1,1,1,-1,0,1),T=new class extends o{constructor(){super(),this.setAttribute(`position`,new R([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new R([0,2,0,0,2,0],2))}},E=class{constructor(e){this._mesh=new b(T,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,w)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},D=class extends C{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof s?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=n.clone(e.uniforms),this.material=new s({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new E(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}},O=class extends C{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,a,o;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},k=class extends C{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},A=class{constructor(t,n){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),n===void 0){let r=t.getSize(new i);this._width=r.width,this._height=r.height,n=new u(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:e}),n.texture.name=`EffectComposer.rt1`}else this._width=n.width,this._height=n.height;this.renderTarget1=n,this.renderTarget2=n.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new D(S),this.copyPass.material.blending=0,this.timer=new r}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}O!==void 0&&(r instanceof O?n=!0:r instanceof k&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new i);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},j=class extends C{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new a}render(e,t,n){let r=e.autoClear,i,a;e.autoClear=!1,this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},M={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new a(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},N=class t extends C{constructor(t,r=1,o,R){super(),this.strength=r,this.radius=o,this.threshold=R,this.resolution=t===void 0?new i(256,256):new i(t.x,t.y),this.clearColor=new a(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let l=Math.round(this.resolution.x/2),d=Math.round(this.resolution.y/2);this.renderTargetBright=new u(l,d,{type:e,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let t=0;t<this.nMips;t++){let n=new u(l,d,{type:e,depthBuffer:!1});n.texture.name=`UnrealBloomPass.h`+t,n.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(n);let r=new u(l,d,{type:e,depthBuffer:!1});r.texture.name=`UnrealBloomPass.v`+t,r.texture.generateMipmaps=!1,this.renderTargetsVertical.push(r),l=Math.round(l/2),d=Math.round(d/2)}let m=M;this.highPassUniforms=n.clone(m.uniforms),this.highPassUniforms.luminosityThreshold.value=R,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new s({uniforms:this.highPassUniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader}),this.separableBlurMaterials=[];let f=[6,10,14,18,22];l=Math.round(this.resolution.x/2),d=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(f[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new i(1/l,1/d),l=Math.round(l/2),d=Math.round(d/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=r,this.compositeMaterial.uniforms.bloomRadius.value=.1;let h=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=h,this.bloomTintColors=[new y(1,1,1),new y(1,1,1),new y(1,1,1),new y(1,1,1),new y(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=n.clone(S.uniforms),this.blendMaterial=new s({uniforms:this.copyUniforms,vertexShader:S.vertexShader,fragmentShader:S.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new a,this._oldClearAlpha=1,this._basic=new v,this._fsQuad=new E(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new i(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(e,n,r,i,a){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),a&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=t.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[n]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=t.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[n]),e.clear(),this._fsQuad.render(e),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?e.setRenderTarget(null):e.setRenderTarget(r),this._fsQuad.render(e),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],a=[];for(let n=1;n<e;n+=2){let i=t[n],o=n+1<e?t[n+1]:0,s=i+o;r.push((n*i+(n+1)*o)/s),a.push(s)}return new s({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new i(.5,.5)},direction:{value:new i(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:a}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new s({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};N.BlurDirectionX=new i(1,0),N.BlurDirectionY=new i(0,1);var P={samples:4,lower(){return this.samples<=2?!1:(this.samples=2,!0)}},F=`
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
  vec3 toSrgb(vec3 c){ return mix(c*12.92, 1.055*pow(max(c, 0.), vec3(1./2.4)) - .055, step(.0031308, c)); }`,I=class{constructor(t,n,r,{bloom:a,lens:o,grade:R,uniforms:l={},backdrop:d}){let m=t.getDrawingBufferSize(new i),v=new u(m.x,m.y,{type:e,samples:P.samples});this.composer=new A(t,v),this.composer.setPixelRatio(1),d&&this.composer.addPass(new j(d.scene,d.camera));let h=new j(n,r);d&&(h.clear=!1,h.clearDepth=!0),this.composer.addPass(h),a&&(this.bloom=new N(m.clone().multiplyScalar(.5),a.strength,a.radius,a.threshold),this.composer.addPass(this.bloom)),this.uniforms={tDiffuse:{value:null},uTime:{value:0},uRes:{value:m.clone()},...l},this.grade=new D(new s({uniforms:this.uniforms,vertexShader:f,fragmentShader:`
          uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes;
          varying vec2 vUv;
          ${Object.entries(l).map(([e,t])=>{var n;return`uniform ${typeof(n=t.value)==`number`?`float`:n?.isVector2?`vec2`:n?.isVector3||n?.isColor?`vec3`:n?.isVector4?`vec4`:`sampler2D`} ${e};`}).join(`
`)}
          ${p}
          vec3 tap(vec2 uv){ return texture2D(tDiffuse, uv).rgb; }
          ${o??`vec3 lens(vec2 uv){ return tap(uv); }`}
          ${R??`vec3 grade(vec3 c, vec2 uv){ return c; }`}
          ${F}
          void main(){
            vec3 c = lens(vUv);
            c = aces(c * .82);
            c = toSrgb(c);
            c = grade(c, vUv);
            c += (hash21(gl_FragCoord.xy + fract(uTime)*91.7) - .5) / 160.;
            gl_FragColor = vec4(c, 1.);
          }`,depthTest:!1,depthWrite:!1})),this.grade.uniforms=this.uniforms,this.composer.addPass(this.grade)}ease(){if(!P.lower())return!1;for(let e of[this.composer.renderTarget1,this.composer.renderTarget2])e.samples=P.samples,e.dispose();return!0}parts(){let e=this.composer.renderTarget1,t=[{material:this.grade.material,target:null}];if(this.bloom)for(let n of[this.bloom.materialHighPassFilter,...this.bloom.separableBlurMaterials,this.bloom.compositeMaterial,this.bloom.blendMaterial])t.push({material:n,target:e});return[this.composer.passes.filter(e=>e.scene&&e.camera).map(t=>({scene:t.scene,camera:t.camera,target:e})),t]}resize(e,t){this.composer.setSize(e,t),this.bloom?.setSize(e*.5,t*.5),this.uniforms.uRes.value.set(e,t)}render(e){this.uniforms.uTime.value=e,this.composer.render()}dispose(){this.composer.passes.forEach(e=>e.dispose?.()),this.composer.dispose()}};function L(e){e.traverse(e=>{e.geometry?.dispose();let t=Array.isArray(e.material)?e.material:e.material?[e.material]:[];for(let e of t){for(let t of Object.values(e))t?.isTexture&&t.dispose();if(e.uniforms)for(let t of Object.values(e.uniforms))t.value?.isTexture&&t.value.dispose();e.dispose()}e.isInstancedMesh&&e.dispose()})}var c=`
  varying vec3 vO; varying vec2 vUv; varying vec3 vEye;
  uniform vec3 uCam;
  void main(){ vUv = uv; vO = position; vEye = uCam - position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,x=`
  uniform vec3 uSun; uniform float uTime, uSpin, uR;
  ${p}
  // Slope of the ground, read from how the brightness of the photo changes.
  vec3 bump(vec3 n, vec3 p, float hx, float hy, float k){
    vec3 px = dFdx(p), py = dFdy(p); vec3 r1 = cross(py, n), r2 = cross(n, px); float det = dot(px, r1);
    return normalize(abs(det)*n - sign(det)*(hx*r1 + hy*r2)*k*uR); }`,B={inv:new _,v:new y};function V(e,{color:t,dusk:n=`#ff8a4a`,height:r=.02,strength:i=1},o){return new b(new l(e*(1+r*5),96,64),new s({side:1,transparent:!0,depthWrite:!1,blending:2,uniforms:{...o,uAir:{value:new a(t)},uDusk:{value:new a(n)},uH:{value:r*e},uK:{value:i}},vertexShader:c,fragmentShader:`
        varying vec3 vO, vEye; uniform vec3 uCam, uSun, uAir, uDusk; uniform float uR, uH, uK;
        void main(){
          vec3 d = normalize(vO - uCam); float along = -dot(uCam, d); vec3 near = uCam + d*max(along, 0.);
          float h = length(near) - uR; float a = exp(-max(h, 0.)/uH) * smoothstep(-uH*3., 0., h);
          float top = uH*5.; a *= smoothstep(top, top*.45, h);
          vec3 n = normalize(near); float s = dot(n, uSun);
          float day = smoothstep(-.28, .25, s);
          vec3 c = mix(uDusk, uAir, smoothstep(-.12, .28, s));
          c = mix(c, vec3(1.), .35*exp(-max(h,0.)/(uH*.35))*day);
          float glow = pow(max(dot(d, uSun), 0.), 24.)*.9;
          gl_FragColor = vec4(c*a*day*uK*(1. + glow*2.), 1.); }`}))}function H({radius:e,map:t,bump:n=0,gain:r=2.6,gas:o=0,flow:R=0,detail:u=0,tint:d=`#ffffff`,rim:m=`#ffffff`,rimK:v=0,air:f,ring:h,segments:_=128}){let S={uMap:{value:t},uCam:{value:new y(0,0,e*4)},uSun:{value:new y(1,0,0)},uTime:{value:0},uSpin:{value:0},uR:{value:e},uTint:{value:new a(d)},uRim:{value:new a(m)},uRing:{value:h?.map??null},uRingAt:{value:new i((h?.inner??1)*e,(h?.outer??1)*e)}},C=new z,w=new b(new l(e,_,_/2),new s({uniforms:S,vertexShader:c,fragmentShader:`
        varying vec3 vO, vEye; varying vec2 vUv; uniform sampler2D uMap, uRing; uniform vec3 uTint, uRim; uniform vec2 uRingAt;
        ${x}
        void main(){
          vec3 n0 = normalize(vO), n = n0, v = normalize(vEye);
          vec2 uv = vUv + vec2(uSpin, 0.);
          ${R?`// Winds: bands slide past each other and fold where they meet.
          float lat = uv.y*3.14159; float band = sin(lat*22.)*.5 + sin(lat*9.+1.)*.5;
          float cyc = uTime*.02; vec2 w = vec2(vnoise(vec2(uv.x*60., uv.y*46.) + 3.), vnoise(vec2(uv.x*60., uv.y*46.) + 19.)) - .5;
          float a = fract(cyc), b = fract(cyc + .5); vec2 drift = vec2(band*.012, 0.) + w*vec2(.006, .004);
          vec3 c = mix(texture2D(uMap, uv + drift*(a-.5)*${R.toFixed(2)}).rgb, texture2D(uMap, uv + drift*(b-.5)*${R.toFixed(2)}).rgb, abs(a-.5)*2.);`:`vec3 c = texture2D(uMap, uv).rgb;`}
          c *= uTint;
          float far = length(vEye)/uR;
          ${u?`float fine = fbm3l(vO*(26./uR)) - .47; c *= 1. + fine*${u.toFixed(2)}*smoothstep(7., 3., far);`:``}
          ${n?`float h = dot(texture2D(uMap, uv).rgb, vec3(.33)); float hx = dot(texture2D(uMap, uv + dFdx(uv)).rgb, vec3(.33)) - h, hy = dot(texture2D(uMap, uv + dFdy(uv)).rgb, vec3(.33)) - h;
          n = bump(n0, vO, hx, hy, ${n.toFixed(4)});`:``}
          float g = dot(n0, uSun), l = dot(n, uSun);
          float lit = ${o?`pow(smoothstep(-${(o*.25).toFixed(3)}, 1., l), 1.25)`:`max(l, 0.) * smoothstep(-.02, .10, g)`};
          float mu = max(dot(n0, v), 0.);
          ${o?`lit *= mix(1., pow(mu, .45), .55);`:``}
          ${h?`// The rings' shadow on the cloud tops.
          if(uSun.y*vO.y < 0.){ vec3 hit = vO - uSun*(vO.y/uSun.y); float r = (length(hit.xz) - uRingAt.x)/(uRingAt.y - uRingAt.x);
            if(r > 0. && r < 1.) lit *= 1. - texture2D(uRing, vec2(r, .5)).a*.88; }`:``}
          vec3 o = c*(lit*${r.toFixed(2)} + .0035);
          float edge = pow(1. - mu, 3.2)*smoothstep(-.15, .5, g);
          o += uRim*edge*${v.toFixed(3)};
          gl_FragColor = vec4(o, 1.); }`}));if(C.add(w),f&&C.add(V(e,f,{uCam:S.uCam,uSun:S.uSun,uR:S.uR})),h){let t=new b(new g(h.inner*e,h.outer*e,220,1).rotateX(-Math.PI/2),new s({side:2,transparent:!0,depthWrite:!1,uniforms:S,vertexShader:c,fragmentShader:`
          varying vec3 vO, vEye; uniform sampler2D uRing; uniform vec2 uRingAt; uniform vec3 uSun; uniform float uR; ${p}
          void main(){
            float d = length(vO.xz), r = (d - uRingAt.x)/(uRingAt.y - uRingAt.x); vec4 t = texture2D(uRing, vec2(r, .5));
            // Up close the sheet breaks into countless ringlets.
            float near = smoothstep(uR*4.5, uR*1.4, length(vEye)); float grit = vnoise(vec2(d*140./uR, 1.))*.5 + vnoise(vec2(d*420./uR, 7.))*.5;
            t.a *= 1. - near*.55*(1. - grit);
            float back = dot(vO, uSun), miss = length(vO - uSun*back); float shade = back < 0. ? smoothstep(uR*.985, uR*1.03, miss) : 1.;
            vec3 v = normalize(vEye); bool same = v.y*uSun.y > 0.;
            float phase = pow(max(dot(-v, uSun), 0.), 6.);
            float lit = (same ? 1.35 : .42*(1.-t.a*.6)) + phase*1.6;
            gl_FragColor = vec4(t.rgb*lit*shade*1.15 + t.rgb*.004, t.a); }`}));t.renderOrder=1,C.add(t)}return{group:C,globe:w,uniforms:S,radius:e,update(e,t,n,r){C.updateWorldMatrix(!0,!1),B.inv.copy(C.matrixWorld).invert(),S.uSun.value.copy(t).transformDirection(B.inv),S.uCam.value.copy(n.position).applyMatrix4(B.inv),S.uTime.value=e,S.uSpin.value=r??0}}}function U({radius:e,close:t=!1,segments:n=160,hold:r=!1}){let i={uMap:h(`space/earth.avif`,{repeat:!0,hold:r}),uCloud:h(`space/clouds.avif`,{srgb:!1,repeat:!0,hold:r}),uNight:h(`space/lights.avif`,{repeat:!0,hold:r}),uPatch:t?h(`space/himalaya.avif`,{aniso:16}):null},a={...Object.fromEntries(Object.entries(i).map(([e,t])=>[e,{value:t}])),uCam:{value:new y(0,0,e*4)},uSun:{value:new y(1,0,0)},uTime:{value:0},uSpin:{value:0},uR:{value:e}},o=new z,R=new b(new l(e,n*2,n),new s({uniforms:a,vertexShader:c,fragmentShader:`
        varying vec3 vO, vEye; varying vec2 vUv; uniform sampler2D uMap, uCloud, uNight, uPatch;
        ${x}
        float cloudAt(vec2 q){ return texture2D(uCloud, q + vec2(uTime*.00022, 0.)).r; }
        void main(){
          vec3 n0 = normalize(vO), v = normalize(vEye); vec2 uv = vUv + vec2(uSpin, 0.);
          vec3 c = texture2D(uMap, uv).rgb;
          ${t?`vec2 q = vec2((uv.x*360. - 180. - 66.)/40., (uv.y*180. - 90. - 10.)/30.);
          vec2 e = min(q, 1. - q); float in_ = smoothstep(0., .12, min(e.x, e.y)); if(in_ > 0.) c = mix(c, texture2D(uPatch, q).rgb*vec3(1.12,1.08,1.05), in_);`:``}
          float sea = smoothstep(.02, .10, c.b - max(c.r, c.g*.86));
          float h = dot(c, vec3(.33)); vec3 n = n0;
          float hx = dFdx(h), hy = dFdy(h); n = bump(n0, vO, hx, hy, .0035*(1.-sea));
          float g = dot(n0, uSun), l = max(dot(n, uSun), 0.)*smoothstep(-.03, .12, g);
          vec3 side = normalize(uSun - n0*g);
          float lon = dot(side, normalize(vec3(-n0.z, 0., n0.x) + 1e-5)), up = side.y;
          float cl = cloudAt(uv); float fine = fbm3l(vO*(${t?`90.`:`40.`}/uR)*vec3(1.)); ${t?`vec2 lo = vec2(uv.x*360. - 180. - 86., uv.y*180. - 90. - 28.); cl *= 1. - .93*exp(-dot(lo*vec2(.055,.11), lo*vec2(.055,.11)));`:``}
          cl = pow(smoothstep(.14, .95, cl*(.66 + .68*fine)), 1.25);
          float shade = cloudAt(uv + vec2(lon*-.0012, up*.0016)); shade = smoothstep(.12, .95, shade);
          c = pow(c, vec3(1.08))*1.25;
          vec3 o = c*l*2.0*(1. - shade*.5);
          vec3 hv = normalize(uSun + v); float sp = pow(max(dot(n0, hv), 0.), 90.)*1.1 + pow(max(dot(n0, hv), 0.), 14.)*.10; o += vec3(1.,.93,.80)*sp*sea*smoothstep(0., .2, g)*(1.-cl);
          vec3 low = mix(vec3(1.,.55,.30), vec3(1.), smoothstep(.0, .35, g));
          o = mix(o, vec3(.90,.93,.98)*(pow(max(g + .06, 0.), .8)*1.35)*low, cl*.9);
          vec3 night = texture2D(uNight, uv).rgb; night = max(night - vec3(.022,.026,.045), 0.);
          o += night*vec3(1.35,1.0,.62)*3.4*smoothstep(.06, -.14, g)*(1. - cl*.75);
          float mu = max(dot(n0, v), 0.); float haze = pow(1. - mu, 2.6);
          o += mix(vec3(1.,.42,.20), vec3(.20,.42,.95), smoothstep(-.05, .32, g))*haze*smoothstep(-.16, .30, g)*${t?`.55`:`.8`};
          o += vec3(.05,.10,.20)*smoothstep(0., .6, g)*.35;
          gl_FragColor = vec4(o, 1.); }`}));return o.add(R,V(e,{color:`#4f8dff`,dusk:`#ff7a3a`,height:t?.006:.0095,strength:t?.85:1.1},{uCam:a.uCam,uSun:a.uSun,uR:a.uR})),{group:o,globe:R,uniforms:a,radius:e,maps:Object.values(i).filter(Boolean),update(e,t,n,r=0){o.updateWorldMatrix(!0,!1),B.inv.copy(o.matrixWorld).invert(),a.uSun.value.copy(t).transformDirection(B.inv),a.uCam.value.copy(n.position).applyMatrix4(B.inv),a.uTime.value=e,a.uSpin.value=r}}}function W(){let e=h(`space/milkyway.avif`,{repeat:!0}),n={uMap:{value:e},uK:{value:1},uTurn:{value:new m},uStandIn:{value:+!e.improved}};e.sharp.then(()=>{let t=performance.now(),r=()=>{n.uStandIn.value=Math.max(0,1-(performance.now()-t)/900),n.uStandIn.value>0&&requestAnimationFrame(r)};e.improved&&n.uStandIn.value>0&&r()});let r=new b(new t(2,2,2),new s({side:1,depthTest:!1,depthWrite:!1,uniforms:n,vertexShader:`varying vec3 vD; void main(){ vD = position; mat4 v = viewMatrix; v[3] = vec4(0.,0.,0.,1.); gl_Position = projectionMatrix*v*vec4(position*100.,1.); }`,fragmentShader:`
        varying vec3 vD; uniform sampler2D uMap; uniform float uK, uStandIn; uniform mat3 uTurn; ${p}
        float star(vec3 d, float s, float cut){ vec3 g = d*s, i = floor(g); float h = hash31(i); vec3 o = (hash33(i) - .5)*.6; float r = length(g - i - .5 - o); return step(cut, h)*exp(-r*r*150.)*(.18 + 1.9*pow(fract(h*917.), 7.)); }
        float grain(vec2 p, float k){ vec2 i = floor(p); float h = hash21(i + 7.); float r = length(p - i - .25 - .5*hash22(i)); return exp(-r*r*k)*pow(h, 5.); }
        void main(){
          vec3 d = normalize(uTurn*vD); vec2 uv = vec2(atan(d.z, d.x)/6.2831853 + .5, asin(clamp(d.y, -1., 1.))/3.14159265 + .5);
          vec2 dx = dFdx(uv), dy = dFdy(uv); dx.x = fract(dx.x + .5) - .5; dy.x = fract(dy.x + .5) - .5;
          vec3 c = textureGrad(uMap, uv, dx, dy).rgb; c = max(c - .0035, 0.); c = pow(c, vec3(1.12))*2.1;
          float s = star(d, 130., .982) + star(d.yzx, 210., .972)*.6; float w = hash31(floor(d*130.));
          if(uStandIn > 0.){ vec3 a = abs(d); vec2 q = a.x > a.y && a.x > a.z ? d.yz/a.x : a.y > a.z ? d.xz/a.y : d.xy/a.z;
            c = c*(1. - .3*uStandIn) + uStandIn*(grain(q*96., 95.)*1.05 + grain(q*170. + 31., 36.)*.8 + grain(q*300. + 77., 12.)*.55)*(.26 + 7.*min(c.b, .14))*vec3(.92,.94,1.); }
          c += s*mix(vec3(.70,.82,1.), vec3(1.,.84,.66), w)*.75;
          gl_FragColor = vec4(c*uK, 1.); }`}));return r.frustumCulled=!1,r.renderOrder=-10,{mesh:r,uniforms:n,map:e}}export{F as a,I as i,W as n,L as o,H as r,P as s,U as t};