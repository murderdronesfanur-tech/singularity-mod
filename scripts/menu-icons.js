// Сингулярность: уникальные иконки кнопок главного меню.
// Находим кнопки в дереве UI по подписи и подменяем картинку иконки на свою.
// Обход дерева — без промежуточных массивов и строковых имён классов;
// перекраска глифов запускается по смене видимых окон, а не полным сканом каждый раз.

var singularityIconsDone = false;
var singularityTintLast = -1;
var singularityUiSignature = "";
var singularityAuthorLast = "";

var singularityIconMap = [
    { keys: ["играть", "play"], icon: "play" },
    { keys: ["база данных", "database"], icon: "database" },
    { keys: ["редактор", "editor"], icon: "editor" },
    { keys: ["модификаци", "mods"], icon: "mods" },
    { keys: ["настройк", "settings"], icon: "settings" },
    { keys: ["выход", "quit", "exit"], icon: "exit" }
];

function singularityWalk(el, depth, fn) {
    if (el == null || depth > 20) return;
    try {
        fn(el);
    } catch (e) {
    }
    try {
        var kids = el.getChildren();
        for (var i = 0; i < kids.size; i++) {
            singularityWalk(kids.get(i), depth + 1, fn);
        }
    } catch (e) {
    }
}

function singularityWalkUi(fn) {
    try {
        if (Core.scene != null && Core.scene.root != null) singularityWalk(Core.scene.root, 0, fn);
    } catch (e) {
    }
    try {
        singularityWalk(Packages.mindustry.Vars.ui, 0, fn);
    } catch (e) {
    }
}

function singularityFindImage(el, depth) {
    if (el == null || depth > 6) return null;
    try {
        if (el instanceof Image) return el;
    } catch (e) {
    }
    try {
        var kids = el.getChildren();
        for (var i = 0; i < kids.size; i++) {
            var found = singularityFindImage(kids.get(i), depth + 1);
            if (found != null) return found;
        }
    } catch (e) {
    }
    return null;
}

function singularityIconFor(text) {
    var t = String(text).toLowerCase();
    for (var i = 0; i < singularityIconMap.length; i++) {
        var m = singularityIconMap[i];
        for (var k = 0; k < m.keys.length; k++) {
            if (t.indexOf(m.keys[k]) >= 0) return m.icon;
        }
    }
    return null;
}

function singularityApplyIcons() {
    if (singularityIconsDone) return;
    var applied = 0;
    var visit = function (el) {
        try {
            if (!(el instanceof TextButton)) return;
            var txt = null;
            try {
                txt = el.getText();
            } catch (e) {
                return;
            }
            if (txt == null) return;

            var iconName = singularityIconFor(txt);
            if (iconName == null) return;

            var regionName = "singularity-mod-menu-icon-" + iconName;
            if (!Core.atlas.has(regionName)) return;

            var img = singularityFindImage(el, 0);
            if (img == null) return;

            img.setDrawable(new TextureRegionDrawable(Core.atlas.find(regionName)));
            try {
                img.setScaling(Scaling.fit);
            } catch (e) {
            }
            applied++;
        } catch (e2) {
        }
    };

    singularityWalkUi(visit);

    if (applied > 0) {
        singularityIconsDone = true;
        Log.info("[singularity] menu icons applied: @", applied);
    }
}

// На медленных машинах кнопки меню появляются позже первых попыток:
// добираем их, пока иконки не встали (и сразу выходим, когда готово).
function singularityIconsWatch() {
    if (singularityIconsDone) return;
    singularityApplyIcons();
    if (!singularityIconsDone) Time.run(60, () => singularityIconsWatch());
}

// Векторные глифы интерфейса (шрифт иконок) перекрашиваем в палитру мода.
// Глифы — анонимные наследники TextureRegionDrawable (mindustry.ui.Fonts$N),
// поэтому распознаём их по имени класса, иначе сработал бы общий фильтр.
// Перекрашиваем ТОЛЬКО глифы в нашем меню; глифы внутри ванильных диалогов
// не трогаем, чтобы они не оставались фиолетовыми навсегда («не исчезали»).
function singularityTintGlyphs() {
    var tinted = 0;
    var visit = function (el) {
        try {
            if (!(el instanceof Image)) return;
            var d = el.getDrawable();
            if (d == null) return;
            var isFont = false;
            try {
                isFont = String(d.getClass().getName()).indexOf("Fonts$") >= 0;
            } catch (e0) {
            }
            if (!isFont) {
                if (d instanceof TextureRegionDrawable) return;
                if (d instanceof NinePatchDrawable) return;
            }
            // не трогаем глифы внутри ванильных диалогов/окон
            var cur = el;
            var guard = 0;
            var inDialog = false;
            while (cur != null && guard < 12) {
                try {
                    if (cur instanceof Packages.arc.scene.ui.Dialog) {
                        inDialog = true;
                        break;
                    }
                } catch (eD) {
                }
                cur = cur.parent;
                guard++;
            }
            if (inDialog) return;

            var ok = false;
            try {
                el.color.set(0.86, 0.78, 1.0, 1.0);
                ok = true;
            } catch (e1) {
            }
            if (!ok) {
                try {
                    el.getColor().set(0.86, 0.78, 1.0, 1.0);
                    ok = true;
                } catch (e2) {
                }
            }
            if (ok) tinted++;
        } catch (e) {
        }
    };

    singularityWalkUi(visit);

    if (tinted > 0 && tinted !== singularityTintLast) {
        singularityTintLast = tinted;
        Log.info("[singularity] icon glyphs tinted: @", tinted);
    }
}

// Подпись из видимых окон: перекрашиваем глифы только когда набор окон изменился.
function singularityUiSig() {
    var ui = Packages.mindustry.Vars.ui;
    var s = "";
    var one = function (d) {
        var v = 0;
        try {
            if (d != null) {
                try {
                    v = d.isShown() ? 1 : 0;
                } catch (e) {
                    v = d.shown() ? 1 : 0;
                }
            }
        } catch (e2) {
            v = 0;
        }
        s += v;
    };
    one(ui.menufrag);
    one(ui.mods);
    one(ui.settings);
    one(ui.language);
    one(ui.custom);
    one(ui.join);
    one(ui.schematics);
    one(ui.maps);
    one(ui.research);
    one(ui.controls);
    one(ui.planet);
    one(ui.loadfrag);
    return s;
}

// Подкрашиваем ник "ultra Dustry" в окне модификаций (если разметка из mod.json не сработала).
function singularityColorAuthor() {
    if (singularityAuthorLast === "done") return;
    try {
        if (Vars.ui.mods == null || !Vars.ui.mods.isShown()) return;
    } catch (e) {
        return;
    }

    var fixed = 0;
    var visit = function (el) {
        try {
            if (!(el instanceof Label)) return;
            var txt = null;
            try {
                txt = String(el.getText());
            } catch (e) {
                return;
            }
            if (txt == null || txt.indexOf("Dustry") < 0) return;
            if (txt.indexOf("[#b18cff]Dustry") >= 0) return;
            el.setText(txt.split("Dustry").join("[#b18cff]Dustry[]"));
            fixed++;
        } catch (e2) {
        }
    };

    singularityWalkUi(visit);

    if (fixed > 0) {
        singularityAuthorLast = "done";
        Log.info("[singularity] author colored: @", fixed);
    }
}

function singularityUiWatch() {
    try {
        var sig = singularityUiSig();
        if (sig !== singularityUiSignature) {
            singularityUiSignature = sig;
            Time.run(3, () => singularityTintGlyphs());
            Time.run(45, () => singularityTintGlyphs());
        }
    } catch (e) {
    }
    try {
        if (singularityAuthorLast !== "done" && Vars.ui.mods != null && Vars.ui.mods.isShown()) {
            Time.run(6, () => singularityColorAuthor());
        }
    } catch (e) {
    }
}

Events.on(ClientLoadEvent, () => {
    singularityIconsDone = false;
    singularityTintLast = -1;
    singularityUiSignature = "";
    singularityAuthorLast = "";
    Time.run(20, () => singularityApplyIcons());
    Time.run(60, () => singularityApplyIcons());
    Time.run(140, () => singularityApplyIcons());
    Time.run(200, () => singularityIconsWatch());
    Time.run(80, () => singularityTintGlyphs());
    Time.run(200, () => singularityTintGlyphs());
    // Timer, а не Time.run: при загрузке мира Time очищается, иначе UiWatch
    // умирал бы и после игры перекраска глифов больше не работала бы.
    Timer.schedule(() => singularityUiWatch(), 1.0, 2.0);
});

Events.on(WorldLoadEvent, () => {
    Time.run(30, () => singularityTintGlyphs());
    Time.run(90, () => singularityTintGlyphs());
});
