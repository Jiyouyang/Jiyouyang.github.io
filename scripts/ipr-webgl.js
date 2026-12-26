// UiUi + IPR browser host. See tools/uiui/build.sh for pinned sources.
// The two std140 blocks and the GLSL stages use IPR's WebGL ABI directly.
const prefix = new URL('./vendor/uiui/', import.meta.url);
async function load(file) {
  const response = await fetch(new URL(file+'?v=20261226-ipr', prefix));
  if (!response.ok) throw new Error('IPR asset: '+response.status);
  return response;
}

export async function createEngine() {
  // No filesystem handles in the browser. libc's optional diagnostics get EBADF.
  const badFile = () => 8;
  const binary = await (await load('glass.wasm')).arrayBuffer();
  const {instance:{exports:api}} = await WebAssembly.instantiate(binary, {
    wasi_snapshot_preview1:{fd_close:badFile,fd_write:badFile,fd_seek:badFile}
  });
  const step = (x,v,target,period,damping,dt) => {
    const p = api.spring(x,v,target,period,damping,dt);
    return new Float64Array(api.memory.buffer,p,2);
  };
  function material(kind,w,h,width,height,dpr,lift=1) {
    const dark = document.documentElement.dataset.theme === 'dark';
    const ptr = api.material(kind,dark,w,h,width,height,dpr,lift);
    return new Float32Array(api.memory.buffer,ptr,116);
  }
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false});
  if (!gl) return {step,material};
  try {
    return {step,material,...renderer(gl,await (await load('glass.glsl')).text(),api,material)};
  } catch (error) {
    console.warn('IPR WebGL unavailable',error);
    return {step,material};
  }
}

// The browser owns the live DOM backdrop and its blur. IPR normally emits an
// opaque face. Remove a neutral matte so its rim and shadows composite over
// the real page. Foreground pixels come from the actual tab icons and labels.
const composite = `
uniform float visibility;
uniform vec3 selectedInk;
#if IPR_GLASS_KIND == 1
uniform bool displacement;
#endif
void main() {
  vec2 p = gl_FragCoord.xy;
  vec4 field = glassElement(glassSDFPoint(p),glassDraw.field.radii.x == 0.0,false);
#if IPR_GLASS_KIND == 1
  // Encode IPR's inward sample vector for the compositor's feDisplacementMap.
  if (displacement) {
    float shift = bevelDisplacement(-field.x,0.0,params.refraction.x,params.refraction.y);
    vec2 offset = field.yz * shift / max(2.0*abs(params.refraction.x),kEps);
    fragColor = vec4(0.5+offset,0.0,1.0);
    return;
  }
#endif
  iprMain();
#if IPR_GLASS_KIND == 1
  float a = fragColor.a;
  vec3 delta = fragColor.rgb - vec3(0.5*a);
  float strength = max(max(abs(delta.r),abs(delta.g)),abs(delta.b));
  float alpha = clamp(2.0*strength + 0.065*a,0.0,1.0);
  fragColor = visibility*vec4(clamp(delta + 0.5*alpha,0.0,alpha),alpha);
  // GlassLayers::applyHighlight uses two opposing lobes at the rounded edge.
  NormalizedSDFField n = normalizeSDFField(field,0.0,true);
  vec2 halfSize = glassDraw.field.halfSize;
  float spread = cos(radians(mix(80.0,90.0,saturate((2.0*min(halfSize.x,halfSize.y)-96.0)/96.0))));
  HighlightLightSpec key = HighlightLightSpec(1.0,spread,0.0,vec2(1,0),true);
  HighlightLightSpec fill = HighlightLightSpec(1.0,spread,0.0,vec2(-1,0),true);
  float light = 0.5*visibility*(evaluateHighlightLobe(n,key,0.0)+evaluateHighlightLobe(n,fill,0.0));
  fragColor = mix(fragColor,vec4(1.0),light);
#else
  vec4 original = sampleForegroundSource(glassSourcePoint(p));
  vec4 fade = fgParams.edgeFade;
  float edge = 1.0-mix(fade.z,fade.w,saturate((field.x-fade.x)/max(fade.y-fade.x,kEps)));
  float coverage = smoothstep(0.0,1.0,-field.x);
  fragColor = mix(original,fragColor,visibility*coverage) + original*visibility*coverage*(1.0-edge);
  fragColor.rgb = mix(fragColor.rgb,selectedInk*fragColor.a,coverage);
#endif
}`;

function renderer(gl,source,api,material) {
  const canvas = gl.canvas;
  canvas.setAttribute('aria-hidden','true');
  canvas.className = 'jy-ipr';
  canvas.style.cssText = 'position:absolute;pointer-events:none;max-width:none;z-index:6;display:block';
  function program(kind) {
    const p = gl.createProgram();
    for (const type of [gl.VERTEX_SHADER,gl.FRAGMENT_SHADER]) {
      const shader = gl.createShader(type);
      const frag = type === gl.FRAGMENT_SHADER;
      gl.shaderSource(shader,'#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n'+
        '#define IPR_GLASS_KIND '+kind+'\n#define IPR_'+(frag?'FRAGMENT':'VERTEX')+' 1\n'+
        (frag?'#define main iprMain\n':'')+source+(frag?'\n#undef main\n'+composite:''));
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(p,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.uniformBlockBinding(p,gl.getUniformBlockIndex(p,'GlassDrawUniforms'),0);
    gl.uniformBlockBinding(p,gl.getUniformBlockIndex(p,kind===1?'GlassBackgroundParams':'GlassForegroundParams'),1);
    return p;
  }
  const background = program(1), foreground = program(3);
  const buffers = [gl.createBuffer(),gl.createBuffer()];
  function upload(index,data) {
    gl.bindBuffer(gl.UNIFORM_BUFFER,buffers[index]);
    gl.bufferData(gl.UNIFORM_BUFFER,data,gl.DYNAMIC_DRAW);
    gl.bindBufferBase(gl.UNIFORM_BUFFER,index,buffers[index]);
  }
  function texture() {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return tex;
  }
  const matte = texture();
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));
  const ink = texture();
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const draw = new Float32Array(76);
  const mapMode = gl.getUniformLocation(background,'displacement');
  function geometry(w,h,width,height,x,y,a,b,radius) {
    // SDFFieldInput and GlassDrawData. Flip WebGL coordinates into DOM points.
    draw.set([w/width,0,0,-h/height,-x,h-y,a/2,b/2],12);
    draw.set([radius,radius,radius,radius,1,0,0,1,1,1],20);
    draw.set([1/width,-1/height,0,1,1,1,0,0,0,0,1,1],36);
    draw.set([a/2+pad,b/2+pad],60);
    draw[72]=1;
    upload(0,draw);
  }
  const pad = 10;
  let frame, current, host, redraw;
  function stop() {
    cancelAnimationFrame(frame);
    host?.removeAttribute('data-ipr-ink');
    canvas.remove();
    current = host = redraw = null;
  }
  canvas.addEventListener('webglcontextlost',stop);
  // Reuse the same context for static surfaces, only at layout changes.
  // Never resize or read back the interactive lens while it is moving.
  function map(w,h,width,height,radius,recipe) {
    if (current || gl.isContextLost()) return;
    canvas.width=width;
    canvas.height=height;
    gl.viewport(0,0,width,height);
    geometry(w,h,width,height,w/2,h/2,w,h,radius);
    gl.useProgram(background);
    gl.bindTexture(gl.TEXTURE_2D,matte);
    upload(1,recipe);
    gl.uniform1i(mapMode,1);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.uniform1i(mapMode,0);
    if (gl.getError() === gl.NO_ERROR) return canvas.toDataURL();
  }
  function start(node,group,held) {
    stop();
    if (gl.isContextLost() || !node.isConnected || getComputedStyle(node).zIndex === 'auto') return;
    const dock = group.matches('.jy-dock');
    host = dock ? group : node;
    current = node;
    const dpr = Math.min(2.5,devicePixelRatio);
    const w = host.offsetWidth+pad*2, h = host.offsetHeight+pad*2;
    const width = Math.round(w*dpr), height = Math.round(h*dpr);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    Object.assign(canvas.style,{left:-pad+'px',top:-pad+'px',width:w+'px',height:h+'px'});
    gl.viewport(0,0,width,height);
    const amount = gl.getUniformLocation(background,'visibility');
    const distortion = gl.getUniformLocation(foreground,'visibility');
    const labels = dock && paintLabels(group,width,height,dpr,pad);
    if (labels) {
      gl.useProgram(foreground);
      gl.uniform3fv(gl.getUniformLocation(foreground,'selectedInk'),labels.tint);
      gl.bindTexture(gl.TEXTURE_2D,ink);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,labels.bitmap);
    }
    host.append(canvas);
    const started = performance.now();
    function render(now) {
      if (current !== node) return;
      if (!node.isConnected || gl.isContextLost()) return stop();
      const rect = node.getBoundingClientRect();
      const base = host.getBoundingClientRect();
      const x = dock ? rect.left+rect.width/2-base.left+pad : w/2;
      const y = dock ? rect.top+rect.height/2-base.top+pad : h/2;
      const a = dock ? rect.width : w-2*pad, b = dock ? rect.height : h-2*pad;
      const radius = dock ? b/2 : Math.min(a/2,b/2,parseFloat(getComputedStyle(node).borderRadius)||b/2);
      geometry(w,h,width,height,x,y,a,b,radius);
      const bg = material(2,a,b,width,height,dpr);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const progress = held ? 1 : Number(getComputedStyle(node).opacity);
      gl.useProgram(background);
      gl.uniform1f(amount,progress);
      upload(1,bg);
      gl.bindTexture(gl.TEXTURE_2D,matte);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      if (labels) {
        gl.useProgram(foreground);
        gl.uniform1f(distortion,progress);
        upload(1,new Float32Array(api.memory.buffer,api.content(),20));
        gl.bindTexture(gl.TEXTURE_2D,ink);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      }
      if (now === started && gl.getError() !== gl.NO_ERROR) return stop();
      if (labels) host.setAttribute('data-ipr-ink','');

      if (dock && now-started < (held?300:480)) frame=requestAnimationFrame(render);
    }
    // A drag may begin long after the initial spring settles.
    redraw = () => {
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(render);
    };
    render(started);
  }
  return {start,stop,map,move:()=>redraw?.()};
}

function paintLabels(group,width,height,scale,pad) {
  const bitmap = document.createElement('canvas');
  bitmap.width=width;
  bitmap.height=height;
  const c=bitmap.getContext('2d',{willReadFrequently:true});
  if (!c) return null;
  // Resolve the theme's selected color in sRGB on the temporary 2D canvas.
  const selected = group.querySelector('button.on') || group.querySelector('button');
  c.fillStyle=getComputedStyle(selected).color;
  c.fillRect(0,0,1,1);
  const tint=Array.from(c.getImageData(0,0,1,1).data.slice(0,3),x=>x/255);
  c.clearRect(0,0,1,1);
  const neutral = getComputedStyle(group.querySelector('button:not(.on):not(:active)')).color;
  c.scale(scale,scale);
  const origin=group.getBoundingClientRect();
  c.translate(pad-origin.left,pad-origin.top);
  for (const button of group.querySelectorAll('button')) {
    const icon=button.querySelector('svg'), label=button.querySelector('[data-dword]');
    const path=icon?.querySelector('path');
    if (!path || !label) return null;
    const r=icon.getBoundingClientRect(), s=getComputedStyle(icon);
    c.save();
    c.translate(r.x,r.y);
    c.scale(r.width/24,r.height/24);
    c.strokeStyle=neutral;
    c.lineWidth=parseFloat(s.strokeWidth);
    c.lineCap=s.strokeLinecap;
    c.lineJoin=s.strokeLinejoin;
    c.stroke(new Path2D(path.getAttribute('d')));
    c.restore();
    const t=label.getBoundingClientRect(), style=getComputedStyle(label);
    c.fillStyle=neutral;
    c.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
    c.textAlign='center';
    c.textBaseline='middle';
    c.fillText(label.textContent,t.x+t.width/2,t.y+t.height/2);
  }
  return {bitmap,tint};
}
