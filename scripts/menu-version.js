// Сингулярность: подпись версии в главном меню.
// Игра рисует строку "release build 160.8" сама. Накрываем её тёмной плашкой
// в оверлее (он рисуется поверх меню) и пишем свой текст "OS VERSION <номер>".

var sVerBg = null;
var sVerLabel = null;
var sVerText = "OS VERSION 160.8";
var sVerErr = 0;

function sVerFail(w, e) {
    if (sVerErr < 5) {
        sVerErr++;
        Log.err("[singularity] version " + w + " error @", e);
    }
}

function sVerDraw() {
    try {
        if (!Vars.state.isMenu()) return;
        var w = Core.graphics.getWidth();
        var h = Core.graphics.getHeight();
        Draw.color(0.02, 0.016, 0.035, 1);
        Fill.rect(w / 2.0, h - 174, 260, 34);
        Draw.reset();
    } catch (e) {
        sVerFail("draw", e);
    }
}

function sVerBuild() {
    if (sVerBg != null) return;
    try {
        var bg = new JavaAdapter(Packages.arc.scene.Element, {
            draw: function () {
                sVerDraw();
            }
        });
        try {
            bg.touchable = Packages.arc.scene.event.Touchable.disabled;
        } catch (e1) {
        }
        bg.setSize(1, 1);
        bg.setPosition(0, 0);
        Core.scene.root.addChild(bg);

        var lbl = new Label(sVerText);
        lbl.setColor(0.86, 0.78, 1.0, 1.0);
        Core.scene.root.addChild(lbl);

        sVerBg = bg;
        sVerLabel = lbl;
        Log.info("[singularity] version overlay built");
    } catch (e) {
        sVerFail("build", e);
    }
}

function sVerTick() {
    try {
        if (sVerBg == null) {
            if (Vars.state.isMenu()) sVerBuild();
            return;
        }
        var w = Core.graphics.getWidth();
        var h = Core.graphics.getHeight();
        sVerLabel.setPosition(w / 2 - 74, h - 184);
        sVerLabel.visible = Vars.state.isMenu();
        if (Vars.state.isMenu()) {
            try {
                sVerBg.remove();
                Core.scene.root.addChild(sVerBg);
                sVerLabel.remove();
                Core.scene.root.addChild(sVerLabel);
            } catch (e2) {
            }
        }
    } catch (e) {
        sVerFail("tick", e);
    }
}

Events.on(ClientLoadEvent, () => {
    sVerBg = null;
    sVerLabel = null;
    sVerErr = 0;
    Time.run(150, () => sVerBuild());
    Timer.schedule(() => sVerTick(), 1.0, 1.0);
});
