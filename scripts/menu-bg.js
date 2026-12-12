// Сингулярность: анимированный «3D» фон меню.
// Комната-туннель из перспективных рамок уходит в точку за символом:
// стены, потолок и пол читаются как объём, а символ остаётся плоским билбордом.

var singularityMenuBgRenderer = null;
var singularityBgErrLogged = false;
var singularityRotOk = true;

function singularityDrawSymbol(reg, cx, cy, size, rotDeg, r, g, b, a) {
    Draw.color(r, g, b, a);
    if (singularityRotOk) {
        try {
            Draw.rect(reg, cx, cy, size, size, rotDeg);
            return;
        } catch (e) {
            singularityRotOk = false;
            Log.err("[singularity] menu bg rotation error @", e);
        }
    }
    Draw.rect(reg, cx, cy, size, size);
}

function singularityMenuBgWhite() {
    try {
        var r = Core.atlas.find("white");
        if (r != null && r.width > 0) return r;
    } catch (e) {
    }
    return null;
}

function singularityMenuBgDraw(reg, white, t) {
    var w = Core.graphics.getWidth();
    var h = Core.graphics.getHeight();
    var cx = w * 0.5;
    var cy = h * 0.5;

    // чёрная комната
    if (white != null) {
        Draw.color(0.010, 0.007, 0.020, 1);
        Draw.rect(white, cx, cy, w, h);
    }

    var L = Lines;
    var aspect = h / w;
    var k = w * 0.72;          // половина ширины комнаты на глубине 1
    var zBorder = k / (w * 0.5); // глубина, на которой рамка совпадает с экраном

    var near = zBorder * 0.99;
    var far = 22.0;
    var count = 26;
    var step = (far - near) / count;
    var offset = (t * 0.9) % step;

    for (var i = 0; i < count; i++) {
        var z = near + i * step + offset;
        var hw = k / z;
        var hh = hw * aspect;
        if (hw < w * 0.01) continue;

        var a = 0.62 * Math.pow(near / z, 1.15);
        if (a < 0.012) continue;

        var px = 3.4 / z;
        if (px < 1.0) px = 1.0;
        if (px > 3.6) px = 3.6;

        // потолок и пол — основные «3D» полосы
        Draw.color(1, 1, 1, Math.min(a, 0.62));
        L.stroke(px);
        L.line(cx - hw, cy + hh, cx + hw, cy + hh);
        L.line(cx - hw, cy - hh, cx + hw, cy - hh);

        // стены
        Draw.color(1, 1, 1, a * 0.42);
        L.stroke(px * 0.8);
        L.line(cx - hw, cy - hh, cx - hw, cy + hh);
        L.line(cx + hw, cy - hh, cx + hw, cy + hh);
    }

    // яркая рамка комнаты по краям экрана (пол/потолок/стены у камеры)
    var bhw = w * 0.5;
    var bhh = h * 0.5;
    Draw.color(0.95, 0.95, 1.0, 0.40);
    L.stroke(3.2);
    L.line(0, 0, w, 0);
    L.line(0, h, w, h);
    Draw.color(0.95, 0.95, 1.0, 0.20);
    L.stroke(2.2);
    L.line(0, 0, 0, h);
    L.line(w, 0, w, h);
    bhw = 0;

    // ребра комнаты: от точки схода к углам экрана
    Draw.color(1, 1, 1, 0.16);
    L.stroke(1.6);
    L.line(cx, cy, 0, 0);
    L.line(cx, cy, w, 0);
    L.line(cx, cy, 0, h);
    L.line(cx, cy, w, h);

    // светлые полосы у кромки: нижняя и верхняя «плиты» комнаты
    Draw.color(0.85, 0.82, 1.0, 0.10);
    L.stroke(10);
    L.line(0, 3, w, 3);
    L.line(0, h - 3, w, h - 3);
    Draw.color(1, 1, 1, 0.30);
    L.stroke(1.8);
    L.line(6, 6, w - 6, 6);
    L.line(6, h - 6, w - 6, h - 6);
    L.line(6, 6, 6, h - 6);
    L.line(w - 6, 6, w - 6, h - 6);

    // три линии от символа к группам кнопок
    var lineLen = Math.min(w, h) * 0.52;
    var la = 0.22 + 0.07 * (0.5 + 0.5 * Math.sin(t * 1.3));
    Draw.color(0.86, 0.78, 1.0, la);
    L.stroke(2.2);
    for (var ai = 0; ai < 3; ai++) {
        var ang = (-90 + ai * 120) * Math.PI / 180;
        L.line(cx, cy, cx + Math.cos(ang) * lineLen, cy - Math.sin(ang) * lineLen);
    }

    // символ — плоский билборд: вращение, неоновое дыхание и волны энергии
    if (reg != null && reg.width > 0) {
        var base = Math.min(w, h) * 0.30;
        var breathe = 1 + 0.012 * Math.sin(t * 1.6);
        var rot = (t * 22.0) % 360.0;

        // волны энергии, расходящиеся от символа
        for (var k = 0; k < 3; k++) {
            var ph = (t * 0.34 + k / 3) % 1;
            var ring = 1.03 + ph * 0.30;
            var ra = 0.16 * (1 - ph);
            if (ra > 0.002) {
                singularityDrawSymbol(reg, cx, cy, base * ring, rot, 1, 0.92, 0.35, ra);
            }
        }

        // неоновое свечение с мерцанием
        var flick = 1.0;
        var f = (t * 1.0) % 3.7;
        if (f > 3.55) flick = 0.55;
        else if (f > 3.45) flick = 0.8;
        var galpha = (0.12 + 0.05 * Math.sin(t * 2.3)) * flick;

        singularityDrawSymbol(reg, cx, cy, base * 1.20 * breathe, rot, 1, 0.92, 0.35, galpha);
        singularityDrawSymbol(reg, cx, cy, base * breathe, rot, 1, 1, 1, Math.min(1, 0.92 + 0.08 * flick));
    }

    // линии ветки рисует оверлей menu-ring.js — здесь их дублировать нельзя

    Draw.reset();
}

function singularityMenuBgApply() {
    try {
        var frag = Vars.ui.menufrag;
        if (frag == null) {
            Time.run(30, () => singularityMenuBgApply());
            return;
        }

        var fld = frag.getClass().getDeclaredField("renderer");
        fld.setAccessible(true);
        var base = fld.get(frag);
        if (base == null) {
            Time.run(30, () => singularityMenuBgApply());
            return;
        }

        var reg = Core.atlas.find("singularity-mod-menu-symbol");
        var white = singularityMenuBgWhite();
        if (reg == null || reg.width <= 0) Log.info("[singularity] menu bg: symbol not found");

        var MR = Packages.mindustry.graphics.MenuRenderer;
        var adapter = new JavaAdapter(MR, {
            render: function () {
                base.render();
                try {
                    if (Vars.state.isMenu()) {
                        singularityMenuBgDraw(reg, white, Time.time / 1000.0);
                    }
                } catch (e) {
                    if (!singularityBgErrLogged) {
                        singularityBgErrLogged = true;
                        Log.err("[singularity] menu bg draw error @", e);
                    }
                }
            }
        });

        fld.set(frag, adapter);
        singularityMenuBgRenderer = adapter;
        Log.info("[singularity] menu bg: animated layer on");
    } catch (e) {
        Log.err("[singularity] menu bg error @", e);
    }
}

Events.on(ClientLoadEvent, () => Time.run(20, () => singularityMenuBgApply()));