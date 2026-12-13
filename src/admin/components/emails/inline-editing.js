/**
 * Convierte el HTML del correo en una vista editable: al hacer clic en el logo o en un texto
 * marcado con `data-edit` (los marca la API) el texto pasa a editarse en el mismo lugar.
 *
 * Corre dentro de un iframe con `sandbox="allow-scripts"` (origen opaco: no toca la página ni la sesión)
 * y habla con el panel por postMessage:
 *   iframe → panel: start | input | commit | end | logo
 *   panel → iframe: insert (inserta una variable en el texto que se está editando)
 */
const STYLE = `
[data-edit]{cursor:pointer;outline:2px dashed transparent;outline-offset:5px;border-radius:4px;transition:outline-color .15s,background .15s}
[data-edit]:hover{outline-color:rgba(212,175,55,.9)}
[data-edit].is-editing{outline:2px solid #d4af37;background:rgba(212,175,55,.14);cursor:text;white-space:pre-wrap}
[data-edit="logo"]:hover{opacity:.85}
[data-edit="message"].is-editing,[data-edit="closing"].is-editing{font-family:Inter,Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65;color:#2a2620;margin:0 0 16px}
`;

const SINGLE_LINE = ["eyebrow", "title", "intro", "ctaLabel", "tagline", "footerNote"];

const clientScript = (raw) => `
(function(){
  var RAW=${JSON.stringify(raw).replace(/</g, "\\u003c")};
  var SINGLE=${JSON.stringify(SINGLE_LINE)};
  var cur=null, field=null, html="";
  function send(m){ m.source="email-editor"; parent.postMessage(m,"*"); }
  function value(){ return cur.innerText.replace(/\\u00a0/g," ").replace(/\\n+$/,""); }
  function start(el){
    if(cur) return;
    cur=el; field=el.dataset.edit; html=el.innerHTML;
    el.classList.add("is-editing");
    el.textContent=RAW[field]==null?"":RAW[field];
    el.setAttribute("contenteditable","plaintext-only");
    el.focus();
    var r=document.createRange(); r.selectNodeContents(el); r.collapse(false);
    var s=getSelection(); s.removeAllRanges(); s.addRange(r);
    send({type:"start",field:field});
  }
  function finish(){
    if(!cur) return;
    var el=cur, f=field, v=value(), changed=v!==(RAW[f]==null?"":RAW[f]);
    cur=null; field=null;
    el.removeAttribute("contenteditable"); el.classList.remove("is-editing");
    if(changed){ send({type:"commit",field:f,value:v}); } else { el.innerHTML=html; send({type:"end",field:f,value:v}); }
  }
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest("a"); if(a) e.preventDefault();
    var el=e.target.closest&&e.target.closest("[data-edit]"); if(!el) return;
    if(el.dataset.edit==="logo"){ send({type:"logo"}); return; }
    start(el);
  });
  document.addEventListener("input",function(){ if(cur) send({type:"input",field:field,value:value()}); });
  document.addEventListener("focusout",function(){ setTimeout(function(){ if(cur && document.activeElement!==cur) finish(); },0); });
  document.addEventListener("keydown",function(e){
    if(!cur) return;
    if(e.key==="Escape"){ cur.textContent=RAW[field]==null?"":RAW[field]; cur.blur(); }
    else if(e.key==="Enter" && SINGLE.indexOf(field)>=0){ e.preventDefault(); cur.blur(); }
  });
  window.addEventListener("message",function(e){
    if(e.data && e.data.type==="insert" && cur) document.execCommand("insertText",false,e.data.text);
  });
})();
`;

/** `raw`: texto original (con {{variables}}) de cada campo editable, para mostrarlo al editar. */
export function makeEditable(html, raw) {
  const extra = `<style>${STYLE}</style><script>${clientScript(raw)}</script>`;
  return html.includes("</body>") ? html.replace("</body>", `${extra}</body>`) : html + extra;
}
