import{B as e,Kt as t,Lt as n,N as r,O as i,Qt as a,Rt as o,U,Wt as c,Xt as l,Zt as u,h,ht as f,k,m,mt as d,tn as g,w,wt as v}from"./stage-DeIFCpPq.js";var y={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},b=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},x=new v(-1,1,1,-1,0,1),S=new class extends i{constructor(){super(),this.setAttribute(`position`,new e([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new e([0,2,0,0,2,0],2))}},C=class{constructor(e){this._mesh=new d(S,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,x)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},_=class extends b{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof o?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=l.clone(e.uniforms),this.material=new o({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new C(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}},T=class extends b{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,a,o;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},E=class extends b{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},D=class{constructor(e,n){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),n===void 0){let t=e.getSize(new u);this._width=t.width,this._height=t.height,n=new g(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:U}),n.texture.name=`EffectComposer.rt1`}else this._width=n.width,this._height=n.height;this.renderTarget1=n,this.renderTarget2=n.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new _(y),this.copyPass.material.blending=0,this.timer=new t}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}T!==void 0&&(r instanceof T?n=!0:r instanceof E&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new u);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},O=class extends b{constructor(e,t,n=null,i=null,a=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=a,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new r}render(e,t,n){let r=e.autoClear,i,a;e.autoClear=!1,this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},p={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new r(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`},A=class e extends b{constructor(e,t=1,n,i){super(),this.strength=t,this.radius=n,this.threshold=i,this.resolution=e===void 0?new u(256,256):new u(e.x,e.y),this.clearColor=new r(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let c=Math.round(this.resolution.x/2),h=Math.round(this.resolution.y/2);this.renderTargetBright=new g(c,h,{type:U,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new g(c,h,{type:U,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new g(c,h,{type:U,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),c=Math.round(c/2),h=Math.round(h/2)}let k=p;this.highPassUniforms=l.clone(k.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new o({uniforms:this.highPassUniforms,vertexShader:k.vertexShader,fragmentShader:k.fragmentShader}),this.separableBlurMaterials=[];let m=[6,10,14,18,22];c=Math.round(this.resolution.x/2),h=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(m[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new u(1/c,1/h),c=Math.round(c/2),h=Math.round(h/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let d=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=d,this.bloomTintColors=[new a(1,1,1),new a(1,1,1),new a(1,1,1),new a(1,1,1),new a(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=l.clone(y.uniforms),this.blendMaterial=new o({uniforms:this.copyUniforms,vertexShader:y.vertexShader,fragmentShader:y.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new r,this._oldClearAlpha=1,this._basic=new f,this._fsQuad=new C(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new u(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let U=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=U.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),U=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?t.setRenderTarget(null):t.setRenderTarget(r),this._fsQuad.render(t),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,U=a+o;r.push((n*a+(n+1)*o)/U),i.push(U)}return new o({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new u(.5,.5)},direction:{value:new u(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new o({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};A.BlurDirectionX=new u(1,0),A.BlurDirectionY=new u(0,1);var j={samples:4,lower(){return this.samples<=2?!1:(this.samples=2,!0)}},M=`
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
  vec3 toSrgb(vec3 c){ return mix(c*12.92, 1.055*pow(max(c, 0.), vec3(1./2.4)) - .055, step(.0031308, c)); }`,N=class{constructor(e,t,n,{bloom:r,lens:i,grade:a,uniforms:c={},backdrop:l}){let f=e.getDrawingBufferSize(new u),k=new g(f.x,f.y,{type:U,samples:j.samples});this.composer=new D(e,k),this.composer.setPixelRatio(1),l&&this.composer.addPass(new O(l.scene,l.camera));let d=new O(t,n);l&&(d.clear=!1,d.clearDepth=!0),this.composer.addPass(d),r&&(this.bloom=new A(f.clone().multiplyScalar(.5),r.strength,r.radius,r.threshold),this.composer.addPass(this.bloom)),this.uniforms={tDiffuse:{value:null},uTime:{value:0},uRes:{value:f.clone()},...c},this.grade=new _(new o({uniforms:this.uniforms,vertexShader:m,fragmentShader:`
          uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes;
          varying vec2 vUv;
          ${Object.entries(c).map(([e,t])=>{var n;return`uniform ${typeof(n=t.value)==`number`?`float`:n?.isVector2?`vec2`:n?.isVector3||n?.isColor?`vec3`:n?.isVector4?`vec4`:`sampler2D`} ${e};`}).join(`
`)}
          ${h}
          vec3 tap(vec2 uv){ return texture2D(tDiffuse, uv).rgb; }
          ${i??`vec3 lens(vec2 uv){ return tap(uv); }`}
          ${a??`vec3 grade(vec3 c, vec2 uv){ return c; }`}
          ${M}
          void main(){
            vec3 c = lens(vUv);
            c = aces(c * .82);
            c = toSrgb(c);
            c = grade(c, vUv);
            c += (hash21(gl_FragCoord.xy + fract(uTime)*91.7) - .5) / 160.;
            gl_FragColor = vec4(c, 1.);
          }`,depthTest:!1,depthWrite:!1})),this.grade.uniforms=this.uniforms,this.composer.addPass(this.grade)}ease(){if(!j.lower())return!1;for(let e of[this.composer.renderTarget1,this.composer.renderTarget2])e.samples=j.samples,e.dispose();return!0}parts(){let e=this.composer.renderTarget1,t=[{material:this.grade.material,target:null}];if(this.bloom)for(let n of[this.bloom.materialHighPassFilter,...this.bloom.separableBlurMaterials,this.bloom.compositeMaterial,this.bloom.blendMaterial])t.push({material:n,target:e});return[this.composer.passes.filter(e=>e.scene&&e.camera).map(t=>({scene:t.scene,camera:t.camera,target:e})),t]}resize(e,t){this.composer.setSize(e,t),this.bloom?.setSize(e*.5,t*.5),this.uniforms.uRes.value.set(e,t)}render(e){this.uniforms.uTime.value=e,this.composer.render()}dispose(){this.composer.passes.forEach(e=>e.dispose?.()),this.composer.dispose()}};function P(e){e.traverse(e=>{e.geometry?.dispose();let t=Array.isArray(e.material)?e.material:e.material?[e.material]:[];for(let e of t){for(let t of Object.values(e))t?.isTexture&&t.dispose();if(e.uniforms)for(let t of Object.values(e.uniforms))t.value?.isTexture&&t.value.dispose();e.dispose()}e.isInstancedMesh&&e.dispose()})}var F=0;async function I(e=6){performance.now()-F<e||(await new Promise(e=>requestAnimationFrame(e)),F=performance.now())}var L=[];async function R(e,t){let n=e.getContext(),r=n.fenceSync(n.SYNC_GPU_COMMANDS_COMPLETE,0);if(!r)return I(t);n.flush(),L.push(r),await I(t);let i=performance.now()+500;for(;L.length>2;)n.getSyncParameter(L[0],n.SYNC_STATUS)===n.UNSIGNALED&&performance.now()<i?await I(0):n.deleteSync(L.shift())}var z=e=>e?.isTexture&&!e.isRenderTargetTexture&&!e.isCubeTexture&&(e.isDataTexture||e.image?.width>0);function B(e){let t=new Set,n=e=>{for(let n of Object.values(e))z(n)&&t.add(n);if(e.uniforms)for(let n of Object.values(e.uniforms))z(n.value)&&t.add(n.value)};return e.traverse(e=>{Array.isArray(e.material)?e.material.forEach(n):e.material&&n(e.material)}),t}var V=786432;async function H(e,t){let{width:n,height:r}=t.image,i=Math.max(1,Math.floor(V/n)),a=t.generateMipmaps,o=new c(t.image),U=new w,l=new u;t.source.dataReady=!1,e.initTexture(t),t.source.dataReady=!0;try{for(let c=0;c<r;c+=i){let u=Math.min(r,c+i);U.min.set(0,c),U.max.set(n,u),t.generateMipmaps=a&&u===r,e.copyTextureToTexture(o,t,U,l.set(0,c)),await R(e,5)}}finally{t.generateMipmaps=a}}var s=new WeakMap;async function W(e,t){for(let n of t)z(n)&&s.get(n)!==n.version&&(s.set(n,n.version),n.image instanceof ImageBitmap&&n.image.width*n.image.height>V*1.5?await H(e,n):e.initTexture(n),await R(e,5))}async function G(t,r,a=[]){let o=new i;o.setAttribute(`position`,new e([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute(`uv`,new e([0,2,0,0,2,0],2));let U=new k,c=a.map(({material:e,target:t})=>{let r=new n;return r.add(new d(o,e)),{scene:r,camera:U,target:t}}),l=(e,n)=>{let r=t.getRenderTarget();t.setRenderTarget(e??null);let i=n();return t.setRenderTarget(r),i},u=[];for(let{scene:e,camera:n,target:i}of[...r,...c]){let r=new Set,a=[];e.traverse(e=>{e.material&&!r.has(e.material)&&(r.add(e.material),a.push(e))});for(let r of a){let a=t.info.programs.length;u.push(l(i,()=>t.compileAsync(r,n,e))),await I(t.info.programs.length>a?0:6)}}await Promise.race([Promise.all(u),new Promise(e=>setTimeout(e,8e3))]);for(let{scene:e}of r)await W(t,B(e));for(let{scene:e,camera:n,target:i}of[...r,...c]){if(!i)continue;let r=[];e.traverse(e=>{(e.isMesh||e.isPoints||e.isLine)&&r.push({o:e,mask:e.layers.mask,culled:e.frustumCulled})});for(let{o:e}of r)e.layers.mask=0,e.frustumCulled=!1;try{for(let{o:a,mask:o}of r)a.layers.mask=o,l(i,()=>t.render(e,n)),a.layers.mask=0,await R(t,6)}finally{for(let{o:e,mask:t,culled:n}of r)e.layers.mask=t,e.frustumCulled=n}}o.dispose()}export{M as a,N as i,W as n,P as o,G as r,j as s,I as t};