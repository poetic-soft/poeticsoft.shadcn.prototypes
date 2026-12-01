import{r as s,j as i}from"./main-CaRbLbGu.js";/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),g=e=>e.replace(/^([A-Z])|[\s-_]+(\w)/g,(t,r,o)=>o?o.toUpperCase():r.toLowerCase()),l=e=>{const t=g(e);return t.charAt(0).toUpperCase()+t.slice(1)},m=(...e)=>e.filter((t,r,o)=>!!t&&t.trim()!==""&&o.indexOf(t)===r).join(" ").trim(),w=e=>{for(const t in e)if(t.startsWith("aria-")||t==="role"||t==="title")return!0};/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var C={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L=s.forwardRef(({color:e="currentColor",size:t=24,strokeWidth:r=2,absoluteStrokeWidth:o,className:n="",children:a,iconNode:d,...u},f)=>s.createElement("svg",{ref:f,...C,width:t,height:t,stroke:e,strokeWidth:o?Number(r)*24/Number(t):r,className:m("lucide",n),...!a&&!w(u)&&{"aria-hidden":"true"},...u},[...d.map(([h,p])=>s.createElement(h,p)),...Array.isArray(a)?a:[a]]));/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b=(e,t)=>{const r=s.forwardRef(({className:o,...n},a)=>s.createElement(L,{ref:a,iconNode:t,className:m(`lucide-${x(l(e))}`,`lucide-${e}`,o),...n}));return r.displayName=l(e),r};function y({kicker:e,title:t,intro:r}){return i.jsxs("header",{className:"flex flex-col gap-1",children:[i.jsx("p",{className:"text-sm font-medium text-primary",children:e}),i.jsx("h2",{className:"text-2xl font-semibold tracking-tight",children:t}),i.jsx("p",{className:"max-w-2xl text-sm leading-relaxed text-muted-foreground",children:r})]})}const c="es-ES",A=["L","M","X","J","V","S","D"];function E(e){return`${e}% de la cohorte`}function $(e){return e.toLocaleString(c)}function j(e){const t=new Date(e);return Number.isNaN(t.getTime())?e:t.toLocaleDateString(c,{day:"numeric",month:"short"})}function S(e){const t=new Date(e);return Number.isNaN(t.getTime())?"Conseguida hoy":`Conseguida el ${t.toLocaleDateString(c,{day:"numeric",month:"short",year:"numeric"})}`}function D(e){const t=Math.max(0,Math.floor(e/1e3)),r=Math.floor(t/3600),o=Math.floor(t%3600/60),n=t%60;return`Termina en ${r} h ${o} min ${n} s`}function k(e){return`/prototipo/j/p/${e}/puntos`}export{c as L,y as S,A as W,D as a,S as b,b as c,j as d,$ as f,k as p,E as r};
