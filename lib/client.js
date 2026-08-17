window.__ModuleLoader__.load({id:`dsh-custom-logo`,factory:e=>{var t={exports:{}},n=t.exports;Object.defineProperty(n,Symbol.toStringTag,{value:`Module`});let r=`dsh-custom-logo/logo.module.css`;if(typeof document<`u`&&document.querySelector(`style[data-plugin-css=`+JSON.stringify(r)+`]`)===null){let e=document.createElement(`style`);e.dataset.plugin=`dsh-custom-logo`,e.dataset.pluginCss=r,e.textContent=`[data-clogo-slot]~svg[viewBox="0 0 182 24"][aria-hidden=true],[data-clogo-slot]~svg[viewBox="0 0 23.16 17.04"][aria-hidden=true]{display:none!important}[data-clogo-slot]{white-space:nowrap;vertical-align:middle;align-items:center;line-height:1;display:inline-flex}[data-clogo-slot][data-align=left]{justify-content:flex-start}[data-clogo-slot][data-align=center]{justify-content:center}[data-clogo-slot][data-align=right]{justify-content:flex-end}[data-clogo-slot]>img{object-fit:contain;width:auto;max-width:100%;height:100%;display:block}[data-clogo-slot]>span{letter-spacing:.02em;font-weight:600;line-height:1}[data-clogo-row]{position:relative}[data-clogo-handle]{color:#fff;cursor:pointer;opacity:0;z-index:10;user-select:none;background:#1f2937eb;border:none;border-radius:50%;justify-content:center;align-items:center;width:22px;height:22px;padding:0;font-size:13px;line-height:1;transition:opacity .12s,background-color .12s;display:inline-flex;position:absolute;box-shadow:0 2px 8px #00000040}[data-clogo-row]:hover [data-clogo-handle],[data-clogo-handle]:hover,[data-clogo-handle]:focus-visible,[data-clogo-handle]:focus{opacity:1}[data-clogo-handle]:hover{background:#111827}[data-clogo-handle]:focus-visible{outline-offset:2px;outline:2px solid #2563eb}`,document.head.appendChild(e)}let i=[];function a(e){return{read(){try{let t=window.localStorage.getItem(e);return t?o(JSON.parse(t)):null}catch{return null}},write(t){try{window.localStorage.setItem(e,JSON.stringify(t))}catch{}}}}function o(e){if(typeof e!=`object`||!e)return null;let t=e,n=t.mode===`image`||t.mode===`text`?t.mode:`default`,r=t.align===`left`||t.align===`right`?t.align:`center`,i=typeof t.fontSize==`number`&&Number.isFinite(t.fontSize)?t.fontSize:null;return{mode:n,imageDataUrl:typeof t.imageDataUrl==`string`?t.imageDataUrl:``,text:typeof t.text==`string`?t.text.slice(0,64):``,color:typeof t.color==`string`&&/^#[0-9a-f]{3,8}$/i.test(t.color)?t.color:`#111111`,align:r,fontSize:i===null?null:Math.max(10,Math.min(48,Math.round(i)))}}function s(e,t){let n=t.read()??e,r=new Set,i=e=>{n=e,t.write(e);for(let e of[...r])try{e()}catch{}};return{get:()=>n,subscribe:e=>(r.add(e),()=>{r.delete(e)}),actions:{setMode:e=>i({...n,mode:e}),setImage:e=>i({...n,imageDataUrl:e}),setText:e=>i({...n,text:e}),setColor:e=>i({...n,color:e}),setAlign:e=>i({...n,align:e}),setFontSize:e=>i({...n,fontSize:e}),reset:()=>i({...e})}}}function c(){let e=document.querySelector(`[data-clogo-row]`);return e===null||e.getBoundingClientRect().width<90}let l=`svg[viewBox="0 0 182 24"][aria-hidden="true"]`,u=`data-clogo-slot`,d=`data-clogo-row`,f=`data-clogo-handle`;function p(){let e=document.querySelector(l)?.closest(`button`)??null;return e!==null&&!e.hasAttribute(d)&&e.setAttribute(d,`1`),e}function m(e,t){document.querySelectorAll(`[${u}]`).forEach(e=>{e.remove()});let n=p();if(n===null||c()){h();return}if(e.mode!=="default"){let t=[...document.querySelectorAll(l),...document.querySelectorAll(`svg[viewBox="0 0 23.16 17.04"][aria-hidden="true"]`)];for(let n of t){let t=n.parentElement;if(!t)continue;let r=document.createElement(`span`);r.setAttribute(u,`1`),r.setAttribute(`data-align`,e.align);let i=n.getBoundingClientRect(),a=Math.max(i.height||24,18);if(r.style.height=`${a}px`,r.style.width=`100%`,e.mode===`image`&&e.imageDataUrl){let t=document.createElement(`img`);t.src=e.imageDataUrl,t.alt=``,t.draggable=!1,r.appendChild(t)}else if(e.mode===`text`&&e.text){let t=document.createElement(`span`);t.textContent=e.text,t.style.color=e.color;let n=e.fontSize??Math.round(a*.85);t.style.fontSize=`${n}px`,r.appendChild(t)}else continue;t.insertBefore(r,n)}}x(n,t)}function h(){g!==null&&(g.style.left=`-9999px`,g.style.top=`-9999px`,g.style.opacity=`0`,g.style.pointerEvents=`none`)}let g=null,_=null,v=new WeakSet,y=!1,b=null;function x(e,t){if(b=t,g===null){let e=document.createElement(`span`);e.setAttribute(f,`1`),e.setAttribute(`role`,`button`),e.setAttribute(`aria-label`,`Custom logo settings`),e.setAttribute(`title`,`Custom logo settings`),e.textContent=`⚙`,e.tabIndex=0,e.style.position=`absolute`,e.style.width=`22px`,e.style.height=`22px`,e.style.display=`inline-flex`,e.style.alignItems=`center`,e.style.justifyContent=`center`,e.style.borderRadius=`50%`,e.style.background=`rgba(31, 41, 55, 0.92)`,e.style.color=`#fff`,e.style.fontSize=`13px`,e.style.lineHeight=`1`,e.style.cursor=`pointer`,e.style.zIndex=`10`,e.style.boxShadow=`0 2px 8px rgba(0, 0, 0, 0.25)`,e.style.padding=`0`,e.style.userSelect=`none`,e.style.opacity=`0`,e.style.transition=`opacity 120ms ease, background-color 120ms ease`,e.style.pointerEvents=`auto`,e.style.left=`-9999px`,e.style.top=`-9999px`;let t,n=()=>{t!==void 0&&(window.clearTimeout(t),t=void 0),e.style.opacity=`1`,e.style.pointerEvents=`auto`},r=()=>{t!==void 0&&window.clearTimeout(t),t=window.setTimeout(()=>{e.style.opacity=`0`,e.style.pointerEvents=`none`,t=void 0},200)};e.addEventListener(`mouseenter`,n),e.addEventListener(`mouseleave`,r),e.addEventListener(`focus`,n),e.addEventListener(`blur`,r),w(e=>{e.preventDefault(),e.stopPropagation(),e.stopImmediatePropagation?.()}),g=e}_!==e&&(g.parentElement!==e&&(g.remove(),e.appendChild(g)),_=e,C(e)),S(e)}function S(e){if(g===null)return;let t=e.getBoundingClientRect(),n=t.width-22-6,r=t.height/2;g.style.left=`${n}px`,g.style.top=`${r}px`,g.style.right=`auto`,g.style.pointerEvents=`auto`,g.style.transform=`translateY(-50%)`}function C(e){v.has(e)||(v.add(e),e.addEventListener(`mouseenter`,()=>{g!==null&&(g.style.opacity=`1`,g.style.pointerEvents=`auto`)}),e.addEventListener(`mouseleave`,()=>{g!==null&&(g.style.opacity=`0`,g.style.pointerEvents=`none`)}))}function w(e){y||=(document.addEventListener(`click`,t=>{let n=t.target;if(n===null)return;let r=(n.nodeType===1?n:n.parentElement)??null;r!==null&&r.closest(`[${f}]`)!==null&&(e(t),b!==null&&b())},!0),document.addEventListener(`keydown`,t=>{if(t.key!==`Enter`&&t.key!==` `)return;let n=t.target;if(n===null)return;let r=(n.nodeType===1?n:n.parentElement)??null;r!==null&&r.closest(`[${f}]`)!==null&&(e(t),b!==null&&b())},!0),!0)}function T(e){let t=document.createElement(`div`);t.setAttribute(`data-clogo-modal-host`,`1`),t.style.cssText=`all: initial;`,document.body.appendChild(t);let n=t.attachShadow({mode:`open`}),r=document.createElement(`style`);r.textContent=`
    :host { all: initial; }
    .modal {
      position: fixed; inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex; align-items: center; justify-content: center;
      z-index: 2147483001;
    }
    .card {
      width: min(92vw, 480px);
      max-height: 84vh; overflow: auto;
      background: #fff; color: #111827;
      border-radius: 12px;
      box-shadow: 0 12px 48px rgba(0, 0, 0, 0.3);
      padding: 20px 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 14px; line-height: 1.5;
    }
    h2 { margin: 0 0 16px; font-size: 16px; font-weight: 600; }
    .row { margin-bottom: 14px; }
    label { display: block; font-size: 11px; text-transform: uppercase;
      color: #6b7280; margin-bottom: 4px; letter-spacing: 0.04em; }
    input[type=text], textarea {
      width: 100%; box-sizing: border-box;
      border: 1px solid #d1d5db; border-radius: 6px;
      padding: 6px 10px; font-size: 14px;
    }
    input[type=color] { width: 48px; height: 32px; padding: 0; border: none; }
    input[type=range] { width: 100%; }
    .modes, .aligns { display: flex; gap: 6px; }
    .modes button, .aligns button {
      flex: 1; padding: 6px 8px;
      border: 1px solid #d1d5db; border-radius: 6px;
      background: #fff; cursor: pointer; font-size: 13px; color: #374151;
    }
    .modes button.active, .aligns button.active {
      background: #2563eb; color: #fff; border-color: #2563eb;
    }
    .slider-row { display: flex; align-items: center; gap: 8px; }
    .slider-row input[type=range] { flex: 1; }
    .slider-row .val {
      font-variant-numeric: tabular-nums; min-width: 42px;
      text-align: right; color: #6b7280;
    }
    .preview {
      border: 1px dashed #d1d5db; border-radius: 6px;
      padding: 10px; display: flex; align-items: center; justify-content: center;
      height: 48px; background: #f9fafb; overflow: hidden;
    }
    .preview img { max-height: 40px; max-width: 200px; }
    .preview span { font-weight: 600; line-height: 1; }
    .actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; }
    .actions button {
      padding: 6px 12px; border-radius: 6px;
      border: 1px solid #d1d5db; background: #fff;
      cursor: pointer; font-size: 13px; color: #374151;
    }
    .actions .primary { background: #2563eb; color: #fff; border-color: #2563eb; }
    .help { font-size: 11px; color: #6b7280; margin-top: 4px; }
  `,n.appendChild(r);let i=document.createElement(`div`);i.className=`modal`,i.style.display=`none`,i.innerHTML=`
    <div class="card">
      <h2>Custom Logo</h2>
      <div class="row">
        <label>Mode</label>
        <div class="modes" data-modes>
          <button type="button" data-mode="default">Default</button>
          <button type="button" data-mode="image">Image</button>
          <button type="button" data-mode="text">Text</button>
        </div>
      </div>
      <div class="row" data-image-row>
        <label>Upload image (PNG/SVG/JPG, &lt; 256 KB)</label>
        <input type="file" accept="image/*" data-file />
        <p class="help">Encoded as data URL into localStorage.</p>
      </div>
      <div class="row" data-text-row>
        <label>Brand text</label>
        <input type="text" maxlength="32" placeholder="e.g. Acme" data-text />
      </div>
      <div class="row" data-style-row>
        <label>Alignment</label>
        <div class="aligns" data-aligns>
          <button type="button" data-align="left">Left</button>
          <button type="button" data-align="center">Center</button>
          <button type="button" data-align="right">Right</button>
        </div>
      </div>
      <div class="row" data-font-row>
        <label>Font size (text mode only — double-click "auto" to reset)</label>
        <div class="slider-row">
          <input type="range" min="10" max="48" step="1" data-fontsize />
          <span class="val" data-fontsize-val>auto</span>
        </div>
      </div>
      <div class="row" data-color-row>
        <label>Color (text mode only)</label>
        <input type="color" data-color />
      </div>
      <div class="row">
        <label>Preview</label>
        <div class="preview" data-preview></div>
      </div>
      <div class="actions">
        <button type="button" data-reset>Reset</button>
        <button type="button" data-cancel>Close</button>
      </div>
    </div>
  `,n.appendChild(i);let a=i.querySelector(`.card`);i.addEventListener(`click`,e=>{e.target===i&&s()});let o=()=>{i.style.display=`flex`,h()},s=()=>{i.style.display=`none`};a.querySelectorAll(`.modes button`).forEach(t=>{t.addEventListener(`click`,()=>{let n=t.dataset.mode;n&&e.actions.setMode(n),h()})});let c=a.querySelector(`[data-file]`);c.addEventListener(`change`,()=>{let t=c.files?.[0];if(!t)return;if(t.size>262144){alert(`Image too large (max 256 KB). Compress it first.`),c.value=``;return}let n=new FileReader;n.onload=()=>{e.actions.setImage(String(n.result||``)),e.actions.setMode(`image`),h()},n.readAsDataURL(t)});let l=a.querySelector(`[data-text]`);l.addEventListener(`input`,()=>{e.actions.setText(l.value),h()});let u=a.querySelector(`[data-color]`);u.addEventListener(`input`,()=>{e.actions.setColor(u.value),h()}),a.querySelectorAll(`.aligns button`).forEach(t=>{t.addEventListener(`click`,()=>{let n=t.dataset.align;n&&e.actions.setAlign(n),h()})});let d=a.querySelector(`[data-fontsize]`),f=a.querySelector(`[data-fontsize-val]`);d.addEventListener(`input`,()=>{let t=Number(d.value);e.actions.setFontSize(t),h()}),f.addEventListener(`dblclick`,()=>{e.actions.setFontSize(null),h()}),f.title=`Double-click to reset to auto-fit`,a.querySelector(`[data-reset]`)?.addEventListener(`click`,()=>{e.actions.reset(),h()}),a.querySelector(`[data-cancel]`)?.addEventListener(`click`,s);let p=e=>{e.key===`Escape`&&i.style.display!==`none`&&s()};document.addEventListener(`keydown`,p);let m=e.subscribe(h);function h(){let t=e.get();a.querySelectorAll(`.modes button`).forEach(e=>{e.classList.toggle(`active`,e.dataset.mode===t.mode)});let n=a.querySelector(`[data-image-row]`),r=a.querySelector(`[data-text-row]`),i=a.querySelector(`[data-style-row]`),o=a.querySelector(`[data-font-row]`),s=a.querySelector(`[data-color-row]`);n.style.display=t.mode===`image`?``:`none`,r.style.display=t.mode===`text`?``:`none`;let c=t.mode===`image`||t.mode===`text`;i.style.display=c?``:`none`,o.style.display=t.mode===`text`?``:`none`,s.style.display=t.mode===`text`?``:`none`,document.activeElement!==l&&(l.value=t.text),u.value=t.color,a.querySelectorAll(`.aligns button`).forEach(e=>{e.classList.toggle(`active`,e.dataset.align===t.align)}),t.fontSize===null?(d.value=`18`,f.textContent=`auto`):(d.value=String(t.fontSize),f.textContent=`${t.fontSize}px`);let p=a.querySelector(`[data-preview]`);if(p.innerHTML=``,p.style.justifyContent=t.align===`left`?`flex-start`:t.align===`right`?`flex-end`:`center`,t.mode===`image`&&t.imageDataUrl){let e=document.createElement(`img`);e.src=t.imageDataUrl,p.appendChild(e)}else if(t.mode===`text`&&t.text){let e=document.createElement(`span`);e.textContent=t.text,e.style.color=t.color,e.style.fontSize=`${t.fontSize??18}px`,p.appendChild(e)}else if(t.mode==="default"){let e=document.createElement(`span`);e.textContent=`deepseek harness`,p.appendChild(e)}else p.textContent=`(empty)`}return{dispose(){m(),document.removeEventListener(`keydown`,p),t.remove()},open:o}}function E(e){let t=s({mode:`default`,imageDataUrl:``,text:``,color:`#111111`,align:`center`,fontSize:null},a(`dsh.custom-logo.v1`)),n=T(t);m(t.get(),()=>{n.open()});let r=t.subscribe(()=>m(t.get(),()=>{n.open()})),i=!1,o=!1,c=new MutationObserver(()=>{o||i||(i=!0,requestAnimationFrame(()=>{i=!1,o=!0;try{m(t.get(),()=>{n.open()})}finally{o=!1}}))});c.observe(document.body,{childList:!0,subtree:!0}),e.effect(()=>()=>{r(),c.disconnect(),n.dispose(),document.querySelectorAll(`[${u}]`).forEach(e=>{e.remove()}),document.querySelectorAll(`[${f}]`).forEach(e=>{e.remove()}),g=null,_=null,y=!1},`custom-logo: dispose`)}return n.apply=E,n.inject=i,n.name=`dsh-custom-logo`,t.exports}});