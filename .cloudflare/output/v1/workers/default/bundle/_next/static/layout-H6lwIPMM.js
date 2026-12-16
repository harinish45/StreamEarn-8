import{a as e,r as t}from"./rolldown-runtime-DoHqwKmD.js";import n from"../../__vite_rsc_assets_manifest.js";import{t as r}from"./framework~index~file-based-metadata~page~page~page~page~page~page~page~page~layout~page~pag~lztuxbtp-O7QdyGut.js";import{r as i,t as a}from"./server-C6pYV2u-.js";import{t as o}from"./framework~index~file-based-metadata~page~page~page~page~page~layout~page~page~layout~page~p~f7q1qbul-CDIRsw8X.js";var s=e(r()),c=e(r(),1);function l(e,t){if(e.includes(`,`)&&t.includes(`,`)){let[n,r]=e.split(`,`,2),[i,a]=t.split(`,`,2);return n===i?parseInt(r)-parseInt(a):parseInt(n)-parseInt(i)}return parseInt(e)-parseInt(t)}function u(e,t,n){let r=[];if(t.wght)for(let e of t.wght)if(!t.ital)r.push([[`wght`,e],...t.variableAxes??[]]);else for(let n of t.ital)r.push([[`ital`,n],[`wght`,e],...t.variableAxes??[]]);else t.variableAxes&&r.push([...t.variableAxes]);if(t.variableAxes)for(let e of r)e.sort(([e],[t])=>{let n=e.charCodeAt(0)>96,r=t.charCodeAt(0)>96;return n&&!r?-1:r&&!n||e>t?1:-1});let i=`https://fonts.googleapis.com/css2?family=${e.replace(/ /g,`+`)}`;if(r.length>0){let e=r[0].map(([e])=>e).join(`,`),t=r.map(e=>e.map(([,e])=>e).join(`,`)).sort(l).join(`;`);i=`${i}:${e}@${t}`}return`${i}&display=${n}`}function d(e){return e.replace(/\\/g,`\\\\`).replace(/'/g,`\\'`).replace(/\n/g,`\\a `).replace(/\r/g,`\\d `)}function f(e){if(/^--[a-zA-Z0-9_-]+$/.test(e))return e}function p(e){let t=new Set([`serif`,`sans-serif`,`monospace`,`cursive`,`fantasy`,`system-ui`,`ui-serif`,`ui-sans-serif`,`ui-monospace`,`ui-rounded`,`emoji`,`math`,`fangsong`]),n=e.trim();return t.has(n)?n:`'${d(n)}'`}function m(e){return Array.isArray(e)?new Set(e).size===1?e[0]:void 0:e}function h(e){if(!/[{};]|\/\*|\*\/|<\//i.test(e))return e}function ee(e){let t=m(e);if(!t||t.includes(` `))return;let n=Number(t);return Number.isFinite(n)?n:void 0}function te(e){let t=m(e);if(t&&!t.includes(` `))return h(t)}function g(e){if(e===void 0)return`normal`;let t=m(e);if(t&&(t===`normal`||t===`italic`))return t}function _(e){let t=e.internalWeight??ee(e.weight),n=(e.internalStyle?h(e.internalStyle):void 0)??(e.google?g(e.style):te(e.style));return{fontFamily:e.fontFamily,...t===void 0?{}:{fontWeight:t},...n?{fontStyle:n}:{}}}function v(e,t){let n=t.fontStyle?h(t.fontStyle):void 0;return`.${e} { ${[`font-family: ${t.fontFamily}`,...t.fontWeight===void 0?[]:[`font-weight: ${t.fontWeight}`],...n?[`font-style: ${n}`]:[]].join(`; `)}; }
`}function y(e){return e.endsWith(`.woff2`)?`font/woff2`:e.endsWith(`.woff`)?`font/woff`:e.endsWith(`.ttf`)?`font/ttf`:e.endsWith(`.otf`)?`font/otf`:e.endsWith(`.eot`)?`font/eot`:`font/woff2`}var b=Symbol.for(`vinext.font.owner`);function x(e,t){let n=globalThis,r=n[b];n[b]=typeof e==`string`?e:void 0;try{return t()}finally{n[b]=r}}function S(){let e=globalThis[b];return typeof e==`string`?e:null}function C(e,t,n,r){let i=S(),a=e.get(t);a?a.owners!==null&&(i===null?a.owners=null:a.owners.add(i)):e.set(t,{value:n,owners:i===null?null:new Set([i]),onceKey:r})}function w(e,t){let n=t?new Set(t):null,r=new Set,i=[];for(let t of e.values())if(!(n&&t.owners&&!ne(t.owners,n))){if(t.onceKey!==void 0){if(r.has(t.onceKey))continue;r.add(t.onceKey)}i.push(t.value)}return i}function ne(e,t){for(let n of e)if(t.has(n))return!0;return!1}var re=Symbol.for(`vinext.font.injectedFonts`),ie=Symbol.for(`vinext.font.injectedClassRules`),ae=Symbol.for(`vinext.font.injectedVariableRules`),oe=Symbol.for(`vinext.font.injectedSelfHosted`),se=Symbol.for(`vinext.font.ssrFontStyles`),T=Symbol.for(`vinext.font.ssrFontUrls`),E=Symbol.for(`vinext.font.ssrFontPreloads`),D=globalThis,O=D[re]??=new Set;function k(e){return`--font-`+e.toLowerCase().replace(/\s+/g,`-`)}function A(e){return e.toLowerCase().replace(/[^a-z0-9_-]+/g,`_`).replace(/^_+|_+$/g,``)||`font`}function j(e){return e?[...new Set((Array.isArray(e)?e:[e]).map(e=>e.trim()).filter(Boolean))].sort().join(`,`):``}function M(e){let t=j(e);return t===`variable`?``:t}function N(e){let t=new Set((Array.isArray(e)?e:e?[e]:[]).map(e=>e.trim()).filter(Boolean)),n=t.has(`italic`),r=t.has(`normal`);return n?r?`italic,normal`:`italic`:``}function P(e){return e?e.map(e=>e.trim()).join(`,`):``}function F(e){return e===void 0?``:e?`1`:`0`}function I(e){return e===void 0?``:typeof e==`boolean`?F(e):e}function L(e){let t=0x811c9dc5;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619)>>>0;return t.toString(36).padStart(7,`0`)}function R(e,t,n,r){return L([e,n,M(t.weight),N(t.style),j(t.subsets),t.display??`swap`,F(t.preload),P(r),I(t.adjustFontFallback),j(t.axes),t._vinext?.font?.selfHostedCSS??``,t._vinext?.font?.fontWeight?.toString()??``,t._vinext?.font?.fontStyle??``].join(`\0`))}function z(e,t){let n=t.weight?Array.isArray(t.weight)?t.weight:[t.weight]:[],r=t.style?Array.isArray(t.style)?t.style:[t.style]:[],i=r.includes(`italic`),a=r.includes(`normal`),o=i?[...a?[`0`]:[],`1`]:void 0,s=n.length===1&&n[0]===`variable`?[]:n;return u(e,{wght:s.length>0?s:o?[`400`]:void 0,ital:o},t.display??`swap`)}function B(e){if(!O.has(e)&&(O.add(e),typeof document<`u`)){let t=document.createElement(`link`);t.rel=`stylesheet`,t.href=e,document.head.appendChild(t)}}var V=D[ie]??=new Set;function H(e,t){if(typeof document>`u`){C(G,`class:${e}`,v(e,t));return}if(V.has(e))return;V.add(e);let n=v(e,t),r=document.createElement(`style`);r.textContent=n,r.setAttribute(`data-vinext-font-class`,e),document.head.appendChild(r)}var U=D[ae]??=new Set;function W(e,t,n){let r=`.${e} { ${t}: ${n}; }
`;if(typeof document>`u`){C(G,`variable:${e}`,r);return}if(U.has(e))return;U.add(e);let i=document.createElement(`style`);i.textContent=r,i.setAttribute(`data-vinext-font-variable`,e),document.head.appendChild(i)}var G=D[se]??=new Map;function K(e){return w(G,e)}var q=D[T]??=new Map;function ce(e){return w(q,e)}var J=D[E]??=new Map;function le(e){return w(J,e)}function ue(e){if(typeof document>`u`)for(let t of e)t.startsWith(`/`)&&C(J,t,{href:t,type:y(t)})}var Y=D[oe]??=new Set;function X(e,t=[]){if(ue(t),typeof document>`u`){C(G,`face:${e}`,e);return}if(Y.has(e))return;Y.add(e);let n=document.createElement(`style`);n.textContent=e,n.setAttribute(`data-vinext-font-selfhosted`,`true`),document.head.appendChild(n)}function Z(e){return function(e={}){return x(e._vinextOwner,()=>t(e))};function t(t){let n=t._vinext?.font,r=t.fallback??[],i=t.adjustFontFallback===!1||!n?.adjustedFallbackCSS?[]:[`'${d(e)} Fallback'`],a=[`'${d(e)}'`,...i,...r.map(p)].join(`, `),o=k(e),s=t.variable?f(t.variable)??o:o,c=R(e,t,s,r),l=A(e),u=`__font_${l}_${c}`,m=`__variable_${l}_${c}`,h=_({fontFamily:a,weight:t.weight,style:t.style,internalWeight:n?.fontWeight,internalStyle:n?.fontStyle,google:!0});if(n?.selfHostedCSS)X(n.selfHostedCSS,n.preloadUrls);else{let n=z(e,t);B(n),typeof document>`u`&&C(q,n,n)}return t.adjustFontFallback!==!1&&n?.adjustedFallbackCSS&&X(n.adjustedFallbackCSS),H(u,h),t.variable&&W(m,s,a),{className:u,style:h,...t.variable?{variable:m}:{}}}}var de=new Proxy({},{get(e,t){if(typeof t==`string`)return t==="__esModule"?!0:t==="default"?de:Z(t.replace(/_/g,` `).replace(/([a-z])([A-Z])/g,`$1 $2`))}}),fe=((e,t,n,r,i)=>{let a,o;return function(){let s=i()?.()?.nonce;return o&&s===a||(o=e.createElement(e.Fragment,null,[...t.css.map(t=>e.createElement(`link`,{key:`css:`+t,rel:`stylesheet`,crossOrigin:`anonymous`,...s?{nonce:s}:{},precedence:r,href:t,"data-rsc-css-href":t})),n]),a=s),o}})(s.default,n.serverResources[`src/app/layout.tsx`],void 0,`vite-rsc/importer-resources`,i),pe=Z(`Inter`),me=Z(`Playfair Display`),he=Z(`Courier Prime`),ge=Z(`Orbitron`),_e=a(()=>{throw Error(`Unexpectedly client reference export 'Toaster' is called on server`)},`833308ed4183`,`Toaster`),ve=a(()=>{throw Error(`Unexpectedly client reference export 'ThemeProvider' is called on server`)},`41578ab9c9e0`,`ThemeProvider`),ye=a(()=>{throw Error(`Unexpectedly client reference export 'ThemeEffects' is called on server`)},`b4913eecd677`,`ThemeEffects`),be=a(()=>{throw Error(`Unexpectedly client reference export 'AppShell' is called on server`)},`cd32d6ab0418`,`AppShell`),xe=t({default:()=>Oe,metadata:()=>Ee}),Q=o(),Se=pe({_vinextOwner:`src/app/layout.tsx`,subsets:[`latin`],variable:`--font-sans`,_vinext:{font:{selfHostedCSS:`/* cyrillic-ext */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/inter-9df0d028785c/inter-82bff72d.woff2) format('woff2');
  unicode-range: U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F;
}
/* cyrillic */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/inter-9df0d028785c/inter-648e16e5.woff2) format('woff2');
  unicode-range: U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116;
}
/* greek-ext */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/inter-9df0d028785c/inter-81e04d01.woff2) format('woff2');
  unicode-range: U+1F00-1FFF;
}
/* greek */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/inter-9df0d028785c/inter-d1a6b013.woff2) format('woff2');
  unicode-range: U+0370-0377, U+037A-037F, U+0384-038A, U+038C, U+038E-03A1, U+03A3-03FF;
}
/* vietnamese */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/inter-9df0d028785c/inter-51a8b8cc.woff2) format('woff2');
  unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB;
}
/* latin-ext */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/inter-9df0d028785c/inter-8db98500.woff2) format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
/* latin */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/inter-9df0d028785c/inter-85f3b60b.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
`,preloadUrls:[`/_next/static/_vinext_fonts/inter-9df0d028785c/inter-85f3b60b.woff2`],adjustedFallbackCSS:`@font-face {
  font-family: 'Inter Fallback';
  src: local("Arial");
  ascent-override: 90.44%;
  descent-override: 22.52%;
  line-gap-override: 0.00%;
  size-adjust: 107.12%;
}
`,fontStyle:`normal`}}}),Ce=me({_vinextOwner:`src/app/layout.tsx`,subsets:[`latin`],variable:`--font-serif`,_vinext:{font:{selfHostedCSS:`/* cyrillic */
@font-face {
  font-family: 'Playfair Display';
  font-style: normal;
  font-weight: 400 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/playfair-display-ea556d6d5df9/playfair-display-73961b9b.woff2) format('woff2');
  unicode-range: U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116;
}
/* vietnamese */
@font-face {
  font-family: 'Playfair Display';
  font-style: normal;
  font-weight: 400 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/playfair-display-ea556d6d5df9/playfair-display-49e0be96.woff2) format('woff2');
  unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB;
}
/* latin-ext */
@font-face {
  font-family: 'Playfair Display';
  font-style: normal;
  font-weight: 400 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/playfair-display-ea556d6d5df9/playfair-display-f556cda9.woff2) format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
/* latin */
@font-face {
  font-family: 'Playfair Display';
  font-style: normal;
  font-weight: 400 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/playfair-display-ea556d6d5df9/playfair-display-9deeae77.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
`,preloadUrls:[`/_next/static/_vinext_fonts/playfair-display-ea556d6d5df9/playfair-display-9deeae77.woff2`],adjustedFallbackCSS:`@font-face {
  font-family: 'Playfair Display Fallback';
  src: local("Times New Roman");
  ascent-override: 97.25%;
  descent-override: 22.56%;
  line-gap-override: 0.00%;
  size-adjust: 111.26%;
}
`,fontStyle:`normal`}}}),$=he({_vinextOwner:`src/app/layout.tsx`,subsets:[`latin`],weight:[`400`,`700`],variable:`--font-mono`,_vinext:{font:{selfHostedCSS:`/* latin-ext */
@font-face {
  font-family: 'Courier Prime';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/courier-prime-2a527e2aa0fa/courier-prime-dc7c23a2.woff2) format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
/* latin */
@font-face {
  font-family: 'Courier Prime';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/courier-prime-2a527e2aa0fa/courier-prime-1f4f67e2.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
/* latin-ext */
@font-face {
  font-family: 'Courier Prime';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/courier-prime-2a527e2aa0fa/courier-prime-2345c799.woff2) format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
/* latin */
@font-face {
  font-family: 'Courier Prime';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/courier-prime-2a527e2aa0fa/courier-prime-a52ee50e.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
`,preloadUrls:[`/_next/static/_vinext_fonts/courier-prime-2a527e2aa0fa/courier-prime-1f4f67e2.woff2`,`/_next/static/_vinext_fonts/courier-prime-2a527e2aa0fa/courier-prime-a52ee50e.woff2`],adjustedFallbackCSS:`@font-face {
  font-family: 'Courier Prime Fallback';
  src: local("Arial");
  ascent-override: 58.08%;
  descent-override: 25.41%;
  line-gap-override: 0.00%;
  size-adjust: 134.50%;
}
`,fontStyle:`normal`}}}),we=ge({_vinextOwner:`src/app/layout.tsx`,subsets:[`latin`],variable:`--font-orbitron`,_vinext:{font:{selfHostedCSS:`/* latin */
@font-face {
  font-family: 'Orbitron';
  font-style: normal;
  font-weight: 400 900;
  font-display: swap;
  src: url(/_next/static/_vinext_fonts/orbitron-1ddf499bb22f/orbitron-084c5385.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
`,preloadUrls:[`/_next/static/_vinext_fonts/orbitron-1ddf499bb22f/orbitron-084c5385.woff2`],adjustedFallbackCSS:`@font-face {
  font-family: 'Orbitron Fallback';
  src: local("Arial");
  ascent-override: 81.50%;
  descent-override: 19.59%;
  line-gap-override: 0.00%;
  size-adjust: 124.05%;
}
`,fontStyle:`normal`}}}),Te=String.raw`(()=>{if(window.__streamEarnPointerRepair)return;window.__streamEarnPointerRepair=1;let downX=0,downY=0,moved=false;const interactive='a,button,input,textarea,select,[role="button"],[role="menuitem"]';const disabled=(el)=>!el||el.hasAttribute('disabled')||el.getAttribute('aria-disabled')==='true'||el.getAttribute('data-disabled')==='true';const locked=(el)=>!!el?.closest?.('[aria-modal="true"],[role="dialog"][data-state="open"],[data-interaction-lock="true"]');const nearest=(list)=>{for(const el of list){if(!(el instanceof HTMLElement)||disabled(el)||locked(el))continue;const hit=el.closest(interactive);if(hit instanceof HTMLElement&&!disabled(hit)&&!locked(hit))return hit}return null};document.addEventListener('pointerdown',(e)=>{downX=e.clientX;downY=e.clientY;moved=false},{capture:true,passive:true});document.addEventListener('pointermove',(e)=>{if(Math.abs(e.clientX-downX)>8||Math.abs(e.clientY-downY)>8)moved=true},{capture:true,passive:true});document.addEventListener('pointerup',(e)=>{if(moved)return;const target=e.target instanceof Element?e.target:null;if(target?.closest(interactive))return;const hit=nearest(document.elementsFromPoint(e.clientX,e.clientY));if(!hit)return;try{if(hit instanceof HTMLInputElement||hit instanceof HTMLTextAreaElement||hit instanceof HTMLSelectElement){hit.focus({preventScroll:true});if(hit instanceof HTMLSelectElement)hit.click()}else{hit.click()}}catch{}},{capture:true,passive:true});})();`,Ee={title:`StreamEarn`,description:`Personal AI, learning, opportunity and project command centre.`,icons:{icon:[{url:`/streamearn-mark.svg`,type:`image/svg+xml`}],shortcut:[`/streamearn-mark.svg`],apple:[{url:`/streamearn-mark.svg`}]}};function De({children:e}){return(0,Q.jsxs)(`html`,{lang:`en`,suppressHydrationWarning:!0,children:[(0,Q.jsxs)(`head`,{children:[(0,Q.jsx)(`link`,{rel:`stylesheet`,href:`/project-command-center.css`}),(0,Q.jsx)(`script`,{dangerouslySetInnerHTML:{__html:Te}})]}),(0,Q.jsx)(`body`,{className:`${Se.variable} ${Ce.variable} ${$.variable} ${we.variable} font-sans antialiased`,children:(0,Q.jsxs)(ve,{storageKey:`theme`,defaultTheme:`Batman`,children:[(0,Q.jsx)(ye,{}),(0,Q.jsx)(be,{children:e}),(0,Q.jsx)(_e,{})]})})]})}var Oe=ke(De,`default`);function ke(e,t){if(typeof e!=`function`)return e;function n(t){return c.createElement(c.Fragment,null,c.createElement(fe),c.createElement(e,t))}return Object.defineProperty(n,"name",{value:t}),n}export{w as a,K as i,ce as n,le as r,xe as t};
//# sourceMappingURL=layout-H6lwIPMM.js.map