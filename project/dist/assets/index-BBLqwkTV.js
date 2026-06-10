(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))r(o);new MutationObserver(o=>{for(const i of o)if(i.type==="childList")for(const a of i.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&r(a)}).observe(document,{childList:!0,subtree:!0});function t(o){const i={};return o.integrity&&(i.integrity=o.integrity),o.referrerPolicy&&(i.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?i.credentials="include":o.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function r(o){if(o.ep)return;o.ep=!0;const i=t(o);fetch(o.href,i)}})();let d=null;function P(){return d||(d=new(window.AudioContext||window.webkitAudioContext)),d.state==="suspended"&&d.resume(),d}function D(e){return 440*Math.pow(2,(e-69)/12)}function y(e,n=1.2){const t=P(),r=D(e),o=t.createOscillator(),i=t.createGain();o.type="sine",o.frequency.setValueAtTime(r,t.currentTime),i.gain.setValueAtTime(0,t.currentTime),i.gain.linearRampToValueAtTime(.45,t.currentTime+.01),i.gain.setValueAtTime(.45,t.currentTime+n*.6),i.gain.linearRampToValueAtTime(0,t.currentTime+n),o.connect(i),i.connect(t.destination),o.start(t.currentTime),o.stop(t.currentTime+n)}function N(e,n=1.5){e.forEach(t=>y(t,n))}const O=["do","","re","","mi","fa","","sol","","la","","si"],I=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];function k(e){const n=e%12,t=Math.floor(e/12)-1;return I[n]+t}const B=new Set([1,3,6,8,10]);function v(e){return B.has(e%12)}const m=36,w=84,F=[{name:"C",label:"C 大三和弦",notes:[60,64,67]},{name:"G",label:"G 大三和弦",notes:[67,71,74]},{name:"Am",label:"Am 小三和弦",notes:[69,72,76]},{name:"F",label:"F 大三和弦",notes:[65,69,72]}],G=[{name:"Dm",label:"Dm 小三和弦",notes:[62,65,69]},{name:"Em",label:"Em 小三和弦",notes:[64,67,71]},{name:"D",label:"D 大三和弦",notes:[62,66,69]},{name:"E",label:"E 大三和弦",notes:[64,68,71]}],E={};function H(){const e={};let n=0;for(let t=m;t<=w;t++)v(t)||(e[t]=n,n++);return e}function R(){const e=document.querySelector(".piano");if(!e)return;const n=H(),t=50;for(let r=m;r<=w;r++){const o=r%12,i=k(r),a=O[o],b=v(r),s=document.createElement("div");s.className=b?"key-black":"key-white",s.dataset.midi=r;const p=document.createElement("div");p.className="note-name",p.textContent=i;const f=document.createElement("div");if(f.className="solfege",f.textContent=a,s.appendChild(p),s.appendChild(f),b){let l=-1;for(let u=r-1;u>=m;u--)if(!v(u)){l=n[u];break}const M=l*(t+2)+t-16;s.style.left=M+"px"}const C=()=>{y(r),A(r,900)};s.addEventListener("mousedown",l=>{l.preventDefault(),C()}),s.addEventListener("touchstart",l=>{l.preventDefault(),C()},{passive:!1}),e.appendChild(s),E[r]=s}}function S(e){const n=E[e];n&&n.classList.add("active")}function T(e){const n=E[e];n&&n.classList.remove("active")}function A(e,n=800){S(e),setTimeout(()=>T(e),n)}function q(e){const n=document.createElement("button");return n.className="chord-btn",n.innerHTML=`
    <span>${e.label}</span>
    <span class="chord-notes">${e.notes.map(k).join(" · ")}</span>
  `,n.addEventListener("click",()=>{N(e.notes),e.notes.forEach(t=>A(t,1200)),n.classList.add("playing"),setTimeout(()=>n.classList.remove("playing"),1200)}),n}function _(){const e=document.querySelector(".chord-buttons");if(!e)return;F.forEach(t=>{e.appendChild(q(t))});const n=document.createElement("button");n.className="more-chords-btn",n.innerHTML=`
    <span>其他</span>
    <span class="toggle-icon">▼</span>
  `,n.addEventListener("click",t=>{t.stopPropagation(),g(),n.classList.toggle("open")}),e.appendChild(n)}function g(){const e=document.querySelector(".chord-panel-overlay"),n=document.querySelector(".chord-panel");!e||!n||(e.classList.toggle("active"),n.classList.toggle("active"))}function K(){return`
    <section class="knowledge-section">
      <h2>📚 钢琴基础知识</h2>
      <div class="knowledge-grid">
        <div class="knowledge-item">
          <h3>键盘规则</h3>
          <p>钢琴标准键盘为88键，由白键和黑键组成。白键对应C、D、E、F、G、A、B七个音符，黑键为升降音（#/♭）。</p>
        </div>
        <div class="knowledge-item">
          <h3>中央C位置</h3>
          <p>中央C（C4）是钢琴的中间位置，也是最常用的参考音。位于键盘中心，靠近钢琴商标。</p>
        </div>
        <div class="knowledge-item">
          <h3>左右手指法</h3>
          <ul>
            <li><strong>左手：</strong>通常弹低音和和弦</li>
            <li><strong>右手：</strong>通常弹旋律和高音</li>
            <li><strong>拇指：</strong>1号，小指：5号</li>
          </ul>
        </div>
        <div class="knowledge-item">
          <h3>识谱基础</h3>
          <ul>
            <li>五线谱上方为高音，下方为低音</li>
            <li>每条线和间都代表一个音符</li>
            <li>黑点表示音符时值</li>
          </ul>
        </div>
        <div class="knowledge-item">
          <h3>练习建议</h3>
          <ul>
            <li>从C调开始学习</li>
            <li>掌握基本指法后才开始弹奏</li>
            <li>每天坚持15-30分钟练习</li>
            <li>从简单旋律开始进阶</li>
          </ul>
        </div>
        <div class="knowledge-item">
          <h3>和弦入门</h3>
          <p>点击下方和弦按钮听取示例。常用大三和弦（C、G、D、E）和小三和弦（Am、Em、Dm）构成大部分流行音乐。</p>
        </div>
      </div>
    </section>
  `}function W(){const e=document.querySelector("#app");e.innerHTML=`
    <h1>🎹 钢琴键盘可视化练习工具</h1>

    ${K()}

    <div class="piano-container">
      <div class="piano-wrapper">
        <div class="piano"></div>
      </div>
    </div>

    <div class="chord-section">
      <h2>常用和弦</h2>
      <div class="chord-buttons"></div>
    </div>

    <div class="chord-panel-overlay"></div>
    <div class="chord-panel">
      <h3>
        <span>更多和弦</span>
        <button class="close-btn">×</button>
      </h3>
      <div class="chord-panel-grid"></div>
    </div>
  `,R(),_(),$(),V(),j(),z()}function V(){const e=document.querySelector(".piano-wrapper");e&&(e.scrollLeft=e.scrollWidth/2-e.clientWidth/2)}const x={a:60,w:61,s:62,e:63,d:64,f:65,t:66,g:67,y:68,h:69,u:70,j:71,k:72,o:73,l:74,p:75};document.addEventListener("keydown",e=>{if(e.repeat)return;const n=e.key.toLowerCase(),t=x[n];t&&(t<m||t>w||(y(t),S(t)))});document.addEventListener("keyup",e=>{const n=e.key.toLowerCase(),t=x[n];t&&T(t)});function $(){const e=document.querySelector(".chord-panel-grid");e&&G.forEach(n=>{e.appendChild(q(n))})}function j(){const e=document.querySelector(".chord-panel-overlay");document.querySelector(".chord-panel");const n=document.querySelector(".chord-panel .close-btn");e&&e.addEventListener("click",()=>{g();const t=document.querySelector(".more-chords-btn");t&&t.classList.remove("open")}),n&&n.addEventListener("click",()=>{g();const t=document.querySelector(".more-chords-btn");t&&t.classList.remove("open")})}let c=null;function z(){document.querySelectorAll(".knowledge-item").forEach(t=>{t.addEventListener("click",r=>{if(r.stopPropagation(),c===t){h(t),c=null;return}c&&h(c),U(t),c=t})}),document.addEventListener("click",t=>{c&&!c.contains(t.target)&&(h(c),c=null)});const n=document.querySelector(".knowledge-section h2");n&&n.addEventListener("click",t=>{t.stopPropagation()})}function U(e){const n=document.querySelectorAll(".knowledge-item");e.classList.add("module-active"),n.forEach(t=>{t!==e&&t.classList.add("module-dimmed")})}function h(e){const n=document.querySelectorAll(".knowledge-item");e.classList.remove("module-active"),n.forEach(t=>{t.classList.remove("module-dimmed")})}function L(){const e=window.innerHeight>window.innerWidth;window.innerWidth<768&&e?X():Y()}function X(){let e=document.querySelector(".portrait-alert-box");e||(e=document.createElement("div"),e.className="portrait-alert-box",e.innerHTML=`
      <div class="portrait-alert-content">
        <h2>📱 旋转屏幕</h2>
        <p>请将设备旋转至横屏模式<br>获得最佳的钢琴练习体验</p>
      </div>
    `,document.body.appendChild(e)),e.style.display="flex",document.body.classList.add("portrait-alert"),document.querySelector("#app").style.display="none"}function Y(){const e=document.querySelector(".portrait-alert-box");e&&(e.style.display="none"),document.body.classList.remove("portrait-alert"),document.querySelector("#app").style.display="flex"}W();L();window.addEventListener("orientationchange",L);window.addEventListener("resize",L);
