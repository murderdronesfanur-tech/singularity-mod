// Сингулярность: оформление экрана загрузки карты.
// Ставим космический фон на штатную таблицу LoadingFragment и подкрашиваем подпись.
// Ничего не добавляем в сцену и не управляем показом окна загрузки.

var lsApplied = false;
var lsWasShown = false;

function lsField(obj, name) {
    var c = obj.getClass();
    var guard = 0;
    while (c != null && c.getName() !== "java.lang.Object" && guard < 8) {
        guard++;
        try {
            var f = c.getDeclaredField(name);
            f.setAccessible(true);
            return f.get(obj);
        } catch (e) {
        }
        c = c.getSuperclass();
    }
    return null;
}

function lsLoadFragment() {
    try {
        var ui = Packages.mindustry.Vars.ui;
        if (ui == null) return null;
        return ui.loadfrag;
    } catch (e) {
        return null;
    }
}

function lsApply() {
    try {
        var lf = lsLoadFragment();
        if (lf == null) return false;

        var table = lsField(lf, "table");
        if (table == null) {
            // таблица строится лениво, при первом показе
            return false;
        }

        var bg = Core.atlas.find("singularity-mod-load-bg");
        if (bg != null && bg.width > 0) {
            table.setBackground(new TextureRegionDrawable(bg));
        }

        var label = lsField(lf, "nameLabel");
        if (label != null) {
            try {
                label.setColor(0.86, 0.78, 1, 1);
            } catch (e) {
            }
        }

        lsApplied = true;
        Log.info("[singularity] load screen styled: bg=@", (bg != null && bg.width > 0));
        return true;
    } catch (e) {
        Log.err("[singularity] load screen error: @", e);
        return false;
    }
}

function lsTick() {
    try {
        var lf = lsLoadFragment();
        if (lf != null) {
            var shown = false;
            try {
                shown = lf.shown();
            } catch (e) {
            }

            if (shown) {
                // таблица строится лениво: пока она не собралась, повторяем попытку
                if (!lsApplied || !lsWasShown) {
                    lsApply();
                }
            } else if (lsWasShown) {
                lsApplied = false;
            }
            lsWasShown = shown;
        }
    } catch (e) {
    }
    Time.run(30, () => lsTick());
}

Events.on(ClientLoadEvent, () => {
    lsApplied = false;
    lsWasShown = false;
    Time.run(20, () => lsTick());
});
