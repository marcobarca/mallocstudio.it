// Background: slow liquid marble (domain-warped fbm noise), rendered with WebGL
// on a fixed canvas at half resolution. Static with reduced motion, paused when
// the tab is hidden.
(() => {
  const canvas = document.querySelector('canvas.crumple');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
  if (!gl) return;

  const vertexSrc = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fragmentSrc = `
    precision highp float;
    uniform vec2 r;
    uniform float t;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);
    }
    float fbm(vec2 p){
      float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);
      for(int i=0;i<6;i++){v+=a*n(p);p=m*p;a*=.5;}
      return v;
    }
    void main(){
      vec2 uv=gl_FragCoord.xy/r.y*1.6;
      vec2 q=vec2(fbm(uv+t*.03),fbm(uv+vec2(5.2,1.3)-t*.025));
      vec2 w=vec2(fbm(uv+3.5*q+vec2(1.7,9.2)+t*.04),fbm(uv+3.5*q+vec2(8.3,2.8)-t*.035));
      float f=fbm(uv+3.8*w);
      float band=abs(sin(f*14.+w.x*6.));
      float vein=pow(1.-band,10.);
      vec3 col=vec3(.043,.043,.027);
      col+=vec3(.10,.10,.09)*smoothstep(.35,.95,f)*.45;              // grey smoke
      col+=vec3(.95,.69,.07)*vein*smoothstep(.45,.8,length(w))*.08;  // amber threads
      col+=vec3(.9,.9,.85)*pow(1.-band,40.)*.02;                     // fine bright edges
      col*=1.-.35*length(gl_FragCoord.xy/r-.5);                      // vignette
      gl_FragColor=vec4(col,1.);
    }`;

  const compile = (type, src) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSrc));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSrc));
  gl.linkProgram(program);
  gl.useProgram(program);

  // One triangle covering the whole viewport.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'r');
  const uTime = gl.getUniformLocation(program, 't');
  const SCALE = 0.5; // half resolution: soft and cheap

  const resize = () => {
    canvas.width = Math.round(innerWidth * SCALE);
    canvas.height = Math.round(innerHeight * SCALE);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  };
  resize();
  addEventListener('resize', resize);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0 = performance.now();
  const draw = (now) => {
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still && !document.hidden) requestAnimationFrame(draw);
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !still) requestAnimationFrame(draw);
  });
  requestAnimationFrame(draw);
})();
