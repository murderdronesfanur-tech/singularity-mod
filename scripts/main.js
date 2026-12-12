// Сингулярность — главное меню: тёмные кнопки с фиолетовой обводкой.
// Спрайты мода получают префикс имени мода: "singularity-mod-menu-button-up" и т.п.
// Скрипт применяет оформление ОДИН раз: ждёт готовности стилей, дальше не трогает.

// Собственные эффекты мода (объявлены в отдельном файле, подключаем здесь)
try {
    require("effects");
} catch (e) {
    Log.err("[singularity] effects require error @", e);
}

try {
    require("cursor");
} catch (e) {
    Log.err("[singularity] cursor require error @", e);
}

try {
    require("menu-icons");
} catch (e) {
    Log.err("[singularity] menu-icons require error @", e);
}

try {
    require("menu-logo");
} catch (e) {
    Log.err("[singularity] menu-logo require error @", e);
}

try {
    require("menu-bg");
} catch (e) {
    Log.err("[singularity] menu-bg require error @", e);
}

try {
    require("ui-palette");
} catch (e) {
    Log.err("[singularity] ui-palette require error @", e);
}

try {
    require("load-screen");
} catch (e) {
    Log.err("[singularity] load-screen require error @", e);
}

try {
    require("menu-ring");
} catch (e) {
    Log.err("[singularity] menu-ring require error @", e);
}

try {
    require("menu-music");
} catch (e) {
    Log.err("[singularity] menu-music require error @", e);
}


var singularityDone = false;

function singularityMenuRegion(name) {
    return Core.atlas.has("singularity-mod-" + name) ? Core.atlas.find("singularity-mod-" + name) : Core.atlas.find(name);
}

function singularityTryApply() {
    // повторно не выполняем: защита от дублей (ResizeEvent/несколько событий)
    if (singularityDone) return;

    try {
        var s = Styles.flatToggleMenut;
        if (s == null) {
            // стили ещё не созданы — попробуем позже
            Time.run(30, () => singularityTryApply());
            return;
        }

        var make = function (reg) {
            try {
                return new NinePatchDrawable(new NinePatch(reg, 8, 8, 8, 8));
            } catch (e) {
                return new TextureRegionDrawable(reg);
            }
        };

        s.up = make(singularityMenuRegion("menu-button-up"));
        s.over = make(singularityMenuRegion("menu-button-over"));
        s.down = make(singularityMenuRegion("menu-button-down"));
        s.checked = make(singularityMenuRegion("menu-button-down"));

        singularityDone = true;
        Log.info("[singularity] menu styled");
    } catch (e) {
        Log.err("[singularity] menu style error: @", e);
        // не падаем навсегда — попробуем ещё раз чуть позже
        Time.run(60, () => singularityTryApply());
    }
}

Events.on(ClientLoadEvent, () => singularityTryApply());
Time.run(5, () => singularityTryApply());
Time.run(60, () => singularityTryApply());

try {
    require("menu-version");
} catch (e) {
    Log.err("[singularity] menu-version require error @", e);
}
