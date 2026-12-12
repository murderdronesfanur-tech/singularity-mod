// Сингулярность: курсор мыши в виде чёрной дыры с кольцом аккреции.
// Игра сбрасывает курсор на стандартный при открытии фрагментов меню и диалогов,
// поэтому курсор переставляется сторожем каждые 10 тиков, а не один раз.
// На зажатой кнопке мыши показывается сжатое яркое кольцо (cursor-pressed.png).

var singularityCurNormal = null;
var singularityCurPressed = null;
var singularityCurActive = null;
var singularityCurTried = false;

function singularityMakePixmap(file) {
    try {
        return new Pixmap(file);
    } catch (e1) {
    }
    try {
        return new Pixmap(file.readBytes());
    } catch (e2) {
    }
    return null;
}

function singularityBuildCursor(file) {
    try {
        if (file == null || !file.exists()) return null;
        var pix = singularityMakePixmap(file);
        if (pix == null) return null;
        var cur = null;
        try {
            cur = Core.graphics.newCursor(pix, 16, 16);
        } catch (e) {
            Log.err("[singularity] newCursor error: @", e);
        }
        pix.dispose();
        return cur;
    } catch (e) {
        Log.err("[singularity] cursor build error: @", e);
        return null;
    }
}

function singularityLoadCursors() {
    singularityCurTried = true;
    try {
        var mod = Vars.mods.getMod("singularity-mod");
        if (mod == null || mod.root == null) {
            Log.info("[singularity] cursor: no-mod");
            return;
        }
        var ui = mod.root.child("sprites").child("ui");
        singularityCurNormal = singularityBuildCursor(ui.child("cursor.png"));
        singularityCurPressed = singularityBuildCursor(ui.child("cursor-pressed.png"));
        if (singularityCurPressed == null) singularityCurPressed = singularityCurNormal;
        Log.info("[singularity] cursor: normal=@ pressed=@",
            singularityCurNormal != null, singularityCurPressed != null);
    } catch (e) {
        Log.err("[singularity] cursor load error: @", e);
    }
}

function singularityMouseDown() {
    try {
        if (Core.input.isTouched()) return true;
    } catch (e) {
    }
    try {
        return Core.input.keyDown(arc.KeyCode.mouseLeft);
    } catch (e2) {
    }
    return false;
}

function singularityCursorTick() {
    try {
        if (!singularityCurTried) singularityLoadCursors();
        var target = singularityMouseDown() ? singularityCurPressed : singularityCurNormal;
        // ставим каждый раз: игра сбрасывает курсор на стандартный при открытии
        // фрагментов меню и диалогов, кэш «уже установлен» здесь не годится
        if (target != null) {
            Core.graphics.cursor(target);
            singularityCurActive = target;
        }
    } catch (e) {
        Log.err("[singularity] cursor tick error: @", e);
    }
}

Events.on(ClientLoadEvent, () => {
    singularityLoadCursors();
    // Timer, а не Time.run: при загрузке мира Time очищается, и сторож
    // умирал бы, оставляя в игре системный курсор вместо кастомного.
    // ВАЖНО: Timer регистрируется один раз, сам tick не планирует себя —
    // иначе каждый вызов плодил бы новую повторяющуюся задачу (лавина таймеров).
    Timer.schedule(() => singularityCursorTick(), 0.1, 0.1);
});
