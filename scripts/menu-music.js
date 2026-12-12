// Сингулярность: музыка главного меню (mvk-main-theme).
// Файл лежит в sounds/ мода. В меню трек играет по кругу, в игре — останавливается.
// Скрипт не трогает микс: громкость как у обычной музыки Mindustry.

var singularityMenuMusic = null;

function singularityLoadMusic() {
    try {
        if (singularityMenuMusic != null) return;
        var mod = Vars.mods.getMod("singularity-mod");
        if (mod == null || mod.root == null) {
            Log.info("[singularity] music: no-mod");
            return;
        }
        var f = mod.root.child("sounds").child("mvk-main-theme.ogg");
        if (f == null || !f.exists()) {
            f = mod.root.child("sounds").child("mvk-main-theme.mp3");
        }
        if (f == null || !f.exists()) {
            Log.info("[singularity] music: file missing");
            return;
        }
        singularityMenuMusic = Core.audio.newMusic(f);
        singularityMenuMusic.setLooping(true);
        singularityMenuMusic.setVolume(1.0);
        Log.info("[singularity] menu music loaded: @", f.name());
    } catch (e) {
        Log.err("[singularity] music load error: @", e);
    }
}

function singularityMusicTick() {
    try {
        var m = singularityMenuMusic;
        if (m != null) {
            if (Vars.state.isMenu()) {
                if (!m.isPlaying()) m.play();
            } else {
                if (m.isPlaying()) m.pause();
            }
        }
    } catch (e) {
    }
}

Events.on(ClientLoadEvent, () => {
    singularityLoadMusic();
    // Timer, а не Time.run: при загрузке мира Time очищается, и сторож умирал бы —
    // тогда после выхода из игры музыка в меню больше не заиграла бы.
    Timer.schedule(() => singularityMusicTick(), 0.5, 0.5);
});