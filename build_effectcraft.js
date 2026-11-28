// Template: build_storyboard.py replaces DATA below and writes build/effectcraft.js.
var D = /*DATA*/;

// (project is created and saved before this file is evaluated)
app.beginUndoGroup("Transaksi Pertama");

var C_BG = hex("#f5f5f5"), C_FG = hex("#0a0a0a"), C_MUTED = hex("#737373"), C_BODY = hex("#404040"),
    C_BORDER = hex("#e5e5e5"), C_WHITE = [1, 1, 1];

function hex(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
function tr(l) { return l.property("ADBE Transform Group"); }
function ease(prop) {
  for (var i = 1; i <= prop.numKeys; i++) {
    try { prop.setTemporalEaseAtKey(i, [new KeyframeEase(0, 70)]); } catch (e) {}
  }
}
function hold(prop) {
  for (var i = 1; i <= prop.numKeys; i++) {
    try { prop.setInterpolationTypeAtKey(i, KeyframeInterpolationType.HOLD); } catch (e) {}
  }
}
function shape(comp, name, kind, size, radius, fill, stroke, sw, pos) {
  var s = comp.layers.addShape(); s.name = name;
  var g = s.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
  var v = g.property("ADBE Vectors Group");
  if (kind == "ellipse") { v.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue(size); }
  else { var r = v.addProperty("ADBE Vector Shape - Rect"); r.property("ADBE Vector Rect Size").setValue(size); r.property("ADBE Vector Rect Roundness").setValue(radius || 0); }
  if (stroke) { var st = v.addProperty("ADBE Vector Graphic - Stroke"); st.property("ADBE Vector Stroke Color").setValue(stroke.concat([1])); st.property("ADBE Vector Stroke Width").setValue(sw || 1); }
  if (fill) { var f = v.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue(fill.concat([1])); }
  if (pos) tr(s).property("ADBE Position").setValue(pos);
  return s;
}
// paragraph text whose box top-left sits at [x, y]
function text(comp, name, str, font, size, color, x, y, w, h, leading, tracking) {
  var t = comp.layers.addBoxText([w, h], str); t.name = name;
  var tp = t.property("ADBE Text Properties").property("ADBE Text Document");
  var d = tp.value; d.font = font; d.fontSize = size; d.fillColor = color; d.applyFill = true; d.applyStroke = false;
  if (leading) d.leading = leading;
  if (tracking) d.tracking = tracking;
  tp.setValue(d);
  tr(t).property("ADBE Position").setValue([x + w / 2, y + h / 2]);
  return t;
}
function fadeInOut(layer, tIn, tOut, d, slide) {
  layer.inPoint = Math.max(0, tIn); layer.outPoint = tOut;
  var o = tr(layer).property("ADBE Opacity");
  o.setValueAtTime(tIn, 0); o.setValueAtTime(tIn + d, 100);
  if (tOut < D.dur) { o.setValueAtTime(tOut - d, 100); o.setValueAtTime(tOut, 0); }
  if (slide) {
    var p = tr(layer).property("ADBE Position"), v = p.value;
    p.setValueAtTime(tIn, [v[0], v[1] + slide]); p.setValueAtTime(tIn + d + 0.15, v); ease(p);
  }
}

// ---------- footage ----------
var items = {};
for (var i = 0; i < D.assets.length; i++) {
  items[D.assets[i]] = app.project.importFile(new ImportOptions(new File(D.assetsDir + "/" + D.assets[i] + ".jpg")));
}

// ---------- phone screen precomp ----------
var pc = app.project.items.addComp("Layar HP (390×844)", 390, 844, 1, D.dur, D.FPS);
for (var i = 0; i < D.screens.length; i++) {
  var sc = D.screens[i];
  var L = pc.layers.add(items[sc.asset]); L.name = (i + 1) + " · " + sc.asset;
  L.startTime = 0; L.inPoint = sc.tIn; L.outPoint = (sc.tOut === null ? D.dur : sc.tOut);
  tr(L).property("ADBE Anchor Point").setValue([0, 0]);
  tr(L).property("ADBE Scale").setValue([50, 50]);
  var p = tr(L).property("ADBE Position");
  if (sc.keys.length == 1) p.setValue([0, -sc.keys[0][1]]);
  else { for (var k = 0; k < sc.keys.length; k++) p.setValueAtTime(sc.keys[k][0], [0, -sc.keys[k][1]]); ease(p); }
  if (sc.fade > 0) { var o = tr(L).property("ADBE Opacity"); o.setValueAtTime(sc.tIn, 0); o.setValueAtTime(sc.tIn + sc.fade, 100); }
}

// ---------- main comp ----------
var mc = app.project.items.addComp("Transaksi Pertama", D.W, D.H, 1, D.dur, D.FPS);
mc.bgColor = C_BG;
mc.layers.addSolid(C_BG, "Latar", D.W, D.H, 1);

var cx = D.phoneC[0], cy = D.phoneC[1], S = D.phoneS;
var shadow = shape(mc, "HP · bayangan", "rect", [470, 972], 64, C_FG, null, 0, [cx, cy + 18]);
tr(shadow).property("ADBE Opacity").setValue(10);
shape(mc, "HP · bingkai", "rect", [390 * S + 32, 844 * S + 34], 62, C_FG, null, 0, [cx, cy]);
var scr = mc.layers.add(pc); scr.name = "HP · layar";
tr(scr).property("ADBE Position").setValue([cx, cy]);
tr(scr).property("ADBE Scale").setValue([S * 100, S * 100]);
var matte = shape(mc, "HP · matte layar", "rect", [390 * S, 844 * S], 46, C_WHITE, null, 0, [cx, cy]);
scr.moveAfter(matte);
scr.setTrackMatte(matte, TrackMatteType.ALPHA);

// ---------- tap indicator ----------
var ring = shape(mc, "Tap · ring", "ellipse", [44, 44], 0, null, C_FG, 3, [0, 0]);
var dot = shape(mc, "Tap · titik", "ellipse", [44, 44], 0, C_FG, null, 0, [0, 0]);
var rp = tr(ring).property("ADBE Position"), dp = tr(dot).property("ADBE Position");
var ro = tr(ring).property("ADBE Opacity"), dO = tr(dot).property("ADBE Opacity");
var rs = tr(ring).property("ADBE Scale"), ds = tr(dot).property("ADBE Scale");
ro.setValueAtTime(0, 0); dO.setValueAtTime(0, 0);
for (var i = 0; i < D.taps.length; i++) {
  var t = D.taps[i][0], pos = [D.taps[i][1], D.taps[i][2]];
  rp.setValueAtTime(t, pos); dp.setValueAtTime(t, pos);
  dO.setValueAtTime(t, 0); dO.setValueAtTime(t + 0.06, 38); dO.setValueAtTime(t + 0.3, 38); dO.setValueAtTime(t + 0.45, 0);
  ds.setValueAtTime(t, [70, 70]); ds.setValueAtTime(t + 0.12, [100, 100]); ds.setValueAtTime(t + 0.3, [90, 90]);
  ro.setValueAtTime(t, 0); ro.setValueAtTime(t + 0.04, 85); ro.setValueAtTime(t + 0.5, 0);
  rs.setValueAtTime(t, [60, 60]); rs.setValueAtTime(t + 0.5, [210, 210]);
}
hold(rp); hold(dp); ease(rs);

// ---------- left panel ----------
var X0 = 170;
text(mc, "Label", "TUTORIAL  ·  BENGKEL POS", "InstrumentSans-Medium", 22, C_MUTED, X0, 196, 700, 34, 30, 80);
text(mc, "Judul utama", "Membuat transaksi pertama", "InstrumentSans-SemiBold", 34, C_FG, X0, 232, 700, 50, 44);

// stage chips
var CW = 116, CH = 44, CG = 12, CY = 330;
for (var si = 0; si < D.stages.length; si++) {
  var x = X0 + si * (CW + CG);
  shape(mc, "Tahap " + D.stages[si] + " · garis", "rect", [CW, CH], 22, C_WHITE, C_BORDER, 2, [x + CW / 2, CY + CH / 2]);
  text(mc, "Tahap " + D.stages[si] + " · teks", D.stages[si], "InstrumentSans-Medium", 20, C_MUTED, x, CY + 9, CW, 28).property("ADBE Text Properties").property("ADBE Text Document");
  var on = shape(mc, "Tahap " + D.stages[si] + " · aktif", "rect", [CW, CH], 22, C_FG, null, 0, [x + CW / 2, CY + CH / 2]);
  var onT = text(mc, "Tahap " + D.stages[si] + " · teks aktif", D.stages[si], "InstrumentSans-SemiBold", 20, C_WHITE, x, CY + 12, CW, 28);
  var o1 = tr(on).property("ADBE Opacity"), o2 = tr(onT).property("ADBE Opacity"), prev = -1;
  for (var c = 0; c < D.caps.length; c++) {
    var cap = D.caps[c], v = (D.stageOf[cap.step - 1] == si) ? 100 : 0;
    if (c == 0) { o1.setValueAtTime(0, v); o2.setValueAtTime(0, v); }
    else if (v != prev) { o1.setValueAtTime(cap.tIn, prev); o1.setValueAtTime(cap.tIn + 0.3, v); o2.setValueAtTime(cap.tIn, prev); o2.setValueAtTime(cap.tIn + 0.3, v); }
    prev = v;
  }
}
// center chip labels
var all = mc.layers;
for (var li = 1; li <= all.length; li++) {
  var lay = all[li];
  if (lay.name.indexOf(" · teks") > 0) {
    var tp = lay.property("ADBE Text Properties").property("ADBE Text Document"), d = tp.value;
    d.justification = ParagraphJustification.CENTER_JUSTIFY; tp.setValue(d);
  }
}

// per-step captions
for (var c = 0; c < D.caps.length; c++) {
  var cap = D.caps[c], st = D.steps[cap.step - 1], tOut = (cap.tOut === null ? D.dur : Math.min(cap.tOut, D.dur));
  var n = (cap.step < 10 ? "0" : "") + cap.step;
  fadeInOut(text(mc, "Langkah " + n + " · nomor", "LANGKAH " + n + " DARI " + D.steps.length, "InstrumentSans-SemiBold", 22, C_MUTED, X0, 432, 700, 34, 30, 60), cap.tIn, tOut, 0.25, 12);
  fadeInOut(text(mc, "Langkah " + n + " · judul", st[0], "InstrumentSans-SemiBold", 58, C_FG, X0, 476, 700, 150, 68), cap.tIn, tOut, 0.25, 16);
  fadeInOut(text(mc, "Langkah " + n + " · deskripsi", st[1], "InstrumentSans-Regular", 30, C_BODY, X0, 632, 640, 220, 44), cap.tIn + 0.08, tOut, 0.25, 16);
}

// progress bar
var PW = 30 * 0 + (CW * 5 + CG * 4), PY = 900;
shape(mc, "Progres · jalur", "rect", [PW, 6], 3, C_BORDER, null, 0, [X0 + PW / 2, PY]);
var bar = shape(mc, "Progres · isi", "rect", [PW, 6], 3, C_FG, null, 0, [X0, PY]);
tr(bar).property("ADBE Anchor Point").setValue([-PW / 2, 0]);
var bs = tr(bar).property("ADBE Scale");
for (var c = 0; c < D.caps.length; c++) {
  var f = D.caps[c].step / D.steps.length * 100, pf = c ? D.caps[c - 1].step / D.steps.length * 100 : 0;
  bs.setValueAtTime(D.caps[c].tIn, [pf, 100]); bs.setValueAtTime(D.caps[c].tIn + 0.5, [f, 100]);
}
ease(bs);

// pause markers for the interactive player
for (var m = 0; m < D.markers.length; m++) {
  mc.markerProperty.setValueAtTime(D.markers[m].t, new MarkerValue((D.markers[m].end ? "end" : "pause") + "-" + (m + 1)));
}

mc.openInViewer();
app.endUndoGroup();
[mc.id, pc.id, mc.numLayers, pc.numLayers, D.dur];
