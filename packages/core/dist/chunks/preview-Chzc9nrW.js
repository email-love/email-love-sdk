import { c as et, t as tt, a as nt, i as Re, p as Te, e as st, b as rt, d as ot, u as it, f as lt, I as at, h as ct, g as ut, j as ft, k as ht, w as dt, M as W, l as gt, r as pt, s as mt } from "./render-DfxT4IuU.js";
import { e as bt, a as wt, t as yt, b as kt, p as $t } from "./edsContent-MJpWfzkq.js";
import { p as St, O as vt } from "./words-D3WQPwjb.js";
import { createDesignSystem as xt } from "../design-system.js";
import { i as _t, c as jt, a as At } from "./edsComponentEditing-C8qzHkyw.js";
const pe = ["braze", "iterable", "sfmc", "customerio", "marketo", "beehiiv", "dotdigital", "html"], Ot = [
  "klaviyo",
  "mailchimp",
  "hubspot",
  "customerio",
  "sendgrid",
  "brevo",
  "activecampaign",
  "moengage",
  "mailjet",
  "postmark",
  "pardot",
  "airship",
  "sailthru",
  "emarsys",
  "mailerlite",
  "mailerliteclassic",
  "blueshift",
  "netcore",
  "sendx",
  "onesignal",
  "acoustic",
  "zeta",
  "insider"
], me = [...pe, ...Ot.filter((e) => !pe.includes(e))], Ce = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"], Et = /\{\{@([^@{}]+)@\}\}/g;
function Lt(e, t = []) {
  const n = new Set(t.map((r) => r.label));
  return [...new Set([...String(e || "").matchAll(Et)].map((r) => r[1]))].filter((r) => !n.has(r));
}
function Rt(e = {}, t = {}) {
  const n = {};
  for (const r of Ce) {
    const o = t && r in t ? t[r] : e?.[r];
    o != null && String(o).trim() && (n[r] = String(o).trim());
  }
  return n;
}
const Tt = /^bp_[a-z0-9]{8,24}$/;
function Ct(e) {
  function t(s) {
    if (!s || !Array.isArray(s.blocks)) throw new e(422, "document.blocks must be an array");
    if (s.blocks.length > 60) throw new e(422, "An email can have at most 60 blocks");
    return {
      format: "eds-email/1",
      subject: String(s.subject || "").slice(0, 300),
      preheader: String(s.preheader || "").slice(0, 300),
      ...me.includes(s.esp) ? { esp: s.esp } : {},
      // Which account on that platform: for what's offered and what Share lists first. Exports don't read it.
      ...me.includes(s.esp) && _t(s.espAccount) ? { espAccount: s.espAccount } : {},
      .../^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(String(s.lang || "")) ? { lang: String(s.lang) } : {},
      ...["auto", "ltr", "rtl"].includes(s.dir) ? { dir: s.dir } : {},
      ...Tt.test(String(s.brandProfile || "")) ? { brandProfile: String(s.brandProfile) } : {},
      ...s.forceLight === !0 ? { forceLight: !0 } : {},
      // Real headings: which section's headline is a heading (render.js numbers them H1, then H2, in order).
      ...n(s.headings) ? { headings: n(s.headings) } : {},
      // Email settings › Background: the color around this email. Absent, it follows the design system's.
      ...wt(s) ? { pageBackground: s.pageBackground } : {},
      // Email settings › Content background: behind transparent rows. Absent, it follows the design system's.
      ...bt(s) ? { contentBackground: s.contentBackground } : {},
      ...s.utm && typeof s.utm == "object" ? { utm: Object.fromEntries(Ce.filter((l) => l in s.utm).map((l) => [l, String(s.utm[l] ?? "").replace(/"/g, "").slice(0, 255)])) } : {},
      blocks: s.blocks.map((l, c) => ({
        id: String(l.id || `b${c + 1}`).slice(0, 40),
        component: String(l.component || ""),
        version: parseInt(l.version, 10) || 1,
        fields: l.fields && typeof l.fields == "object" ? l.fields : {},
        ...a(l),
        ...r(l),
        ...o(l)
      }))
    };
  }
  function n(s) {
    if (!s || typeof s != "object" || Array.isArray(s)) return null;
    const l = Object.entries(s).filter(([c, i]) => /^[\w-]{1,40}$/.test(c) && typeof i == "string" && /^[\w-]{1,64}$/.test(i)).slice(0, 60);
    return l.length ? Object.fromEntries(l) : null;
  }
  function r(s) {
    const { value: l, error: c } = At(s.spaceAbove);
    if (c) throw new e(422, c);
    return l ? { spaceAbove: l } : {};
  }
  function o(s) {
    const { value: l, error: c } = jt(s.padding);
    if (c) throw new e(422, c);
    return l ? { padding: l } : {};
  }
  function a(s) {
    const { value: l, error: c } = et(s.showWhen);
    if (c) throw new e(422, c);
    return l ? { showWhen: l } : {};
  }
  return t;
}
class Pt extends Error {
  constructor(t, n) {
    super(n), this.name = "DocumentError", this.status = t;
  }
}
const It = Ct(Pt), Pe = 102 * 1024, Mt = Pe * 0.85, Ie = (e) => e > Pe ? "over" : e > Mt ? "near" : null, be = (e) => Math.max(1, Math.round(e / 1024));
function Nt(e, { about: t = !1 } = {}) {
  const n = Ie(e), r = `${t ? "about " : ""}${be(e)} KB`;
  return n === "over" ? `The email is ${r}; Gmail cuts off anything over 102 KB` : n === "near" ? `The email is ${r}, close to Gmail's 102 KB limit` : `${t ? "About " : ""}${be(e)} KB, well under Gmail's 102 KB limit`;
}
const zt = String.raw`(?<![[%\w])\[(?![[\s])([A-Z][A-Za-z0-9 '’&/+.,-]{0,40}?)(?::\s*([^\[\]\n]{1,120}?))?\](?![\[\](])`, Bt = new RegExp(zt, "g"), Ut = 2e4;
function ie(e) {
  return [...String(e ?? "").slice(0, Ut).replace(/<[^<>]{0,2000}>/g, " ").matchAll(Bt)].map((n) => ({ text: n[0], label: n[1].trim(), hint: (n[2] || "").trim() }));
}
function le(e, t = 6) {
  const n = /* @__PURE__ */ new Map();
  for (const o of e) {
    const a = /^(.*?)\s*(\d{1,2})$/.exec(String(o).trim()), s = a ? a[1] : String(o).trim();
    s && (n.has(s) || n.set(s, /* @__PURE__ */ new Set()), a && n.get(s).add(Number(a[2])));
  }
  const r = [...n].map(([o, a]) => {
    if (!a.size) return o;
    const s = [...a].sort((c, i) => c - i), l = s.every((c, i) => !i || c === s[i - 1] + 1);
    return s.length === 1 ? `${o} ${s[0]}` : l ? `${o} ${s[0]}–${s.at(-1)}` : `${o} ${s.join(", ")}`;
  });
  return r.length > t ? [...r.slice(0, t), `${r.length - t} more`].join(", ") : r.join(", ");
}
function Dt(e) {
  for (const t of [e?.category, e?.zone]) if (t === "header" || t === "footer") return t;
  return "body";
}
const Wt = /unsubscribe|opt[\s-]?out|all rights reserved|©|&copy;|\(c\)\s*\d{4}|copyright|you(?:'|’| a)re receiving|you received this|receiving (?:this|these) emails?|no longer (?:wish|want) to receive|(?:email|manage|update) (?:your |my )?(?:email |subscription )?preferences|preference cent(?:er|re)|\{\{@@(?:unsubscribe|preferences)@@\}\}/i, Ft = /designed by|written by|made with love|promo(?:tion)?(?: code)? (?:is )?(?:valid|ends|expires|must|applies)|offer (?:is )?(?:valid|ends|expires)|exclusions apply|\bterms\b|\blegal\b|privacy/i, Gt = /\b\d{1,5}\s+(?:[A-Z0-9][\w.'’-]*\s+){1,4}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Suite|Ste|Place|Pl|Court|Ct|Parkway|Pkwy|Highway|Hwy)\.?,|\b[Pp]\.?\s?[Oo]\.?\s+[Bb]ox\s+\d+/, Kt = /\b[A-Z]{2},?\s+\d{5}(?:-\d{4})?\b/, Ht = /\b[\w.+-]{1,64}@[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63})*\.[a-z]{2,24}\b|mailto:/i, Me = 30, Q = /facebook|instagram|twitter|tiktok|youtube|linkedin|pinterest|threads|snapchat|spotify|discord|social/i, we = (e) => String(e ?? "").replace(/\s+/g, " ").trim();
function qt({ text: e = "", navLabels: t = [], logo: n = !1, social: r = !1, contentPictures: o = 0, headline: a = !1 } = {}) {
  const s = we(e).slice(0, 4e4), l = new Set(t.map((c) => we(c).toLowerCase()).filter((c) => c && c.length <= Me));
  return {
    legal: Wt.test(s),
    print: Ft.test(s) || Gt.test(s) || Kt.test(s) || Ht.test(s),
    nav: l.size >= 3,
    logo: !!n,
    social: !!r,
    content: o > 0 || !!a
  };
}
function Zt(e, { atEnd: t = !1 } = {}) {
  return e.legal || e.print && (e.logo || e.nav || e.social) ? !0 : t ? e.print || e.social || e.nav || e.logo && !e.content : (e.print || e.social) && !e.content;
}
const Xt = (e) => e.logo && e.nav && !e.legal && !e.print && !e.social, Yt = (e) => e.legal && (e.logo || e.nav || e.social), Vt = /\{\{|\{%|%%|\*\||\[\[/, ye = /logo|wordmark|brand ?mark/i, Qt = /\/eds2-assets\/(?:social\/|ueds\/icons\/|ueds\/images\/(?:heart|icon-48|logo-dark|logo-light|social-[a-z]+)\.png)/i, ue = 64, Jt = 400, en = /button|cta/i, N = (e) => !!e && typeof e == "object" && !Array.isArray(e), G = (e) => {
  const t = String(e ?? "").slice(0, 2e4), n = t.lastIndexOf(">") + 1;
  return (t.slice(0, n).replace(/<[^>]+>/g, " ") + t.slice(n)).replace(/&nbsp;|&#160;/gi, " ").replace(/&copy;|&#169;/gi, "©").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
}, tn = (e) => e?.editing?.locked === !0;
function Ne(e, t, n) {
  return { ...Object.fromEntries((e?.fields || []).filter((o) => o.default !== void 0).map((o) => [o.key, nt(structuredClone(o.default), n)])), ...N(t) ? t : {} };
}
const J = (e, t) => new RegExp(`\\s${t}="([^"]*)"`, "i").exec(e)?.[1];
function ee(e, t) {
  if (e == null) return null;
  const n = /^\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*$/i.exec(e);
  if (n) return Number(n[1]) || null;
  const r = /^\s*\{\{\s*([\w]+)\s*\}\}\s*px\s*$/i.exec(e), o = r && Number(t?.[r[1]]);
  return o > 0 ? o : null;
}
function ze(e, t, n) {
  const r = String(e?.template || ""), o = Number(n?.layout?.width) > 0 ? Number(n.layout.width) : 600, a = (u) => {
    const w = r.lastIndexOf("<mj-column", u), b = r.lastIndexOf("<mj-section", u);
    if (w < 0 || w < b) return null;
    const g = J(r.slice(w, r.indexOf(">", w) + 1), "width");
    if (g && /%\s*$/.test(g)) return Math.round(o * parseFloat(g) / 100) || null;
    if (g) return ee(g, t);
    const d = r.indexOf("</mj-section>", u), p = (r.slice(Math.max(b, 0), d < 0 ? void 0 : d).match(/<mj-column\b/g) || []).length;
    return p > 1 ? Math.round(o / p) : null;
  }, s = tt(r).elements.filter((u) => u.tag === "mj-image").map((u) => ({ keys: u.keys, tag: r.slice(u.start, u.open), start: u.start })), l = (u, w) => {
    const b = s.find((d) => u.every((p) => d.keys.includes(p))) || s.find((d) => d.keys.includes(u.at(-1)));
    return { width: (b ? ee(J(b.tag, "width"), t) ?? a(b.start) : null) ?? w ?? null, height: b ? ee(J(b.tag, "height"), t) : null };
  }, c = (u) => new RegExp(`background-url="\\{\\{\\{?\\s*${String(u).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.src\\s*\\}?\\}\\}"`).test(r), i = [], f = (u, w, b, g, d = null, p = {}) => {
    N(w) && typeof w.src == "string" && w.src.trim() && i.push({ field: u, value: w, put: b, ...g, list: d, slot: p.slot || u.key, item: p.item || null, index: p.index ?? null, background: !!p.background });
  }, m = (e?.fields || []).filter((u) => u.type === "list" && /^column_\d$/.test(u.key)).length;
  for (const u of e?.fields || []) {
    const w = t?.[u.key];
    if (u.type === "image")
      f(u, w, (b) => {
        t[u.key] = b;
      }, c(u.key) ? { width: o, height: null } : l([u.key]), null, { background: c(u.key) });
    else if (u.type === "list" && Array.isArray(w)) {
      const b = m > 1 && /^column_\d$/.test(u.key) ? m : Math.min(Math.max(w.length, 1), 3), g = Math.round(o / b);
      w.forEach((d, p) => {
        if (N(d)) {
          for (const y of u.item_fields || [])
            y.type !== "image" || d.kind && d.kind !== "image" || f({ ...y, locked: u.locked || y.locked }, d[y.key], (h) => {
              d[y.key] = h;
            }, l([u.key, y.key], g), u, { slot: `${u.key}.${p}.${y.key}`, item: d, index: p });
          if (d.kind === "nested" && Array.isArray(d.content?.columns))
            for (const y of d.content.columns) for (const h of Array.isArray(y?.items) ? y.items : [])
              N(h) && h.kind === "image" && f({ key: "image", type: "image", locked: u.locked }, h.image, (k) => {
                h.image = k;
              }, { width: Math.round(g / d.content.columns.length), height: null }, u, { slot: `${u.key}.${p}.image`, index: p });
          if (d.kind === "carousel" && Array.isArray(d.content?.images))
            for (const y of d.content.images) N(y) && f({ key: "images", type: "image", locked: u.locked }, y, (h) => {
              for (const k of Object.keys(y)) k in h || delete y[k];
              Object.assign(y, h);
            }, { width: g, height: null }, u, { slot: `${u.key}.${p}.images`, index: p });
        }
      });
    }
  }
  return i;
}
const nn = (e) => new Set(["logo", "logo_on_dark"].map((t) => e?.[t]?.src).filter((t) => typeof t == "string" && t.trim()).map((t) => t.trim()));
function K(e, t) {
  const { field: n, value: r, width: o } = e;
  if (typeof n?.default?.src == "string" && /^\$tokens\.logo/.test(n.default.src) || nn(t).has(String(r?.src || "").trim()) || ye.test(`${n?.key || ""} ${n?.label || ""}`)) return !0;
  if (o == null || o > Jt) return !1;
  const a = String(r?.alt || "").trim().toLowerCase(), s = String(t?.logo?.alt || "").trim().toLowerCase();
  return ye.test(a) || s.length > 1 && a === s;
}
function sn(e, t) {
  const n = String(e.value?.src || "").trim();
  return !n || Vt.test(n) || e.field?.locked ? !0 : Re(n) ? !1 : Qt.test(n) || K(e, t) || e.width != null && e.width <= ue;
}
function rn(e, t) {
  if (!e || tn(e)) return [];
  const n = Ne(e, {}, t);
  return X(e, n, t).chrome ? [] : ze(e, n, t).filter((r) => !sn(r, t) && !r.background).map((r) => ({ slot: r.slot, ...r.width ? { width: r.width } : {}, ...r.height ? { height: r.height } : {} }));
}
function ke(e) {
  const t = [], n = String(e ?? "").slice(0, 2e4), r = n.toLowerCase();
  for (let o = 0; t.length < 50; ) {
    const a = r.indexOf("<a", o);
    if (a < 0) break;
    const s = n.indexOf(">", a), l = s < 0 ? -1 : r.indexOf("</a>", s);
    if (l < 0) break;
    t.push(G(n.slice(s + 1, l))), o = l + 4;
  }
  return t;
}
const on = (e) => {
  const t = String(e.value?.alt || "").trim();
  return t.length > 0 && t.length <= Me && e.height != null && e.height <= 80 && (e.width == null || e.width >= e.height * 2);
}, ln = (e) => e.height != null && e.height <= 100 && e.width != null && e.width >= e.height * 4;
function an(e, t, n, r) {
  let o = "", a = 0, s = !1, l = !1;
  const c = [], i = (u, w) => {
    for (const b of u || []) {
      const g = w?.[b.key], d = `${b.key} ${b.label || ""}`;
      if ((b.type === "text" || b.type === "rich_text") && typeof g == "string") {
        const p = G(g);
        o += ` ${p}`, c.push(...ke(g)), en.test(d) && p && (a++, c.push(p)), /head|title/i.test(d) && p && (s = !0);
      } else b.type === "link" && typeof g == "string" ? (/\{\{@@(?:unsubscribe|preferences)@@\}\}/.test(g) && (o += " unsubscribe"), Q.test(`${d} ${g}`) && (l = !0)) : b.type === "image" && Q.test(`${d} ${g?.alt || ""}`) ? l = !0 : b.type === "list" && Array.isArray(g) && g.slice(0, 50).forEach((p) => {
        N(p) && (p.kind === "social" && (l = !0), p.kind === "button" && String(p.label || "").trim() && (a++, c.push(String(p.label))), i(b.item_fields, p));
      });
    }
  };
  i(e?.fields, t);
  const f = String(e?.template || "").slice(0, 5e4).replace(/\{\{[^{}]*\}\}\}?/g, " ");
  o += ` ${G(f)}`, c.push(...ke(f)), /<mj-social\b/i.test(f) && (l = !0), /<mj-button\b/i.test(f) && a++;
  let m = 0;
  for (const u of r) {
    const w = G(u.value?.alt);
    w && (o += ` ${w}`), Q.test(w) && (l = !0), !(K(u, n) || u.width != null && u.width <= ue) && (on(u) ? c.push(u.value.alt) : ln(u) || m++);
  }
  return { text: o.replace(/\s+/g, " ").trim(), navLabels: c, buttons: a, social: l, headline: s, contentPictures: m };
}
function X(e, t, n) {
  const r = String(e?.name || ""), o = Dt(e), a = ze(e, t, n), s = [e?.source?.role, e?.source?.emails?.kind], l = o === "header" || /^\s*(?:header|logo|masthead|pre-?header)\b/i.test(r) || s.includes("header"), c = a.some((h) => K(h, n)) || /\{\{\{?\s*tokens\.logo/.test(String(e?.template || "")) || l && a.some((h) => !h.list), i = an(e, t, n, a), f = qt({ ...i, logo: c }), m = /^\s*footer\b/i.test(r) || s.includes("footer"), u = m || o === "footer" || s.includes("footer_part"), w = !l && (u || Zt(f)), b = !l && !w && Xt(f), g = w && !s.includes("footer_part") && Yt(f), d = c && a.every((h) => K(h, n) || h.width != null && h.width <= ue), p = !w && !b && (l || d && !i.buttons && i.text.length <= 160), y = !a.length && !i.buttons && i.text.length <= 160;
  return {
    header: p,
    footer: g,
    footerPart: w && !g,
    run: w,
    logoAndLinks: b,
    thin: y,
    logo: c,
    chrome: p || w || b,
    strength: m ? 2 : o === "footer" ? 1 : 0
  };
}
const $e = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)", Se = "\\d{1,2}(?:st|nd|rd|th)?", cn = new RegExp(`\\b${$e}\\.?\\s+${Se}(?:\\s*(?:[-–—]|to|through|thru)\\s*(?:${$e}\\.?\\s+)?${Se})?(?:,?\\s+\\d{4})?\\b|(?<![\\d/])\\b\\d{1,2}\\/\\d{1,2}(?:\\/\\d{2,4})?\\b(?!\\/)`, "gi"), un = (e) => [...new Set([...String(e ?? "").slice(0, 2e4).matchAll(cn)].map((t) => t[0].replace(/\s+/g, " ").trim()))], Be = /\{\{|\{%|%%|\*\||\[\[/, te = (e) => {
  try {
    const t = new URL(e);
    return t.protocol === "https:" || t.protocol === "http:" ? t.hostname.toLowerCase() : null;
  } catch {
    return null;
  }
}, ne = (e) => String(e || "").replace(/^www\./, "");
function fn(e) {
  const t = [], n = String(e ?? "").slice(0, 2e5);
  for (const r of n.matchAll(/https?:\/\/[^\s"'<>)\]]+/gi)) t.push(r[0].replace(/[.,;:!?]+$/, ""));
  for (const r of n.matchAll(/(?:^|[\s(@"'“])((?:www\.)?[a-z0-9][a-z0-9-]{0,62}\.(?:com|co|io|net|org|shop|store|us|ca|co\.uk|com\.au|de|fr|nl|ie|nz|eu))\b(?![-@\w]|\.\w)/gi)) t.push(`https://${r[1].toLowerCase()}`);
  return t;
}
const fe = /* @__PURE__ */ new Set(["the", "and", "for", "with", "our", "your", "new", "in", "of", "on", "to", "a", "an"]), A = (e) => String(e ?? "").toLowerCase().replace(/&amp;/g, "&").replace(/[’']/g, "").replace(/[^\p{L}\p{N}&]+/gu, " ").trim(), H = (e) => {
  try {
    return A(decodeURIComponent(String(e).split("/").filter(Boolean).pop() || "").replace(/[-_]+/g, " "));
  } catch {
    return "";
  }
}, Ue = /(?:^|[\s/_-])(?:privacy|terms|unsubscribe|preferences|optout|login|logout)(?:$|[\s/?#_-])/i, hn = (e) => {
  if (typeof e != "string" || e.length > 2048 || /[\s<>"'\\\x00-\x1f]|%0[ad]/i.test(e) || Be.test(e)) return null;
  try {
    const t = new URL(e);
    return decodeURI(e), /^https?:$/.test(t.protocol) && !t.username && !t.password && t.hostname.includes(".") && !/(?:^|\.)(?:localhost|invalid|test)$/.test(t.hostname) ? t : null;
  } catch {
    return null;
  }
};
function ve(e, t = () => !1) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e.slice(0, 12)) {
    const o = String(r ?? "").slice(0, 6e4);
    let a = 0;
    for (const s of o.matchAll(/https?:\/\/[^\s"'<>)\]]+/gi)) {
      const l = o.slice(Math.max(a, s.index - 350), s.index);
      a = s.index + s[0].length;
      const c = s[0].replace(/[.,;:!?]+$/, ""), i = hn(c);
      if (!i || t(c) && /\/(?:products?|collections?|shop|category|categories|c)\//i.test(i.pathname) || Ue.test(i.pathname) || /\.(?:png|jpe?g|gif|webp|svg|ico)(?:$|[?#])/i.test(c)) continue;
      const f = l.replace(/(^|[\r\n])[ \t]*(?:[-*+][ \t]+|\d{1,3}[.)][ \t]+)/g, "$1").split(/[.!?](?=\s)|[\r\n]/).map((w) => w.trim()).filter(Boolean);
      let m = f.at(-1) || "";
      /^(?:(?:button|cta|article|story|event|order|registration|workspace|destination|link)\s+)*(?:url|link|destination)\s*:?[\s([]*$/i.test(m) ? m = `${f.at(-2) || ""} ${m}` : /^(?:(?:button|cta)\s*[:=]?\s*)?["']?(?:read more|learn more|read (?:story|article)(?: \d+)?|view details)["']?\s*:?[\s([]*$/i.test(m) ? m = `${f.at(-2) || ""} ${m}` : /^its\s+(?:url|link|destination)\b/i.test(m) && ((f.at(-2) || "").match(/\b(?:button|cta)\s+(?:label|text)\s*:/gi) || []).length === 1 && /\b(?:button|cta)\s+(?:label|text)\s*:\s*(?:'[^']{1,120}'|"[^"]{1,120}"|“[^”]{1,120}”)\s*$/i.test(f.at(-2)) && (m = `${f.at(-2)} ${m}`);
      const u = n.get(c) || { url: c, labels: [] };
      for (const w of [St(m), H(i.pathname)]) w && !u.labels.includes(w) && u.labels.length < 8 && u.labels.push(w);
      if (n.set(c, u), n.size >= 60) break;
    }
    if (n.size >= 60) break;
  }
  return [...n.values()];
}
function dn(e, { facts: t = null, brief: n = [] } = {}) {
  const r = t?.home || e?.home || null;
  if (!r) {
    const i = ve(n);
    return i.length ? { home: null, host: "", products: [], collections: [], social: [], supplied: i } : null;
  }
  const o = ne(te(r)), a = [], s = [], l = [], c = (i) => ne(te(i)) === o;
  for (const i of t?.products || []) i?.name && c(i.url) && a.push({ name: i.name, url: i.url, ...i.best ? { best: !0 } : {}, ...i.type ? { type: i.type } : {}, ...i.collection && c(i.collection) ? { collection: i.collection } : {} });
  for (const i of t?.collections || []) i?.label && c(i.url) && !s.some((f) => f.url === i.url) && s.push({ label: i.label, url: i.url });
  for (const i of t?.links || [])
    i?.social && i.url ? l.push({ network: i.network || ne(te(i.url)).split(".")[0], url: i.url }) : i?.label && c(i.url) && !s.some((f) => f.url === i.url) && s.push({ label: i.label, url: i.url });
  for (const i of n) for (const f of fn(i)) {
    if (!c(f)) continue;
    const m = new URL(f).pathname;
    /\/products?\//i.test(m) && !a.some((u) => u.url === f) ? a.push({ name: H(m), url: f }) : /\/(?:collections?|shop|category|categories|c)\//i.test(m) && !s.some((u) => u.url === f) && s.push({ label: H(m), url: f });
  }
  return { home: r, host: o, products: a, collections: s, social: l, supplied: ve(n, c) };
}
const z = (e) => {
  try {
    return A(decodeURIComponent(new URL(e).pathname).replace(/[-_/]+/g, " ")).replace(/\b(?:collections?|products?|pages?|shop)\b/g, " ").replace(/\s+/g, " ").trim();
  } catch {
    return "";
  }
}, he = /* @__PURE__ */ new Set(["shop", "buy", "get", "see", "discover", "explore", "now", "here", "all", "up", "off", "save", "grab", "order", "view", "browse", "find", "start", "claim", "unlock", "more", "today", "it", "them", "this", "these", "that", "out", "check", "go", "try", "back", "my", "me", "yours", "learn", "read", "meet", "only", "every", "everything", "just"]), gn = /* @__PURE__ */ new Set(["clothing", "clothe", "apparel", "collection", "gear", "stuff", "product", "item", "style", "piece", "thing", "range", "line", "sitewide", "store", "site", "look", "pick", "favorite", "favourite", "essential", "wear"]), De = { men: "men", man: "men", guy: "men", him: "men", his: "men", boy: "men", women: "women", woman: "women", gal: "women", lady: "women", ladie: "women", her: "women", girl: "women" }, We = /\b(?:sale|deals?|clearance|outlet|black friday|cyber monday|sitewide|storewide|\d{1,3} ?% off|\d{1,3} ?%|percent off|half off|save \d|up to \d)/, Fe = /\b(?:new arrivals?|new in|just (?:landed|dropped|in)|launch(?:es|ed|ing)?|introducing|now in|new colou?rs?(?:way)?|new drop)\b/, q = /\bbest ?sell/, Ge = /\b(?:sale|deals?|clearance|outlet|black friday|cyber)\b/, de = (e) => e.length > 3 && !/(?:ss|us|is)$/.test(e) ? e.replace(/s$/, "") : e, _ = (e) => A(String(e ?? "").replace(/\[[^[\]]{1,160}\]/g, " ")).split(" ").filter(Boolean).map(de), P = (e, t = "") => e.filter((n) => n.length > 1 && !fe.has(n) && !he.has(n) && !gn.has(n) && !De[n] && !/^\d+$/.test(n) && n !== t), U = (e) => new Set(e.map((t) => De[t]).filter(Boolean)), Ke = (e) => [...new Set([e.name, String(e.name || "").split(/\s+\|\s+/)[0]].map((t) => String(t || "").trim()).filter((t) => t.length > 2))], M = (e, t) => {
  const n = _(e), r = _(z(t));
  return { sets: [new Set(n), new Set(r)], gender: U([...n, ...r]), best: q.test(A(`${e} ${z(t)}`)), sale: Ge.test(A(`${e} ${z(t)}`)) };
}, R = Symbol("ambiguous");
function se(e, t, { gender: n = /* @__PURE__ */ new Set(), brand: r = "", bestAsked: o = !1, exact: a = !1 } = {}) {
  if (!t.length) return null;
  const s = [];
  for (const i of e) {
    const f = M(i.label ?? i.name, i.url);
    let m = 1 / 0;
    for (const u of f.sets) t.every((w) => u.has(w)) && (m = Math.min(m, P([...u], r).filter((w) => !t.includes(w)).length));
    m !== 1 / 0 && (n.size === 1 && f.gender.size && ![...n].some((u) => f.gender.has(u)) || (!o && f.best && (m += 0.5), s.push({ item: i, place: f, extra: m })));
  }
  if (!s.length) return null;
  const l = Math.min(...s.map((i) => i.extra));
  if (a && l > 0) return null;
  let c = s.filter((i) => i.extra === l);
  if (n.size !== 1) {
    const i = c.filter((f) => !f.place.gender.size || f.place.gender.size > 1);
    if (i.length) c = i;
    else if (n.size > 1 || new Set(c.flatMap((f) => [...f.place.gender])).size > 1) return R;
  } else {
    const i = c.filter((f) => [...n].every((m) => f.place.gender.has(m)));
    i.length && (c = i);
  }
  return c.sort((i, f) => String(i.item.label ?? i.item.name).length - String(f.item.label ?? f.item.name).length)[0].item;
}
const He = (e) => _(e).filter((t) => !fe.has(t) && !he.has(t)), pn = (e, t) => {
  const n = ` ${_(e).join(" ")} `, r = _(t);
  return r.length >= 2 ? n.includes(` ${r.join(" ")} `) : r.length === 1 && He(e).join(" ") === r[0];
}, Z = (e) => new Set(e.map((t) => t.url)).size > 1 ? R : e[0] || null, xe = (e, t) => {
  const n = e.products.map((s) => ({ product: s, name: Ke(s).map((l) => _(l).join(" ")).filter((l) => l.includes(" ") || l === _(s.name).join(" ")).sort((l, c) => c.length - l.length).find((l) => pn(t, l)) })).filter((s) => s.name), r = Math.max(0, ...n.map((s) => s.name.length)), o = n.filter((s) => s.name.length === r), a = o.filter((s) => _(s.product.name).join(" ") === s.name);
  return o[0]?.name.split(" ").length === 1 || a.length > 1 ? Z(o.map((s) => s.product)) : o[0]?.product || null;
}, mn = (e, t, n) => {
  const r = He(t);
  if (r.length !== 1 || !P(r).length) return null;
  const o = String(n || "").split(/\s*\n\s*/).filter(Boolean).slice(0, 6).map((a) => _(a).join(" "));
  return Z(e.products.filter((a) => {
    let s;
    try {
      const l = new URL(a.url).pathname;
      if (!/\/products?\/[^/]+\/?$/i.test(l)) return !1;
      s = _(H(l)).join(" ");
    } catch {
      return !1;
    }
    return Ke(a).some((l) => {
      const c = _(l), i = c.join(" ");
      return c.length >= 2 && c[0] === r[0] && s === i && o.includes(i);
    });
  }));
}, bn = (e, t) => e.collections.find((n) => t(A(`${n.label} ${z(n.url)}`))) || null;
function wn(e, t, n) {
  const r = e.supplied || [];
  if (!r.length || Ue.test(A(t))) return null;
  const o = A(t), a = o && r.filter((m) => m.labels.some((u) => ` ${A(u)} `.includes(` ${o} `))), s = a?.length ? Z(a) : null;
  if (s && s !== R) return s;
  const l = _(t).filter((m) => !fe.has(m) && !he.has(m) && !/^(?:open|continue|story|article|post|detail|guide|update|\d+)$/.test(m)), c = l.length && s === R ? a : r, i = [];
  for (const m of String(n || "").split(/\s*\n\s*/).filter(Boolean).slice(0, 6)) {
    const u = _(m), w = P(u).filter((b) => !/^(?:story|article|post)$/.test(b));
    !w.length || l.some((b) => !u.includes(b)) || l.length && w.every((b) => l.includes(b)) || i.push(...c.filter((b) => b.labels.some((g) => {
      const d = new Set(_(g));
      return w.every((p) => d.has(p));
    })));
  }
  const f = Z(i);
  return l.length && (!f || f === R) ? s : f;
}
function yn(e, { label: t = "", context: n = "", logo: r = !1, intent: o = {}, allowSupplied: a = !0 } = {}) {
  const s = { url: e.home, home: !0 };
  if (r) return s;
  const l = a ? wn(e, t, n) : null;
  if (l === R) return s;
  if (l) return { url: l.url, home: l.url === e.home };
  const c = de(A(String(e.host || "").split(".")[0])), i = (d) => {
    const p = e.collections.filter((y) => M(y.label, y.url).best);
    return p.find((y) => d.size && [...d].some((h) => M(y.label, y.url).gender.has(h))) || p.find((y) => !M(y.label, y.url).gender.size) || p.find((y) => M(y.label, y.url).gender.has("men")) || p[0] || null;
  }, f = () => {
    if (o.launch) {
      const p = xe(e, o.launch) || se(e.products.map((y) => ({ ...y, label: y.name })), P(_(o.launch), c), { brand: c });
      if (p && p !== R) return { url: p.url, home: !1 };
    }
    const d = bn(e, (p) => /\bnew arrivals?\b|\bnew in\b|\bjust in\b/.test(p));
    return d ? { url: d.url, home: !1 } : null;
  }, m = () => {
    const d = e.collections.find((p) => M(p.label, p.url).sale);
    return d ? { url: d.url, home: !1 } : s;
  }, u = (d, { asked: p, also: y = /* @__PURE__ */ new Set() }) => {
    const h = A(d);
    if (!h) return null;
    const k = xe(e, d);
    if (k === R) return s;
    if (k) return { url: k.url, home: !1 };
    const $ = _(d), v = /* @__PURE__ */ new Set([...U($), ...y]);
    if (q.test(h)) {
      const L = i(v);
      return L ? { url: L.url, home: !1 } : s;
    }
    if (p && We.test(h)) return m();
    if (p && Fe.test(h)) {
      const L = f();
      if (L) return L;
    }
    const x = P($, c);
    if (!x.length) return null;
    const O = se(e.collections, x, { gender: v, brand: c });
    if (O === R) return s;
    const E = O ? null : x.length >= 2 ? se(e.products.map((L) => ({ ...L, label: L.name })), x, { gender: v, brand: c }) : null, T = O || (E === R ? null : E);
    return T ? { url: T.url, home: !1 } : p ? "unmatched" : null;
  }, w = u(t, { asked: !0 });
  if (w && w !== "unmatched") return w;
  const b = mn(e, t, n);
  if (b === R) return s;
  if (b) return { url: b.url, home: !1 };
  if (w === "unmatched") return o.launch && f() || s;
  const g = U(_(t));
  for (const d of String(n || "").split(/\s*\n\s*/).filter(Boolean).slice(0, 6)) {
    const p = u(d, { asked: !1, also: g });
    if (p && p !== "unmatched") return p;
  }
  if (o.launch) {
    const d = f();
    if (d) return d;
  }
  return o.sale ? m() : s;
}
function _e(e, t) {
  let n = "";
  try {
    n = new URL(t).pathname;
  } catch {
    return !0;
  }
  if (!n || n === "/" || Be.test(String(t))) return !0;
  const r = String(e).replace(/\[([^\[\]:]{1,40})(?::[^\[\]]*)?\]/g, " $1 "), o = A(r);
  if (!o) return !0;
  const a = A(z(t)), s = _(z(t)), l = new Set(s);
  if (q.test(o) && q.test(a)) return !0;
  if (We.test(o) && !Ge.test(a) && !/\/products?\//.test(n)) return !1;
  if (/\bnew\b.*\barrival|\bnew in\b|\bjust in\b/.test(a) || /\/products?\//.test(n)) return !0;
  const c = (() => {
    try {
      return de(new URL(t).hostname.replace(/^www\./, "").split(".")[0]);
    } catch {
      return "";
    }
  })(), i = _(r), f = P(i, c);
  if (f.length && !f.some((w) => l.has(w))) return !1;
  const m = U(i), u = U(s);
  return !(m.size && u.size && ![...m].some((w) => u.has(w)) || m.size > 1 && u.size === 1 || f.length && !m.size && u.size && P(s, c).some((w) => !f.includes(w)));
}
const qe = /^(?:headline|heading|title|hero_?title|header_?text|h1|h2)(?:_\d)?$|(?:^|_)(?:headline|heading|title)$/i, kn = /sub|eyebrow|kicker|pre_?header|label|button|cta|caption|alt/i, $n = /\b(?:quote|testimonial|review)s?\b/i, ae = (e) => e.type === "text" || e.type === "rich_text", je = (e) => /button|cta/i.test(`${e.key} ${e.label || ""}`), Sn = (e) => (e?.fields || []).filter((t) => ae(t) && qe.test(t.key) && !kn.test(t.key));
function vn(e, t) {
  const n = /* @__PURE__ */ new Set();
  if (!e || e.missingVersion) return n;
  const r = `${e.name || ""} ${e.category || ""} ${e.description || ""}`, o = String(e.template || "");
  if (X(e, Ne(e, {}, t), t).chrome) return /* @__PURE__ */ new Set(["chrome"]);
  const a = e.fields || [], s = a.filter((u) => ae(u) && !je(u)), l = a.filter((u) => ae(u) && je(u)), c = a.filter((u) => u.type === "list"), i = a.filter((u) => u.type === "link"), f = rn(e, t), m = Number(t?.layout?.width) > 0 ? Number(t.layout.width) : 600;
  return (/\sborder(?:-[a-z]+)?="[^"]*\b(?:dashed|dotted)\b/i.test(o) || /border(?:-[a-z]+)?\s*:[^;"]*\b(?:dashed|dotted)\b/i.test(o) || vt.test(r)) && n.add("code"), $n.test(r) && n.add("quote"), !s.length && !c.length && l.length && !f.length && n.add("button"), f.length && !s.length && !l.length && !c.length && (n.add("picture"), f.length === 1 && (f[0].width ?? m) >= m * 0.9 && n.add("hero")), Sn(e).length === 1 && !c.length && !n.has("code") && n.add("heading"), f.length && s.length && i.length && !n.has("code") && n.add("product"), s.some((u) => !qe.test(u.key)) && !f.length && !l.length && !c.length && !n.has("code") && n.add("text"), i.length && n.add("linkable"), n;
}
function xn(e = []) {
  let t = 0;
  for (const n of e) {
    const r = n.values?.responsive_style;
    (r?.phone || r?.showOn) && t++, t += Object.values(r?.fields || {}).filter((a) => a.phone || a.showOn).length;
    const o = n.values?.layout_style;
    o && (o.phone || o.showOn) && t++;
    for (const a of Object.values(n.values || {}).filter(Array.isArray).flat())
      a?.text_style && (a.text_style.phone || a.text_style.showOn) && t++, a?.kind === "nested" && (t += (a.content?.columns || []).flatMap((s) => s?.items || []).filter((s) => s?.text_style && (s.text_style.phone || s.text_style.showOn)).length);
  }
  return t;
}
const _n = /lorem ipsum|add your cta|your headline here|placeholder/i, Ae = /^(https?:\/\/(www\.)?example\.(com|org)(\/|$)|#$|https?:\/\/$)/i, Oe = (e) => /^(\{\{|\{%|\*\||%%|\[\[)/.test(String(e || "").trim()), jn = (e) => {
  const t = e.lastIndexOf(">") + 1;
  return e.slice(0, t).replace(/<[^>]+>/g, " ") + e.slice(t);
};
function ce(e, t = 0, n = { nodes: 2e3 }, r = []) {
  if (!e || typeof e != "object" || t > 8 || --n.nodes < 0) return 0;
  if (Array.isArray(e)) return e.reduce((o, a) => o + ce(a, t + 1, n, r), 0);
  if (Re(e.src)) {
    const o = lt(e.src);
    return o && r.push(o), 1;
  }
  return Object.values(e).reduce((o, a) => o + ce(a, t + 1, n, r), 0);
}
const An = /^(?:label|text|title|name|link_text|button_label)$/i, On = (e) => !!e && Object.entries(e).some(([t, n]) => An.test(t) && typeof n == "string" && n.replace(/<[^>]+>/g, "").trim());
function En(e, t, n, r = "") {
  return C(e, t, n, r);
}
function C(e, t, n, r = "") {
  const o = r ? null : Te(e, t);
  for (const a of e.fields || []) {
    if (o?.has(a.key)) continue;
    const s = t?.[a.key], l = r ? `${r}.${a.key}` : a.key;
    a.type === "list" && Array.isArray(s) ? s.forEach((c, i) => C({ fields: a.item_fields || [] }, c, n, `${l}[${i}]`)) : n(a, s, l, t);
  }
}
const re = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function Ze(e, t) {
  const n = String(t).toLowerCase(), r = /^(\d{1,2})\/(\d{1,2})/.exec(e);
  if (r) return new RegExp(`(?<![\\d/])0?${Number(r[1])}\\/0?${Number(r[2])}(?![\\d])`).test(n) || Ze(`${re[Number(r[1]) - 1] || "x"} ${r[2]}`, t);
  const o = re.findIndex((s) => e.toLowerCase().startsWith(s)), a = /\d{1,2}/.exec(e)?.[0];
  return o < 0 || !a ? !1 : new RegExp(`\\b${re[o]}[a-z]*\\.?\\s+0?${Number(a)}(?:st|nd|rd|th)?\\b`).test(n) || new RegExp(`(?<![\\d/])0?${o + 1}\\/0?${Number(a)}(?![\\d])`).test(n);
}
function Ln({ document: e, blocks: t = [], errors: n = [], warnings: r = [], exportHtml: o = null, knownProducts: a = 0, siteFacts: s = null, esp: l = e?.esp, now: c = Date.now() }) {
  const i = [], f = (h, k, $, v = null, x = null) => i.push({ level: h, check: k, message: $, block: v, field: x });
  for (const [h, k] of [["subject", "Subject line"], ["preheader", "Preview text"]]) {
    const $ = ie(e?.[h]);
    $.length && f("warning", "starter", `${k}: fill in ${le($.map((v) => v.label))}`, null, h);
  }
  for (const h of n) f("error", "required", h.message, h.block, h.field);
  for (const h of r) h.message !== "Unknown field ignored" && f("warning", "content", h.message, h.block, h.field);
  const m = (h, k, $) => h === 1 ? k : $, u = (h) => [...new Set(h)].join(", ");
  for (const h of t) {
    const k = h.component.name, $ = [], v = [], x = [], O = [];
    C(h.component, h.values, (S, j, I, D) => {
      if ((S.type === "text" || S.type === "rich_text") && typeof j == "string" && _n.test(jn(j)) && $.push([S.label, I]), (S.type === "text" || S.type === "rich_text") && typeof j == "string") for (const B of ie(j)) O.push([B.label, I]);
      S.type === "link" && typeof j == "string" && j && !Oe(j) && Ae.test(j.trim()) && v.push([S.label, I]);
      const ge = `${S.key} ${S.label}`;
      if (S.type === "link" && S.required !== !0 && !String(j || "").trim() && (/button|cta/i.test(ge) && (!D?.kind || D.kind === "button") || I.includes("[") && !D?.kind && On(D) && !/unsub|prefer|social|facebook|instagram|twitter|tiktok|youtube|linkedin|pinterest/i.test(ge)) && x.push([S.label, I]), (S.type === "rich_text" || ut(j)) && typeof j == "string")
        for (const B of j.matchAll(/href="([^"]*)"/g)) !Oe(B[1]) && (Ae.test(B[1]) || !B[1].trim()) && v.push([`a link in ${S.label}`, I]);
    }), $.length && f("warning", "starter", `${k}: starter text in ${u($.map((S) => S[0]))}${$.length > 1 ? ` (${$.length} parts)` : ""}`, h.id, $[0][1]), O.length && f("warning", "starter", `${k}: fill in ${le(O.map((S) => S[0]))}`, h.id, O[0][1]);
    const E = Te(h.component, h.values), T = [], L = (h.component.fields || []).filter((S) => !E.has(S.key)).map((S) => [S.key, ce(S.type === "image" ? { src: h.values?.[S.key]?.src } : h.values?.[S.key], 0, void 0, T)]).filter(([, S]) => S), Y = L.reduce((S, [, j]) => S + j, 0), Je = T.length && T.length <= 2 ? ` (${T.join("; ")})` : "";
    Y && f("warning", "placeholder_image", `${k}: replace the ${Y === 1 ? "placeholder image" : `${Y} placeholder images`}${Je}`, h.id, L[0][0]), v.length && f("warning", "link", `${k}: ${v.length} ${m(v.length, "link goes", "links go")} to a placeholder address`, h.id, v[0][1]);
    const V = [...new Set(x.map((S) => S[0]))];
    x.length && f("warning", "link", `${k}: ${V.join(", ")} ${m(V.length, "is", "are")} empty${x.length > V.length ? ` (${x.length} parts)` : ""}`, h.id, x[0][1]);
    for (const S of st(h.component, h.values))
      S.kind === "button" && f("warning", "link", `${k}: ${S.optional ? "Button is switched on but has no text" : "Button has no text"}`, h.id, S.key);
  }
  const w = (h) => {
    const k = [];
    return C(h.component, h.values, ($, v, x) => {
      ($.type === "text" || $.type === "rich_text") && typeof v == "string" && k.push([x, v.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ")]);
    }), k;
  }, b = (h) => {
    try {
      return X(h.component, h.values || {}, {}).run;
    } catch {
      return !1;
    }
  }, g = t.filter(b);
  if (g.length) {
    const h = [e?.subject, e?.preheader, ...t.filter((k) => !g.includes(k)).flatMap((k) => w(k).map(([, $]) => $))].join(` 
 `);
    for (const k of g) {
      const $ = [];
      let v = null;
      for (const [x, O] of w(k)) for (const E of un(O)) Ze(E, h) || ($.push(E), v ??= x);
      $.length && f("warning", "dates", `${k.component.name}: footer mentions dates that don't match this email (${[...new Set($)].slice(0, 3).join(", ")})`, k.id, v);
    }
  }
  const d = l === "customerio" ? 0 : xn(t);
  d && f("info", "phone", `${d} phone-only ${m(d, "change uses", "changes use")} mobile CSS in the email's head. Some ESP editors remove head CSS, so check a test send on a phone.`);
  const p = (h, k) => Object.values(h.values || {}).filter(Array.isArray).flat().filter(($) => $?.kind === k), y = (h, k, $) => {
    const v = t.find((E) => p(E, h).some((T) => T.content?.inEmail !== !0)), x = v || t.find((E) => p(E, h).length);
    if (!x && !k.test(o || "")) return;
    const O = x ? !v : String(o).includes(at);
    i.push({ level: "warning", check: "interactive", message: O ? `Outlook shows ${$}. Gmail does too until you’re approved.` : `Gmail and Outlook show ${$}.`, block: x?.id ?? null, field: null, mode: "warn" });
  };
  y("carousel", /class="[^"]*\bmj-carousel\b/, "this carousel’s first image, with no arrows"), y("accordion", /class="[^"]*\bmj-accordion\b/, "every row of this accordion open");
  for (const h of t) yt(h.values).some((k) => {
    const $ = kt(k);
    return $ !== null && $ <= c;
  }) && i.push({ level: "warning", check: "timer", message: "This timer has already ended. Set a later date, or it goes out finished.", block: h.id, field: null, mode: "warn" });
  for (const { block: h, path: k, change: $ } of rt(t)) {
    const v = ot($);
    v !== null && v <= c && i.push({ level: "warning", check: "image_change", message: "This image’s date has passed, so it goes out as the new image. Set a later date to show the first one.", block: h, field: k, mode: "warn" });
  }
  for (const h of t) C(h.component, h.values, (k, $, v) => {
    const x = k.type === "link" ? ft(ht($)?.event) : null;
    x && x.end <= c && i.push({ level: "warning", check: "calendar_event", message: "This button’s calendar event is over. Set a later date, or its page says the event has ended.", block: h.id, field: v, mode: "warn" });
  });
  if (i.push(...Rn({ document: e, blocks: t, knownProducts: a, siteFacts: s })), o != null) {
    const h = it(o), k = Ie(h);
    f(k === "over" ? "error" : k === "near" ? "warning" : "info", "size", Nt(h));
  }
  return i;
}
function oe(e, t) {
  const n = [];
  return C(e, t, (r, o, a, s) => {
    if (r.type === "link" && typeof o == "string" && /^https?:\/\//.test(o.trim())) {
      const l = r.key.replace(/_?(?:url|link|href)$/i, ""), c = (e.fields || []).find((f) => (f.type === "text" || f.type === "rich_text") && f.key !== r.key && l && f.key.startsWith(l) && /label|text|title|button|cta/i.test(f.key)), i = s && typeof s.label == "string" && a.includes("[") ? s.label : c && typeof s?.[c.key] == "string" ? s[c.key] : "";
      i && !/image|img|picture|photo|logo/i.test(r.key) && n.push([i.replace(/<[^>]+>/g, " ").trim(), o.trim(), a]);
    }
    if (r.type === "rich_text" && typeof o == "string") for (const l of o.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]{0,200}?)<\/a>/gi)) n.push([l[2].replace(/<[^>]+>/g, " ").trim(), l[1], a]);
  }), n;
}
function Rn({ document: e, blocks: t = [], knownProducts: n = 0, siteFacts: r = null }) {
  const o = [];
  let a = null;
  try {
    a = r ? dn(null, { facts: r }) : null;
  } catch {
    a = null;
  }
  const s = (g) => String(g || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), l = t.find((g) => typeof e?.headings?.[g.id] == "string"), c = [e?.subject, e?.preheader, l ? s(l.values?.[e.headings[l.id]]) : ""].filter(Boolean).join(" · "), i = Fe.test(c.toLowerCase().replace(/[’']/g, "")) ? { launch: c } : {}, f = (g, d) => {
    if (!a) return null;
    let p = "";
    try {
      p = new URL(d).pathname;
    } catch {
      return null;
    }
    if (p && p !== "/") return null;
    try {
      if (new URL(d).hostname.replace(/^www\./, "") !== String(a.host || "").replace(/^www\./, "")) return null;
    } catch {
      return null;
    }
    const y = yn(a, { label: g, intent: i });
    return y.home ? null : y.url;
  }, m = (g, d, p = null, y = null) => o.push({ level: "warning", check: g, message: d, block: p, field: y }), u = (g) => {
    try {
      return X(g.component, g.values || {}, {});
    } catch {
      return {};
    }
  }, w = (g) => /^\s*\[[A-Z][^\]]{0,160}\]\s*$/.test(String(g || "").replace(/<[^>]+>/g, ""));
  if (e && Object.hasOwn(e, "headings") && e.headings && typeof e.headings == "object") {
    const g = t.find((y) => {
      const h = e.headings[y.id], k = typeof h == "string" ? y.values?.[h] : null;
      return typeof k == "string" && k.trim() && !w(k);
    }), d = t.filter((y) => !u(y).header && !u(y).logoAndLinks && !u(y).run);
    g ? d.indexOf(g) > 1 && m("headings", `${g.component.name}: the H1 isn’t at the top of the email`, g.id, e.headings[g.id]) : m("headings", "No H1: the email’s main headline isn’t a heading. Put it in a section with a headline at the top.");
    const p = ct().size;
    for (const y of t) {
      const h = Math.max(0, ...[...String(y.component.template || "").matchAll(/<mj-text\b[^>]*\sfont-size="([\d.]+)px"/g)].map((k) => Number(k[1])));
      h > p && m("headings", `${y.component.name}: text at ${h}px is bigger than the H1 (${p}px)`, y.id);
    }
  }
  for (const g of t)
    if (!(u(g).run || u(g).header))
      for (const [d, p, y] of oe(g.component, g.values)) {
        if (!_e(d, p)) {
          let k = p;
          try {
            k = new URL(p).pathname;
          } catch {
          }
          m("link_match", `${g.component.name}: “${d.slice(0, 60)}” goes to ${k}, which its words don’t name`, g.id, y);
          continue;
        }
        const h = f(d, p);
        if (h) {
          let k = h;
          try {
            k = new URL(h).pathname;
          } catch {
          }
          m("link_match", `${g.component.name}: “${d.slice(0, 60)}” goes to the home page; ${k} fits its words`, g.id, y);
        }
      }
  const b = (g) => {
    try {
      return vn(g.component, {}).has("button") && oe(g.component, g.values)[0] || null;
    } catch {
      return null;
    }
  };
  for (let g = 1; g < t.length; g++) {
    const [d, p] = [b(t[g - 1]), b(t[g])];
    d && p && (d[1] === p[1] || d[0].toLowerCase() === p[0].toLowerCase()) && m("repeat_button", `Two buttons in a row go to the same place: “${d[0].slice(0, 40)}” and “${p[0].slice(0, 40)}”. Keep one.`, t[g].id);
  }
  for (const g of t.filter((d) => u(d).run)) for (const [d, p, y] of oe(g.component, g.values))
    if (!_e(d, p)) {
      let h = p;
      try {
        h = new URL(p).pathname;
      } catch {
      }
      m("link_match", `${g.component.name}: “${d.slice(0, 60)}” goes to ${h}, which its words don’t name`, g.id, y);
    }
  if (n > 0) {
    const g = [];
    for (const d of t) C(d.component, d.values, (p, y) => {
      if ((p.type === "text" || p.type === "rich_text") && typeof y == "string") for (const h of ie(y)) /^Best seller \d/i.test(h.label) && !/description|price/i.test(h.label) && g.push(h.label.replace(/:.*$/, ""));
    });
    g.length && m("best_sellers", `${le([...new Set(g)])} ${new Set(g).size === 1 ? "is" : "are"} still empty: the brand guide lists ${n} products to choose from`);
  }
  return o;
}
const Tn = (e) => e && typeof e == "object" && !Array.isArray(e), Xe = Object.freeze({ link: "warn", merge_tag: "warn", size: "warn", starter: "warn", unsubscribe: "warn", outdated: "warn", tracking: "warn", contrast: "warn", words: "warn", dates: "warn", headings: "warn", link_match: "warn", best_sellers: "warn", repeat_button: "warn" }), Cn = () => ({ preheader: "warn", subjectLength: "warn", maxSubjectLength: 70, phrase: "off", requiredPhrase: "", checks: { ...Xe } }), Pn = (e) => ({ ...Xe, ...Tn(e?.rules?.checks) ? e.rules.checks : {} });
function In(e, t) {
  const n = e.rules, r = String(t?.subject || "").trim(), o = String(t?.preheader || "").trim(), a = Array.from(r).length, s = (c) => c.normalize("NFKC").toLocaleLowerCase("en-US").replace(/\s+/g, " ").trim(), l = s(n.requiredPhrase);
  return [
    ["preheader", !!o, "Preview text is set", o ? "Preview text is present." : "Add preview text.", "preheader"],
    ["subjectLength", a <= n.maxSubjectLength, `Subject is at most ${n.maxSubjectLength} characters`, `${a} of ${n.maxSubjectLength} characters.`, "subject"],
    ["phrase", s(r).includes(l) || s(o).includes(l), "Required phrase appears in subject or preview text", `Required phrase: “${n.requiredPhrase}”. Literal, case-insensitive match.`, "subject"]
  ].filter(([c]) => n[c] !== "off").map(([c, i, f, m, u]) => ({
    key: c,
    title: f,
    message: m,
    field: u,
    block: null,
    check: "team",
    mode: n[c],
    passed: i,
    level: i ? "info" : n[c] === "block" ? "error" : "warning"
  }));
}
const Mn = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), Nn = (e) => new RegExp(`(?<![\\p{L}\\p{N}'’])${Mn(e).replace(/\s+/g, "\\s+")}(?![\\p{L}\\p{N}'’])`, "iu"), zn = (e) => String(e || "").replace(/\{\{@@?[^@{}]+@@?\}\}/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/&#39;|&apos;/gi, "'").replace(/&quot;/gi, '"');
function Bn(e, t = [], n = []) {
  if (!n.length) return [];
  const r = n.map((s) => ({ ...s, test: Nn(s.avoid) })), o = [], a = (s, l, c, i) => {
    const f = r.filter((u) => u.test.test(zn(s)));
    if (!f.length) return;
    const m = f.map((u) => u.say ? `“${u.avoid}” (say “${u.say}”)` : `“${u.avoid}”`).join(", ");
    o.push({ level: "warning", check: "words", message: `${l}: ${m}`, block: c, field: i, words: f.map(({ avoid: u, say: w }) => ({ avoid: u, say: w })) });
  };
  a(e?.subject, "Subject", null, "subject"), a(e?.preheader, "Preview text", null, "preheader");
  for (const s of t)
    En(s.component, s.values, (l, c, i) => {
      (l.type === "text" || l.type === "rich_text") && typeof c == "string" && a(c, `${s.component.name}, ${l.label || l.key}`, s.id, i);
    });
  return o;
}
const Un = /\{\{@@(unsubscribe|preferences)@@\}\}/, Ee = /unsub|opt[\s_-]?out|preferences|manage[\s_-]?subscription/i;
function Dn(e) {
  const t = $t(String(e || ""), { decodeEntities: !0 }), n = (o) => {
    const a = [], s = [o];
    for (; s.length; ) {
      const l = s.pop();
      if (l.type === "text") a.push(l.data);
      else for (let c = (l.children?.length || 0) - 1; c >= 0; c--) s.push(l.children[c]);
    }
    return a.join(" ");
  }, r = [...t.children];
  for (; r.length; ) {
    const o = r.pop();
    if (o.type === "tag" && o.name === "a") {
      const a = String(o.attribs?.href || "").trim();
      if (/^(https?:\/\/[^\s]+|\{\{[^\r\n]+\}\}|\{%[^\r\n]+%\}|%%[^\r\n]+%%|\*\|[^\r\n]+\|\*)$/.test(a) && (Un.test(a) || Ee.test(a) || Ee.test(n(o)))) return !0;
    }
    if (o.children) for (const a of o.children) r.push(a);
  }
  return !1;
}
function Wn(e, t = []) {
  const n = new Map(t.map((r) => [r.key, r]));
  return (e?.blocks || []).flatMap((r) => {
    const o = n.get(r.component);
    return o && Number.isInteger(r.version) && Number(o.version) > r.version ? [{ block: r, component: o }] : [];
  });
}
function Fn(e, t) {
  return t === "off" ? null : e.level === "info" ? { ...e, mode: t } : t === "warn" ? { ...e, level: "warning", mode: t } : e.check === "size" ? { ...e, mode: t } : { ...e, level: "error", mode: t };
}
function Gn(e, t, { validation: n, html: r = "", sizeHtml: o = r, basis: a = "export", extraText: s = "", esp: l = t.esp }) {
  const c = Pn(e.teamPolicy), i = Ln({ document: t, blocks: n.blocks, errors: n.errors, warnings: n.warnings, exportHtml: o, knownProducts: Number(e.knownProducts) || 0, siteFacts: e.siteFacts || null, esp: l });
  for (const b of Lt(`${r}
${t.subject || ""}
${t.preheader || ""}
${s}`, e.tags))
    i.push({ level: "warning", check: "merge_tag", message: `Merge tag "${b}" isn't set up for this workspace, so it will show as plain text`, block: null, field: null });
  r && !Dn(r) && i.push({ level: "warning", check: "unsubscribe", message: "No unsubscribe link. Add one to the footer, or use the Unsubscribe special link.", block: null, field: null });
  for (const { block: b, component: g } of Wn(t, e.components || e.engine?.components))
    i.push({ level: "warning", check: "outdated", message: `${g.name}: version ${b.version} in this email, version ${g.version} available`, block: b.id, field: null });
  i.push(...Bn(t, n.blocks, e.voiceWords || []));
  const f = Rt(e.utmDefaults, t.utm);
  i.push(Object.keys(f).length ? { level: "info", check: "tracking", message: `Links get tracking: ${Object.entries(f).map(([b, g]) => `${b}=${g}`).join(", ")}`, block: null, field: null } : l === "customerio" ? { level: c.tracking === "block" ? "warning" : "info", check: "tracking", message: "These links have no UTMs from Builder. Customer.io can add its own under URL Parameters in its workspace settings, so add UTMs in one place only.", block: null, field: null } : { level: "warning", check: "tracking", message: "Links have no UTM tracking. Add it under Tracking.", block: null, field: null });
  const m = [];
  for (const b of i) {
    const d = Object.hasOwn(c, b.check) ? Fn(b, c[b.check]) : b;
    d && (a === "preview" && d.check === "size" && (d.level = d.level === "error" ? "warning" : d.level, d.message = `Preview estimate: ${d.message}`, d.basis = "preview"), m.push(d));
  }
  const u = In(e.teamPolicy, t), w = [
    ...m.filter((b) => b.level === "error" && b.mode === "block"),
    ...u.filter((b) => !b.passed && b.mode === "block").map((b) => ({ ...b, message: `${b.title}: ${b.message}` }))
  ];
  return { checks: m, teamChecks: { version: e.teamPolicy.version, modes: c, results: u }, blocking: w };
}
function Ye(e, t = []) {
  if (!e || typeof e != "object") return t;
  typeof e.src == "string" && (e.preview_src || e.previewSrc) && t.push(e.src);
  for (const n of Object.values(e)) Ye(n, t);
  return t;
}
function Kn(e, t, n, r) {
  const o = new RegExp(`${W.start}[${W.digits.join("")}]+${W.sep}|${W.end}|#eds-img-\\d+`, "g"), a = dt(String(r || "")).replace(o, ""), s = n.blocks.flatMap((i) => Ye(i.values)).join(`
`), { checks: l, teamChecks: c } = Gn(e, t, { validation: n, html: a, basis: "preview", extraText: s });
  return { checks: l, teamChecks: c };
}
const Ve = "data-eds-frame-scheme", Hn = `<style ${Ve}="light">:root{color-scheme:light only !important;}</style>`, qn = /\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/gi, Zn = /^(\s*)\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)(\s*)$/i, Xn = /\/\*[\s\S]*?(?:\*\/|$)|"(?:[^"\\\n]|\\[\s\S])*"?|'(?:[^'\\\n]|\\[\s\S])*'?|@media\b[^{};]*/gi;
function Yn(e, t) {
  const n = (o) => o.toLowerCase() === t, r = Zn.exec(e);
  return r ? `${r[1]}${n(r[2]) ? "all" : "not all"}${r[3]}` : e.replace(qn, (o, a) => n(a) ? "(min-width:0px)" : "(max-width:0px)");
}
function Vn(e, t = "light") {
  const n = String(e ?? "");
  if (!/prefers-color-scheme/i.test(n)) return n;
  const r = t === "dark" ? "dark" : "light";
  return n.replace(Xn, (o) => /^@media/i.test(o) && /prefers-color-scheme/i.test(o) ? o.slice(0, 6) + Yn(o.slice(6), r) : o);
}
const Qe = ["style", "script", "textarea", "title", "xmp"], F = new RegExp(`<!--|<(${Qe.join("|")})\\b|</head\\b|<head\\b|<body\\b`, "gi"), Le = Object.fromEntries(Qe.map((e) => [e, new RegExp(`</${e}\\b`, "gi")])), Qn = /^(?:\s|<!--[\s\S]*?-->)*(?:<!doctype\b[^>]*>)?(?:\s|<!--[\s\S]*?-->)*(?:<html\b[^>]*>)?/i;
function Jn(e) {
  const t = [];
  let n = -1, r = -1, o = -1, a;
  for (F.lastIndex = 0; a = F.exec(e); ) {
    const l = a.index, c = a[0].toLowerCase();
    if (c === "<!--") {
      const i = e.startsWith(">", l + 4) ? l + 5 : e.startsWith("->", l + 4) ? l + 6 : e.indexOf("-->", l + 4) + 3;
      if (i < l + 5) break;
      F.lastIndex = i;
    } else if (a[1]) {
      const i = a[1].toLowerCase(), f = e.indexOf(">", l);
      if (f < 0) break;
      Le[i].lastIndex = f + 1;
      const m = Le[i].exec(e);
      if (!m) break;
      i === "style" && t.push({ start: f + 1, end: m.index }), F.lastIndex = m.index + m[0].length;
    } else c === "</head" ? r < 0 && (r = l) : c === "<head" ? n < 0 && (n = e.indexOf(">", l) + 1) : o < 0 && (o = l);
  }
  const s = r >= 0 ? r : n > 0 ? n : o >= 0 ? o : Qn.exec(e)[0].length;
  return { styles: t, pin: s };
}
function es(e, t = "light") {
  if (typeof e != "string" || !e) return e;
  const n = t === "dark" ? "dark" : "light", { styles: r, pin: o } = Jn(e), a = [];
  for (const { start: c, end: i } of r) {
    const f = e.slice(c, i), m = Vn(f, n);
    m !== f && a.push({ start: c, end: i, text: m });
  }
  if (n === "light" && !e.includes(Ve) && a.push({ start: o, end: o, text: Hn }), !a.length) return e;
  a.sort((c, i) => c.start - i.start);
  let s = "", l = 0;
  for (const c of a)
    s += e.slice(l, c.start) + c.text, l = c.end;
  return s + e.slice(l);
}
const ts = (e) => es(e, "dark");
async function ls({ ds: e, pinned: t, document: n, appearance: r = "light", forceLight: o, checkContext: a = null }) {
  n = It(n);
  const s = gt({ forceLight: o }, e, n), l = xt(e, t);
  let c;
  const i = await pt(l, { ...n, forceLight: s }, { mjml2html: mt, mode: "preview", annotate: !0, placeholders: !0, onValidated: (u) => {
    c = u;
  } }), f = a && { teamPolicy: { version: 0, rules: Cn() }, ...a }, m = f && c ? Kn({ ...f, engine: l }, n, c, i.html) : {};
  return { ok: i.ok, html: r === "dark" ? ts(i.html || "") : i.html, fieldMap: i.fieldMap, errors: i.errors, warnings: i.warnings, mjmlErrors: i.mjmlErrors, forceLight: s, ...m };
}
export {
  Pt as D,
  It as c,
  ls as r
};
