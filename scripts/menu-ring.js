// Сингулярность: меню вокруг символа + раскрывающиеся ветки кнопок.

var singularityRing = null;
var singularityRingPane = null;
var singularityRingBuilt = false;
var singularityBranch = null;
var singularityBranchLines = null;
var singularityOverlay = null;
var singularityBranchGen = 0;
var singularityBranchZombie = null;
var singularityCurrentMenuField = null;

var singularityBranchItems = [
    ["Пользовательская игра", "Сетевая игра", "Кампания"],
    ["Схемы", "Карты", "Исследования"],
    ["Карты", "Загрузки"],
    ["Моды", "Язык"],
    ["Настройки", "Управление"],
    ["Выйти из игры"]
];

function singularityGetField(obj, name) {
    try {
        var f = obj.getClass().getDeclaredField(name);
        f.setAccessible(true);
        return f.get(obj);
    } catch (e) {
        return null;
    }
}

// Открыт ли какой-нибудь подменю-экран меню (currentMenu). Field кэшируется,
// чтобы не делать reflection на каждый тик синхронизации.
function singularityMenuOpen() {
    try {
        var frag = Vars.ui.menufrag;
        if (frag == null) return false;
        if (singularityCurrentMenuField == null) {
            try {
                singularityCurrentMenuField = frag.getClass().getDeclaredField("currentMenu");
                singularityCurrentMenuField.setAccessible(true);
            } catch (e) {
                return false;
            }
        }
        return singularityCurrentMenuField.get(frag) != null;
    } catch (e) {
        return false;
    }
}

function singularityFindButtons(el, out) {
    if (el == null) return;
    var cn = el.getClass().getName();
    if (cn == "arc.scene.ui.TextButton") {
        out.push(el);
        return;
    }
    try {
        var kids = el.getChildren();
        for (var i = 0; i < kids.size; i++) singularityFindButtons(kids.get(i), out);
    } catch (e) {
    }
}

function singularityRunAction(index, sub) {
    try {
        if (index == 0 && sub == 0) Vars.ui.custom.show();
        else if (index == 0 && sub == 1) Vars.ui.join.show();
        else if (index == 0 && sub == 2) Vars.ui.planet.show();
        else if (index == 1 && sub == 0) Vars.ui.schematics.show();
        else if (index == 1 && sub == 1) Vars.ui.maps.show();
        else if (index == 1 && sub == 2) Vars.ui.research.show();
        else if (index == 2 && sub == 0) Vars.ui.maps.show();
        else if (index == 2 && sub == 1) Vars.ui.load.show();
        else if (index == 3 && sub == 0) Vars.ui.mods.show();
        else if (index == 3 && sub == 1) Vars.ui.language.show();
        else if (index == 4 && sub == 0) Vars.ui.settings.show();
        else if (index == 4 && sub == 1) Vars.ui.controls.show();
        else if (index == 5) Vars.ui.showConfirm("Выход", "Закрыть игру?", () => Core.app.exit());
    } catch (e) {
        Log.err("[singularity] branch action error @", e);
    }
}

function singularityEaseOutCubic(p) {
    return 1 - Math.pow(1 - p, 3);
}

function singularityEaseSmooth(p) {
    return p * p * (3 - 2 * p);
}

function singularityCloseBranch() {
    var b = singularityBranch;
    if (b == null) {
        singularityBranchLines = null;
        return;
    }
    singularityBranch = null;

    var gen = ++singularityBranchGen;
    var table = b.table;
    var btns = b.buttons;
    var bl = singularityBranchLines;
    var t0 = Time.time;
    singularityBranchZombie = table;

    var step = function () {
        if (gen !== singularityBranchGen) return;
        var p = (Time.time - t0) / 150.0;
        if (p > 1) p = 1;
        var e = 1 - singularityEaseSmooth(p);
        try {
            table.setScale(0.92 + 0.08 * e);
            for (var i = 0; i < btns.length; i++) btns[i].color.a = e;
        } catch (err) {
        }
        // линии гасим только если ветку не сменила новая
        if (singularityBranch == null) {
            if (bl != null && bl.targets != null) {
                singularityBranchLines = { ax: bl.ax, ay: bl.ay, targets: bl.targets, k: bl.k * e };
            } else {
                singularityBranchLines = null;
            }
        }
        if (p < 1) {
            Time.run(8, step);
        } else {
            try {
                table.remove();
            } catch (err) {
            }
            if (singularityBranchZombie === table) singularityBranchZombie = null;
            if (singularityBranch == null) singularityBranchLines = null;
        }
    };
    Time.run(8, step);
}

function singularityPointOf(el) {
    try {
        var v = new Packages.arc.math.geom.Vec2(0, 0);
        el.localToStageCoordinates(v);
        return { x: v.x, y: v.y };
    } catch (e) {
        Log.info("[singularity] point error @", e);
    }
    // запасной путь: складываем смещения по цепочке родителей
    try {
        var x = 0;
        var y = 0;
        var cur = el;
        var guard = 0;
        while (cur != null && guard < 24) {
            x += cur.x;
            y += cur.y;
            cur = cur.parent;
            guard++;
        }
        return { x: x, y: y };
    } catch (e2) {
        return null;
    }
}

function singularityDrawBranchLines() {
    var bl = singularityBranchLines;
    if (bl == null || bl.targets == null || bl.targets.length == 0) return;
    var L = Lines;
    Draw.color(0.76, 0.60, 1.0, 0.72);
    L.stroke(1.7);
    for (var i = 0; i < bl.targets.length; i++) {
        var tg = bl.targets[i];
        var kx = bl.ax + (tg.x - bl.ax) * bl.k;
        var ky = bl.ay + (tg.y - bl.ay) * bl.k;
        L.line(bl.ax, bl.ay, kx, ky);
    }
    Draw.color(0.95, 0.90, 1.0, 0.35);
    L.stroke(3.2);
    L.line(bl.ax, bl.ay, bl.ax + 0.001, bl.ay);
    Draw.reset();
}

function singularityEnsureOverlay() {
    if (singularityOverlay != null) return;
    try {
        var E = Packages.arc.scene.Element;
        var ov = new JavaAdapter(E, {
            draw: function () {
                try {
                    if (Vars.state.isMenu()) singularityDrawBranchLines();
                } catch (e) {
                }
            }
        });
        try {
            ov.touchable = Packages.arc.scene.Touchable.disabled;
        } catch (e) {
        }
        ov.setSize(1, 1);
        ov.setPosition(0, 0);
        Core.scene.root.addChild(ov);
        singularityOverlay = ov;
    } catch (e) {
        Log.err("[singularity] overlay error @", e);
    }
}

function singularityRaiseOverlay() {
    try {
        singularityEnsureOverlay();
        if (singularityOverlay == null) return;
        singularityOverlay.remove();
        Core.scene.root.addChild(singularityOverlay);
    } catch (e) {
    }
}

function singularityOpenBranch(index, btn) {
    singularityCloseBranch();

    var labels = singularityBranchItems[index];
    var anchor = singularityPointOf(btn);
    if (anchor == null) {
        return;
    }

    var root = Core.scene.root;

    var table = new Table();
    var itemButtons = [];

    var ICL = Packages.arc.scene.event.ClickListener;
    for (var i = 0; i < labels.length; i++) {
        (function (subIndex) {
            var b = new TextButton(labels[subIndex], Styles.flatToggleMenut);
            try {
                b.getLabel().setWrap(false);
            } catch (e0) {
            }
            try {
                b.addListener(new JavaAdapter(ICL, {
                    clicked: function (event, x, y) {
                        singularityCloseBranch();
                        singularityRunAction(index, subIndex);
                    }
                }));
            } catch (e) {
                Log.err("[singularity] branch item listener error @", e);
            }
            table.add(b).size(240, 46).padBottom(6).row();
            itemButtons.push(b);
        })(i);
    }

    root.addChild(table);
    singularityRaiseOverlay();

    var bw = anchor.x + (btn.width || 228) + 16;
    var tw = 248;
    var th = labels.length * 52;
    var tx = (index < 3) ? bw : (anchor.x - tw - 16);
    var ty = anchor.y + (btn.height || 54) / 2 - th / 2;
    var scrH = Core.graphics.getHeight();
    var maxTop = scrH - 196;
    if (ty + th > maxTop) ty = maxTop - th;
    if (ty < 28) ty = 28;
    var dir = (index < 3) ? 1 : -1;
    var startX = tx - dir * 20;

    table.setSize(tw, th);
    table.setPosition(startX, ty);
    try {
        table.setTransform(true);
        table.setOrigin(tw / 2, th / 2);
        table.setScale(0.94);
    } catch (e) {
    }
    for (var ai = 0; ai < itemButtons.length; ai++) {
        try {
            itemButtons[ai].color.a = 0;
        } catch (e) {
        }
    }

    singularityBranch = { table: table, catcher: null, buttons: itemButtons, index: index };

    var axCenter = anchor.x + (btn.width || 228) / 2;
    var ayCenter = anchor.y + (btn.height || 54) / 2;
    var edgeX = (dir > 0) ? (anchor.x + (btn.width || 228)) : anchor.x;
    var t0 = Time.time;
    var gen = singularityBranchGen;

    var anim = function () {
        var p = (Time.time - t0) / 300.0;
        if (p > 1) p = 1;
        try {
            if (gen !== singularityBranchGen || singularityBranch == null || singularityBranch.table !== table) return;
            var e = singularityEaseOutCubic(p);
            table.setScale(0.94 + 0.06 * e);
            table.setPosition(startX + dir * 20 * e, ty);
            for (var i = 0; i < itemButtons.length; i++) {
                var d = i * 0.10;
                var q = (p - d) / (1 - d);
                if (q < 0) q = 0;
                if (q > 1) q = 1;
                itemButtons[i].color.a = singularityEaseSmooth(q);
            }
        } catch (err) {
        }
        if (p < 1) {
            Time.run(8, anim);
        } else {
            for (var m = 0; m < itemButtons.length; m++) {
                try {
                    itemButtons[m].color.a = 1;
                } catch (err2) {
                }
            }
        }
    };
    Time.run(8, anim);

    // линии: от края кнопки до ближнего края пункта, позиции пересчитываем каждый кадр
    var sync = function () {
        try {
            if (gen !== singularityBranchGen || singularityBranch == null || singularityBranch.table !== table) return;
            var pts = [];
            for (var i = 0; i < itemButtons.length; i++) {
                var pp = singularityPointOf(itemButtons[i]);
                if (pp != null) {
                    var iw = itemButtons[i].width || 240;
                    var ih = itemButtons[i].height || 46;
                    var ex = (dir > 0) ? pp.x : (pp.x + iw);
                    pts.push({ x: ex, y: pp.y + ih / 2 });
                }
            }
            var k = (Time.time - t0) / 340.0;
            if (k > 1) k = 1;
            singularityBranchLines = { ax: edgeX, ay: ayCenter, targets: pts, k: singularityEaseSmooth(k) };
        } catch (err) {
        }
        if ((Time.time - t0) / 340.0 < 1) Time.run(10, sync);
    };
    Time.run(10, sync);
}

function singularityAttachButtons(btns) {
    for (var i = 0; i < btns.length; i++) {
        (function (index) {
            var btn = btns[index];
            try {
                btn.clearListeners();
                var CL = Packages.arc.scene.event.ClickListener;
                btn.addListener(new JavaAdapter(CL, {
                    clicked: function (event, x, y) {
                        // повторное нажатие на ту же кнопку — закрыть подменю (toggle)
                        if (singularityBranch != null && singularityBranch.index === index) {
                            singularityCloseBranch();
                        } else {
                            singularityOpenBranch(index, btn);
                        }
                    }
                }));
            } catch (e) {
                Log.err("[singularity] button attach error @", e);
            }
        })(i);
    }
}

function singularityBuildRing() {
    if (singularityRingBuilt) return;

    try {
        var frag = Vars.ui.menufrag;
        if (frag == null) {
            Time.run(30, () => singularityBuildRing());
            return;
        }

        var cont = singularityGetField(frag, "container");
        if (cont == null) {
            Time.run(30, () => singularityBuildRing());
            return;
        }

        var btns = [];
        singularityFindButtons(cont, btns);
        if (btns.length < 6) {
            Time.run(30, () => singularityBuildRing());
            return;
        }

        var pane = cont.parent;
        var guard = 0;
        while (pane != null && pane.getClass().getName() != "arc.scene.ui.ScrollPane" && guard < 8) {
            pane = pane.parent;
            guard++;
        }
        if (pane == null) {
            Time.run(30, () => singularityBuildRing());
            return;
        }

        var ring = new Table();
        try {
            ring.setFillParent(true);
        } catch (e) {
        }
        var left = new Table();
        var right = new Table();

        ring.add(left).expandY().center().top().padLeft(48).padTop(150);
        ring.add().expand();
        ring.add(right).expandY().center().top().padRight(48).padTop(150);

        var move = function (btn, col, padLeft) {
            try {
                btn.remove();
            } catch (e) {
            }
            var cell = col.add(btn);
            cell.size(228, 54);
            try {
                cell.padLeft(padLeft);
                cell.padBottom(10);
            } catch (e) {
            }
            col.row();
        };

        move(btns[0], left, 0);
        move(btns[1], left, 34);
        move(btns[2], left, 0);

        move(btns[3], right, 0);
        move(btns[4], right, 34);
        move(btns[5], right, 0);

        var root = Core.scene.root;
        root.addChild(ring);

        try {
            pane.visible = false;
        } catch (e) {
        }

        // «вырастание» кнопок на старте: мягкое, с небольшой задержкой по каждой кнопке
        try {
            var w0 = Core.graphics.getWidth();
            var h0 = Core.graphics.getHeight();
            ring.setTransform(true);
            ring.setOrigin(w0 / 2, h0 / 2);
            ring.setScale(0.72);
            for (var bi = 0; bi < btns.length; bi++) {
                try {
                    btns[bi].color.a = 0;
                } catch (e) {
                }
            }
            var t0 = Time.time;
            var grow = function () {
                var p = (Time.time - t0) / 900.0;
                if (p > 1) p = 1;
                try {
                    ring.setScale(0.72 + 0.28 * singularityEaseSmooth(p));
                } catch (err) {
                }
                for (var k = 0; k < btns.length; k++) {
                    var d = k * 0.06;
                    var q = (p - d) / (1 - d);
                    if (q < 0) q = 0;
                    if (q > 1) q = 1;
                    try {
                        btns[k].color.a = singularityEaseSmooth(q);
                    } catch (err2) {
                    }
                }
                if (p < 1) {
                    Time.run(8, grow);
                } else {
                    for (var m = 0; m < btns.length; m++) {
                        try {
                            btns[m].color.a = 1;
                        } catch (err3) {
                        }
                    }
                }
            };
            Time.run(8, grow);
        } catch (e) {
            Log.info("[singularity] menu ring: no transform");
        }

        singularityAttachButtons(btns);

        singularityRing = ring;
        singularityRingPane = pane;
        singularityRingBuilt = true;
        Log.info("[singularity] menu ring: built (@ buttons)", btns.length);
    } catch (e) {
        Log.err("[singularity] menu ring error @", e);
        Time.run(60, () => singularityBuildRing());
    }
}

function singularityRingSync() {
    try {
        if (singularityRing != null) {
            // ванильную колонку мы скрываем сами, поэтому её visible
            // не должен управлять видимостью кольца
            var vis = Vars.state.isMenu();
            try {
                if (singularityMenuOpen()) vis = false;
            } catch (e) {
            }
            // в меню кольцо в сцене, в игре — физически убираем из неё:
            // так кнопки не могут остаться поверх игры ни при каком сбросе UI
            if (vis) {
                if (singularityRing.parent == null) Core.scene.root.addChild(singularityRing);
            } else {
                if (singularityRing.parent != null) singularityRing.remove();
            }
            var w = Core.graphics.getWidth();
            var h = Core.graphics.getHeight();
            if (singularityRing.width != w || singularityRing.height != h) {
                singularityRing.setSize(w, h);
                singularityRing.setPosition(0, 0);
            }
            if (!vis) singularityCloseBranch();
        }
    } catch (e) {
    }
}

// При загрузке мира игра очищает таймеры Time — цепочка синхронизации умирала,
// и кольцо оставалось висеть поверх игры. Поэтому синхронизацию ведёт Timer,
// а при старте мира кольцо и ветки сразу убираются.
function singularityHideRing() {
    try {
        if (singularityRing != null && singularityRing.parent != null) singularityRing.remove();
    } catch (e) {
    }
    singularityBranch = null;
    singularityBranchLines = null;
    singularityBranchGen++;
    var z = singularityBranchZombie;
    singularityBranchZombie = null;
    if (z != null) {
        try {
            z.remove();
        } catch (e2) {
        }
    }
}

Events.on(ClientLoadEvent, () => {
    Timer.schedule(() => singularityRingSync(), 0.5, 0.5);
    Time.run(40, () => singularityBuildRing());
});

Events.on(WorldLoadEvent, () => {
    singularityHideRing();
});