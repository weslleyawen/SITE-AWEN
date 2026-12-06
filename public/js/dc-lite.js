/* AWEN · mini-runtime das páginas interativas (abas, formulário e balão).
   Lê o modelo em <template id="dc-tpl">, aplica o estado do componente e
   atualiza só o que mudou na tela, sem recarregar a página. */
(function () {
  var EXPR = /\{\{\s*([\s\S]+?)\s*\}\}/g;
  var ONLY = /^\s*\{\{\s*([\s\S]+?)\s*\}\}\s*$/;

  function ev(expr, scope) {
    try { return new Function('s', 'with(s){return (' + expr + ');}')(scope); }
    catch (e) { return undefined; }
  }
  function interp(str, scope) {
    return str.replace(EXPR, function (_, x) { var v = ev(x, scope); return v == null ? '' : String(v); });
  }
  function eventName(attr, el) {
    var n = attr.slice(2).toLowerCase();
    if (n === 'change' && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return 'input';
    return n;
  }

  function build(node, scope, out) {
    if (node.nodeType === 3) { out.push(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      var m = ONLY.exec(node.getAttribute('list') || ''), list = m ? ev(m[1], scope) : [];
      var as = node.getAttribute('as') || 'item';
      (list || []).forEach(function (item, i) {
        var s = Object.create(scope); s[as] = item; s.$index = i;
        kids(node, s, out);
      });
      return;
    }
    if (tag === 'sc-if') {
      var m2 = ONLY.exec(node.getAttribute('value') || '');
      if (m2 && ev(m2[1], scope)) kids(node, scope, out);
      return;
    }
    var el = document.createElement(tag);
    el._h = {};
    for (var i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i], name = a.name, val = a.value;
      if (name.indexOf('hint-') === 0) continue;
      var only = ONLY.exec(val);
      if (/^on[a-z]+$/i.test(name) && only) { el._h[eventName(name, el)] = ev(only[1], scope); continue; }
      if (name === 'value' && (tag === 'input' || tag === 'select' || tag === 'textarea')) { el._val = interp(val, scope); continue; }
      el.setAttribute(name, interp(val, scope));
    }
    if (tag === 'video' && el.hasAttribute('muted')) el.muted = true;
    var c = []; kids(node, scope, c); c.forEach(function (n) { el.appendChild(n); });
    out.push(el);
  }
  function kids(node, scope, out) {
    var src = node.content || node;
    for (var n = src.firstChild; n; n = n.nextSibling) build(n, scope, out);
  }

  function bind(el) {
    if (el._bound) return; el._bound = {};
    Object.keys(el._h || {}).forEach(function (t) { listen(el, t); });
  }
  function listen(el, t) {
    if (el._bound[t]) return; el._bound[t] = true;
    el.addEventListener(t, function (e) { var f = el._h && el._h[t]; if (typeof f === 'function') f(e); });
  }
  function applyVal(el) {
    if (el._val === undefined) return;
    if (el.value !== el._val && document.activeElement !== el) el.value = el._val;
  }
  function finish(el) {
    if (el.nodeType !== 1) return;
    bind(el); applyVal(el);
    if (el.tagName === 'VIDEO' && el.hasAttribute('autoplay')) { el.muted = true; var pr = el.play && el.play(); if (pr && pr.catch) pr.catch(function () {}); }
    for (var n = el.firstChild; n; n = n.nextSibling) finish(n);
  }

  function patch(parent, fresh) {
    var old = Array.prototype.slice.call(parent.childNodes);
    var n = Math.max(old.length, fresh.length);
    for (var i = 0; i < n; i++) {
      var o = old[i], f = fresh[i];
      if (!f) { parent.removeChild(o); continue; }
      if (!o) { parent.appendChild(f); finish(f); continue; }
      if (o.nodeType !== f.nodeType || o.nodeName !== f.nodeName ||
          (o.nodeName === 'VIDEO' && o.getAttribute('src') !== f.getAttribute('src'))) {
        parent.replaceChild(f, o); finish(f); continue;
      }
      if (o.nodeType === 3) { if (o.nodeValue !== f.nodeValue) o.nodeValue = f.nodeValue; continue; }
      var j, a;
      for (j = o.attributes.length - 1; j >= 0; j--) { a = o.attributes[j].name; if (!f.hasAttribute(a)) o.removeAttribute(a); }
      for (j = 0; j < f.attributes.length; j++) { a = f.attributes[j]; if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); }
      o._h = f._h; o._val = f._val; o._bound = o._bound || {};
      Object.keys(o._h || {}).forEach(function (t) { listen(o, t); });
      applyVal(o);
      patch(o, Array.prototype.slice.call(f.childNodes));
    }
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (p) {
    var s = this.state, k; for (k in p) s[k] = p[k];
    if (this._render) this._render();
  };
  DCLogic.prototype.renderVals = function () { return {}; };
  window.DCLogic = DCLogic;

  window.mountDC = function (Component) {
    var tpl = document.getElementById('dc-tpl'), root = document.getElementById('dc-root');
    var c = new Component({});
    c._render = function () { var out = []; kids(tpl, c.renderVals(), out); patch(root, out); };
    c._render();
  };
})();
