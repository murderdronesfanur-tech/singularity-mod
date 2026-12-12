// Сингулярность: палитра интерфейса под мод (фиолетовый акцент).
// Цвета статичные; перезаписываем их редко, через Timer (переживает загрузку мира,
// в отличие от цепочки Time.run, которую игра очищает при старте карты).

function singularityPaletteApply() {
    try {
        Pal.accent.set(0.72, 0.58, 1.0, 1.0);
    } catch (e) {
    }
    try {
        Pal.accentBack.set(0.16, 0.10, 0.30, 1.0);
    } catch (e) {
    }
}

Events.on(ClientLoadEvent, () => {
    singularityPaletteApply();
    Timer.schedule(() => singularityPaletteApply(), 3.0, 3.0);
});