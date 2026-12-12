// Сингулярность: анимированный логотип в главном меню.
// Заголовок меню рисуется из региона атласа "logo"; кадры лежат одним спрайтом
// sprites/ui/menu-logo-sheet.png: 24 кадра 640x160, сетка 2 колонки x 12 строк
// (1280x1920). Анимация меняет только UV региона, текстура не переключается.

var singularitySheet = null;
var singularityLogoRegion = null;
var singularityFrame = 0;
var singularityFrames = 24;
var singularityCols = 2;
var singularityRows = 12;
var singularityFrameW = 320;
var singularityFrameH = 80;
var singularityLogoDone = false;

function singularityApplyLogo() {
    try {
        var dst = Core.atlas.find("logo");
        if (dst == null) return false;
        singularityLogoRegion = dst;

        if (Core.atlas.has("singularity-mod-menu-logo-sheet")) {
            singularitySheet = Core.atlas.find("singularity-mod-menu-logo-sheet");
            if (singularitySheet != null && singularitySheet.width > 0) {
                singularityFrameW = singularitySheet.width / singularityCols;
                singularityFrameH = singularitySheet.height / singularityRows;
                singularityLogoDone = true;
                singularityShowFrame(0);
                Log.info("[singularity] menu logo: sheet @x@ frame @x@", singularitySheet.width, singularitySheet.height, singularityFrameW, singularityFrameH);
                return true;
            }
        }

        // фолбэк: статичный спрайт
        var src = Core.atlas.find("singularity-mod-menu-logo");
        if (src == null || src.width <= 0) return false;

        dst.texture = src.texture;
        dst.u = src.u;
        dst.v = src.v;
        dst.u2 = src.u2;
        dst.v2 = src.v2;
        dst.width = src.width * 0.5;
        dst.height = src.height * 0.5;

        singularityLogoDone = true;
        Log.info("[singularity] menu logo: static @x@", dst.width, dst.height);
        return true;
    } catch (e) {
        Log.err("[singularity] menu logo error: @", e);
        return false;
    }
}

function singularityShowFrame(index) {
    try {
        if (singularitySheet == null) return;
        var dst = singularityLogoRegion;
        if (dst == null) {
            dst = Core.atlas.find("logo");
            singularityLogoRegion = dst;
        }
        if (dst == null) return;

        var i = ((index % singularityFrames) + singularityFrames) % singularityFrames;
        var col = i % singularityCols;
        var row = Math.floor(i / singularityCols);

        var du = (singularitySheet.u2 - singularitySheet.u) / singularityCols;
        var dv = (singularitySheet.v2 - singularitySheet.v) / singularityRows;

        var pu = 1.5 / singularitySheet.texture.width;
        var pv = 1.5 / singularitySheet.texture.height;

        dst.texture = singularitySheet.texture;
        dst.u = singularitySheet.u + du * col + pu;
        dst.u2 = dst.u + du - 2 * pu;
        dst.v = singularitySheet.v + dv * row + pv;
        dst.v2 = dst.v + dv - 2 * pv;
        dst.width = singularityFrameW * 2;
        dst.height = singularityFrameH * 2;
    } catch (e) {
    }
}

function singularityLogoTick() {
    try {
        // логотип виден только в главном меню — вне его кадры не пересчитываем
        if (!Vars.state.isMenu()) return;
        if (singularitySheet != null) {
            singularityShowFrame(singularityFrame);
            singularityFrame = (singularityFrame + 1) % singularityFrames;
        }
    } catch (e) {
    }
}

Events.on(ClientLoadEvent, () => {
    singularityLogoDone = false;
    singularityApplyLogo();
    Time.run(30, () => singularityApplyLogo());
    Time.run(90, () => singularityApplyLogo());
    // Timer, а не Time.run: при загрузке мира Time очищается, иначе после игры
    // анимация логотипа в меню больше не пересчитывалась бы.
    Timer.schedule(() => singularityLogoTick(), 0.08, 0.05);
});
