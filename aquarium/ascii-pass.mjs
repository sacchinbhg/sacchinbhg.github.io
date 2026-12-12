import * as THREE from '../vendor/three/three.module.js';

// The scene stays on the GPU: no readPixels, per-character DOM, or canvas redraws.
// A single post-process samples its colour and chooses a glyph from this atlas.
export class AsciiPass {
  constructor(renderer) {
    this.renderer=renderer;
    // Keep cell boundaries aligned through the first three mip levels. Filtering
    // the strokes at the actual pixel pitch avoids disappearing rows on 1x screens.
    const tones=" .,'`-:;~^!i+=/|()trxv*oszaucn%#XZQ&8BWM@";
    const glyphs=tones+'-|/\\', tile=32, atlas=document.createElement('canvas');
    atlas.width=tile*glyphs.length; atlas.height=48;
    const ctx=atlas.getContext('2d');
    ctx.fillStyle='#fff'; ctx.font='bold 44px "Courier New",monospace';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    [...glyphs].forEach((glyph,i)=>ctx.fillText(glyph,i*tile+tile/2,25));
    this.atlas=new THREE.CanvasTexture(atlas);
    this.atlas.minFilter=THREE.LinearMipmapLinearFilter;
    this.target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,depthBuffer:true});
    this.uniforms={sceneTexture:{value:this.target.texture},glyphTexture:{value:this.atlas},
      grid:{value:new THREE.Vector2(180,70)},glyphCount:{value:glyphs.length},reveal:{value:1},quietArea:{value:new THREE.Vector4(.5,.55,.18,.10)},
      paperTint:{value:new THREE.Vector3(.018,.034,.043)}, landscapeInk:{value:0}};
    this.material=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:this.uniforms,
      vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 vUv;
      uniform sampler2D sceneTexture,glyphTexture;
      uniform vec2 grid;
      uniform vec4 quietArea;
      uniform vec3 paperTint;
      uniform float glyphCount,reveal,landscapeInk;
      float brightness(vec3 c){return dot(c,vec3(.24,.65,.11));}
      vec3 displayColour(vec3 c){
        // Compress highlights together so bright paint keeps its hue.
        return pow(max(vec3(0.),c*1.92/(1.+brightness(c)*1.17)),vec3(.52));
      }
      void main(){
        vec2 cell=floor(vUv*grid), uv=(cell+.5)/grid, within=fract(vUv*grid);
        vec2 d=.33/grid;
        vec3 nw=texture2D(sceneTexture,uv+vec2(-d.x,d.y)).rgb;
        vec3 ne=texture2D(sceneTexture,uv+d).rgb;
        vec3 se=texture2D(sceneTexture,uv+vec2(d.x,-d.y)).rgb;
        vec3 sw=texture2D(sceneTexture,uv-d).rgb;
        vec3 c=displayColour((nw+ne+se+sw+2.*texture2D(sceneTexture,uv).rgb)/6.);
        float luma=brightness(c);
        // A cell-stable stipple breaks up flat fields without flickering on pause.
        vec3 hash=fract(cell.xyx*vec3(.1031,.1030,.0973));
        hash+=dot(hash,hash.yzx+33.33);
        float grain=fract((hash.x+hash.y)*hash.z)-.5;
        float tones=glyphCount-4.;
        float index=floor(clamp(pow(luma,.88)*1.16+grain*.22,.03,.999)*tones);
        // Edge strokes follow the local tangent, including thin wires and fins.
        vec2 slope=vec2(brightness(ne+se-nw-sw),brightness(nw+ne-sw-se));
        if(length(slope)>.14+1.15*luma*luma){
          vec2 a=abs(slope);
          index=tones+(a.x>2.*a.y ? 1. : a.y>2.*a.x ? 0. : slope.x*slope.y<0. ? 2. : 3.);
        }
        vec2 pixel=fwidth(vUv)*grid;
        float lod=clamp(log2(max(pixel.x*32.,pixel.y*48.))-.48,0.,3.);
        float ink=textureLod(glyphTexture,vec2((index+within.x)/glyphCount,within.y),lod).a;
        vec3 paper=paperTint*mix(vec3(1.),vec3(1.389,1.618,1.558),vUv.y);
        float visible=smoothstep(.069,.195,luma);
        vec3 colour=mix(vec3(luma),c,mix(1.18,1.06,landscapeInk));
        vec2 distanceToType=abs(vUv-quietArea.xy)/quietArea.zw;
        float quiet=1.-smoothstep(.59,1.52,length(distanceToType));
        float footer=smoothstep(.035,.145,vUv.y);
        float coverage=.075+min(1.34,ink*1.90);
        vec3 result=paper+coverage*colour*visible*mix(1.,.11,quiet)*mix(.17,1.,footer);
        float distanceFromCenter=length((vUv-.5)*vec2(1.35,1.));
        float opening=smoothstep(distanceFromCenter-.12,distanceFromCenter+.23,reveal*1.25);
        gl_FragColor=vec4(mix(paper,result,opening),1.);
      }`});
    this.scene=new THREE.Scene();this.camera=new THREE.Camera();
    this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.material);this.scene.add(this.quad);
  }
  resize(width,height) {
    // Full cell coverage with a bounded intermediate texture, independent of DPR.
    const scale=Math.min(1,1800/Math.max(width,height));
    this.target.setSize(Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale)));
    const pitch=width<600 ? 3 : 4;
    this.uniforms.grid.value.set(Math.max(1,Math.round(width/pitch)),Math.max(1,Math.round(height/(pitch*1.5))));
  }
  render(scene,camera) {
    this.renderer.setRenderTarget(this.target);this.renderer.render(scene,camera);
    this.renderer.setRenderTarget(null);this.renderer.render(this.scene,this.camera);
  }
  dispose(){this.target.dispose();this.atlas.dispose();this.material.dispose();this.quad.geometry.dispose();}
}
