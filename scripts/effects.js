// Сингулярность — собственные эффекты (v8 build 160.7).
// Объявляем свои Effect и вешаем их на блоки/пули мода ПОСЛЕ загрузки контента.
// Если какой-то блок/пуля не найдена — пропускаем (в JSON остаётся ванильный мелкий фолбэк).
// API: new Effect(lifetime, renderer), e.x/e.y/e.fin()/e.fout()/Mathf.random(0, 1), Draw/Lines/Fill.

// Палитра мода
var SC = {
    darkMatter: Color.valueOf("2b2b4a"),
    darkMatterL: Color.valueOf("4a4a7a"),
    darkEnergy: Color.valueOf("6a3ad0"),
    darkEnergyL: Color.valueOf("a08ae0"),
    star: Color.valueOf("ffdd55"),
    starL: Color.valueOf("fff3b0"),
    rail: Color.valueOf("8f5eff"),
    railL: Color.valueOf("cbb4ff"),
    rail2: Color.valueOf("ff7b00"),
    white: Color.white,
    black: Color.black
};

// --- вспышки выстрела ---
// тёмная материя: вспышка + кольцо
var singularityShoot = new Effect(24, e => {
    Draw.color(SC.white, SC.darkMatterL, e.fin());
    Fill.circle(e.x, e.y, 6 * e.fout() + 1);
    Draw.color(SC.darkMatterL, SC.darkMatter, e.fin());
    Lines.stroke(2 * e.fout());
    Lines.circle(e.x, e.y, 10 + 6 * e.fin());
});

// тёмная энергия: фиолетовая вспышка
var singularityShoot2 = new Effect(26, e => {
    Draw.color(SC.white, SC.darkEnergyL, e.fin());
    Fill.circle(e.x, e.y, 7 * e.fout() + 1);
    Draw.color(SC.darkEnergy, SC.darkEnergyL, e.fin());
    Lines.stroke(2.5 * e.fout());
    Lines.circle(e.x, e.y, 12 + 8 * e.fin());
});

// рельсотрон: резкая белая вспышка
var railShoot = new Effect(20, e => {
    Draw.color(SC.white, SC.railL, e.fin());
    Fill.circle(e.x, e.y, 8 * e.fout() + 1);
    Draw.color(SC.rail, SC.railL, e.fin());
    Lines.stroke(2 * e.fout());
    Lines.circle(e.x, e.y, 8 + 10 * e.fin());
});

// звезда: жёлтая вспышка
var starShoot = new Effect(28, e => {
    Draw.color(SC.white, SC.starL, e.fin());
    Fill.circle(e.x, e.y, 7 * e.fout() + 1);
    Draw.color(SC.star, SC.starL, e.fin());
    Lines.stroke(2.5 * e.fout());
    Lines.circle(e.x, e.y, 10 + 9 * e.fin());
});

// --- дым ---
var singularitySmoke = new Effect(26, e => {
    Draw.color(SC.darkMatter, SC.darkMatterL, e.fin() / 2 + 0.2);
    Fill.circle(e.x + Mathf.random(0, 3), e.y + Mathf.random(0, 3), 3 + 5 * e.fin());
});
var singularitySmoke2 = new Effect(28, e => {
    Draw.color(SC.darkEnergy, SC.darkEnergyL, e.fin() / 2 + 0.2);
    Fill.circle(e.x + Mathf.random(0, 3), e.y + Mathf.random(0, 3), 3 + 6 * e.fin());
});

// --- попадание/взрыв ---
// тёмная материя
var singularityHit = new Effect(34, e => {
    Draw.color(SC.white, SC.darkMatterL, e.fin());
    Fill.circle(e.x, e.y, 10 * e.fout() + 2);
    Draw.color(SC.darkMatterL, SC.darkMatter, e.fin());
    Lines.stroke(4 * e.fout());
    Lines.circle(e.x, e.y, 10 + 14 * e.fin());
    for (var i = 0; i < 3; i++) {
        var a = Mathf.random(0, 360);
        var d = 6 + e.fin() * 14;
        Draw.color(SC.darkMatterL);
        Fill.circle(e.x + Angles.trnsx(a, d), e.y + Angles.trnsy(a, d), 3 * e.fout());
    }
});
// тёмная энергия (большой фиолетовый взрыв)
var singularityHit2 = new Effect(40, e => {
    Draw.color(SC.white, SC.darkEnergyL, e.fin());
    Fill.circle(e.x, e.y, 12 * e.fout() + 2);
    Draw.color(SC.darkEnergy, SC.darkEnergyL, e.fin());
    Lines.stroke(5 * e.fout());
    Lines.circle(e.x, e.y, 12 + 18 * e.fin());
    for (var i = 0; i < 5; i++) {
        var a = i * 72 + Mathf.random(0, 20);
        var d = 8 + e.fin() * 18;
        Draw.color(SC.darkEnergyL);
        Fill.circle(e.x + Angles.trnsx(a, d), e.y + Angles.trnsy(a, d), 3.5 * e.fout());
    }
});
// рельсотрон
var railHit = new Effect(36, e => {
    Draw.color(SC.white, SC.railL, e.fin());
    Fill.circle(e.x, e.y, 11 * e.fout() + 2);
    Draw.color(SC.rail, SC.railL, e.fin());
    Lines.stroke(4 * e.fout());
    Lines.circle(e.x, e.y, 10 + 16 * e.fin());
    for (var i = 0; i < 4; i++) {
        var a = i * 90 + Mathf.random(0, 15);
        var d = 8 + e.fin() * 16;
        Draw.color(SC.railL);
        Fill.circle(e.x + Angles.trnsx(a, d), e.y + Angles.trnsy(a, d), 3 * e.fout());
    }
});
// звезда: яркий жёлто-белый взрыв
var starHit = new Effect(42, e => {
    Draw.color(SC.white, SC.starL, e.fin());
    Fill.circle(e.x, e.y, 14 * e.fout() + 2);
    Draw.color(SC.star, SC.starL, e.fin());
    Lines.stroke(6 * e.fout());
    Lines.circle(e.x, e.y, 14 + 20 * e.fin());
    for (var i = 0; i < 6; i++) {
        var a = i * 60 + Mathf.random(0, 20);
        var d = 10 + e.fin() * 22;
        Draw.color(SC.starL);
        Fill.circle(e.x + Angles.trnsx(a, d), e.y + Angles.trnsy(a, d), 4 * e.fout());
    }
});

// --- ударная волна (despawn) ---
var singularityDespawn = new Effect(30, e => {
    Draw.color(SC.darkMatterL, SC.darkMatter, e.fin());
    Lines.stroke(5 * e.fout());
    Lines.circle(e.x, e.y, 4 + 10 * e.fin());
});
var singularityDespawn2 = new Effect(32, e => {
    Draw.color(SC.darkEnergyL, SC.darkEnergy, e.fin());
    Lines.stroke(6 * e.fout());
    Lines.circle(e.x, e.y, 5 + 12 * e.fin());
});

// --- след рельсы (trail) ---
var singularityTrail = new Effect(22, e => {
    Draw.color(SC.rail, SC.railL, e.fin() / 2 + 0.1);
    Fill.circle(e.x, e.y, 3 * e.fout());
});

// --- эффекты крафта (заводы) ---
var singularityCraft = new Effect(36, e => {
    Draw.color(SC.white, SC.darkMatterL, e.fin());
    Fill.circle(e.x, e.y, 8 * e.fout() + 1);
    Draw.color(SC.darkMatterL, SC.darkMatter, e.fin());
    Lines.stroke(3 * e.fout());
    Lines.circle(e.x, e.y, 8 + 12 * e.fin());
});
var singularityCraft2 = new Effect(40, e => {
    Draw.color(SC.white, SC.darkEnergyL, e.fin());
    Fill.circle(e.x, e.y, 10 * e.fout() + 1);
    Draw.color(SC.darkEnergy, SC.darkEnergyL, e.fin());
    Lines.stroke(4 * e.fout());
    Lines.circle(e.x, e.y, 10 + 14 * e.fin());
});

// --- УНИКАЛЬНЫЕ ЛАЗЕРНЫЕ ЭФФЕКТЫ КРЕЙСЕРОВ/КОРАБЛЕЙ ---
// цвета вынесены в константы: в draw() не создаём новые Color каждый кадр
var SC_COLOSSUS_MAIN = Color.valueOf("ff3d6e");
var SC_COLOSSUS_LIGHT = Color.valueOf("ff8c9e");
var SC_DELTA_MAIN = Color.valueOf("ffe066");
var SC_DELTA_LIGHT = Color.valueOf("fff7c2");
var SC_UTS_MAIN = Color.valueOf("3fd6d6");
var SC_UTS_LIGHT = Color.valueOf("a8ffff");

// КОЛОСС: малиновый лазерный удар (вспышка + крест)
var colossusLaserHit = new Effect(30, e => {
    Draw.color(SC.white, SC_COLOSSUS_LIGHT, e.fin());
    Fill.circle(e.x, e.y, 9 * e.fout() + 2);
    Draw.color(SC_COLOSSUS_MAIN, SC_COLOSSUS_LIGHT, e.fin());
    Lines.stroke(4 * e.fout());
    Lines.circle(e.x, e.y, 8 + 13 * e.fin());
    for (var i = 0; i < 4; i++) {
        var a = i * 90 + Mathf.random(0, 15);
        var d = 8 + e.fin() * 16;
        Draw.color(SC_COLOSSUS_LIGHT);
        Fill.circle(e.x + Angles.trnsx(a, d), e.y + Angles.trnsy(a, d), 3 * e.fout());
    }
});
// ДЕЛЬТА-2: фотонный золотой лазерный удар (кольца)
var deltaLaserHit = new Effect(32, e => {
    Draw.color(SC.white, SC_DELTA_LIGHT, e.fin());
    Fill.circle(e.x, e.y, 10 * e.fout() + 2);
    Draw.color(SC_DELTA_MAIN, SC_DELTA_LIGHT, e.fin());
    Lines.stroke(5 * e.fout());
    Lines.circle(e.x, e.y, 10 + 16 * e.fin());
    Draw.color(SC_DELTA_LIGHT);
    Lines.stroke(2 * e.fout());
    Lines.circle(e.x, e.y, 4 + 22 * e.fin());
});
// UTS: аномальный бирюзовый лазерный удар (искры-брызги)
var utsLaserHit = new Effect(36, e => {
    Draw.color(SC.white, SC.white, e.fin());
    Fill.circle(e.x, e.y, 9 * e.fout() + 2);
    Draw.color(SC_UTS_MAIN, Color.white, e.fin());
    Lines.stroke(4 * e.fout());
    Lines.circle(e.x, e.y, 8 + 14 * e.fin());
    for (var i = 0; i < 6; i++) {
        var a = Mathf.random(0, 360);
        var d = 6 + e.fin() * 20;
        Draw.color(SC_UTS_MAIN);
        Fill.circle(e.x + Angles.trnsx(a, d), e.y + Angles.trnsy(a, d), 2.5 * e.fout());
    }
});

// --- ищем блок мода по имени (с/без префикса) ---
function sFind(name) {
    var full = "singularity-mod-" + name;
    try {
        for (var i = 0; i < Vars.content.blocks().size; i++) {
            var b = Vars.content.blocks().get(i);
            if (b.name === full || b.name === name) return b;
        }
    } catch (e) { /* ignore */ }
    return null;
}

// --- ищем юнит мода по имени (с/без префикса, без учёта регистра) ---
function sFindUnit(name) {
    var lower = name.toLowerCase();
    try {
        for (var i = 0; i < Vars.content.units().size; i++) {
            var u = Vars.content.units().get(i);
            var un = (u.name || "").toLowerCase();
            var un2 = (u.localizedName || "").toLowerCase();
            if (un === lower || un === "singularity-mod-" + lower || un2 === lower) return u;
        }
    } catch (e) { /* ignore */ }
    return null;
}

// ============================================================
// СВОЙ ЛАЗЕР: вместо ванильных LaserBulletType создаём кастомные
// подклассы с собственной отрисовкой (трёхслойный луч в цветах юнита).
// ============================================================
function sMakeLaserBullet(bulletConfig, colorsArr) {
    // bulletConfig: {damage, length, width, lifetime}
    var baseColors = colorsArr; // [основной, светлый, белый-блик]
    var CustomLaser = JavaAdapter(LaserBulletType, {
        draw: function(b) {
            // лазер летит вдоль b.rotation() (скорость нулевая, b.vel бесполезен)
            var ln = this.length;
            var x2 = b.x + Angles.trnsx(b.rotation(), ln);
            var y2 = b.y + Angles.trnsy(b.rotation(), ln);
            var w = Math.max(2, this.width);
            var a = b.fout();
            // лёгкая пульсация яркости
            var pulse = 0.85 + 0.15 * Mathf.absin(Time.time, 40, 1);
            // вспомогательная: нарисовать слой луча с ЗАКРУГЛЁННЫМИ концами
            function layer(rad, col, al) {
                Draw.color(col);
                Draw.alpha(al);
                Lines.stroke(rad * 2);
                Lines.line(b.x, b.y, x2, y2);
                Fill.circle(b.x, b.y, rad);       // колпачок у ствола
                Fill.circle(x2, y2, rad);         // колпачок на конце
            }
            // 1) широкий внешний ореол (полупрозрачный), закруглённый
            layer(w * 0.85, baseColors[2], a * 0.55 * pulse);
            // 2) основной цвет (полная ширина), закруглённый
            layer(w * 0.475, baseColors[0], a * 0.95 * pulse);
            // 3) светлая сердцевина, закруглённая
            layer(w * 0.225, baseColors[1], a * pulse);
            // 4) яркая белая нить по центру, закруглённая
            layer(Math.max(0.35, w * 0.1), Color.white, a * 0.9 * pulse);
            // 5) боковые клинки-лезвия (±14°), короче луча, с закруглёнными концами
            var sbl = ln * 0.5;
            for (var si = -1; si <= 1; si += 2) {
                var sax = b.x + Angles.trnsx(b.rotation() + si * 14, sbl);
                var say = b.y + Angles.trnsy(b.rotation() + si * 14, sbl);
                Draw.color(baseColors[0]);
                Draw.alpha(a * 0.5 * pulse);
                Lines.stroke(w * 0.4);
                Lines.line(b.x, b.y, sax, say);
                Fill.circle(sax, say, w * 0.2);
                Fill.circle(b.x, b.y, w * 0.2);
            }
            // 6) светящийся шар на конце луча (точка попадания) — крупнее, «закруглённый кончик»
            Draw.color(baseColors[1]);
            Draw.alpha(a * 0.95 * pulse);
            Fill.circle(x2, y2, Math.max(2.0, w * 0.7));
            Draw.color(Color.white);
            Draw.alpha(a * 0.8 * pulse);
            Fill.circle(x2, y2, Math.max(1.0, w * 0.32));
            // 7) свечение у основания (ствол) — закруглённый старт
            Draw.color(baseColors[2]);
            Draw.alpha(a * 0.4 * pulse);
            Fill.circle(b.x, b.y, Math.max(1.5, w * 0.45));
            Draw.reset();
        }
    });
    CustomLaser.damage = bulletConfig.damage;
    CustomLaser.length = bulletConfig.length;
    CustomLaser.width = bulletConfig.width;
    CustomLaser.lifetime = bulletConfig.lifetime;
    CustomLaser.hitEffect = Fx.hitLancer;
    CustomLaser.shootEffect = Fx.shootBig;
    CustomLaser.keepVelocity = false;
    CustomLaser.hittable = false;
    CustomLaser.speed = 0;
    // ===== СВОИ ЗВУКИ ЛАЗЕРА =====
    // выстрел: ванильный звук laser с индивидуальной высотой тона на юнит (питч варьируется)
    try { CustomLaser.shootSound = Sounds.laser; } catch (eS) { }
    try { CustomLaser.shootSoundPitch = 1.15; } catch (eP) { }
    try { CustomLaser.hitSound = Sounds.plasmaboom; } catch (eH) { }
    try { CustomLaser.hitSoundPitch = 1.3; } catch (eHP) { }
    return CustomLaser;
}

// назначить СВОИ лазеры на оружие юнита (заменяет vanilla LaserBulletType на кастомный)
function sSetCustomLaser(unit, config, colorsArr) {
    try {
        if (unit === null) { Log.err("[singularity] claser: unit not found"); return; }
        var ws = unit.weapons;
        if (ws === null || ws === undefined) { Log.err("[singularity] claser: no weapons on " + unit.name); return; }
        var n = 0;
        try { n = ws.size; } catch (eN) { try { n = ws.length; } catch (eL2) { } }
        var applied = 0;
        for (var i = 0; i < n; i++) {
            var w = null;
            try { w = ws.get(i); } catch (eG) { try { w = ws[i]; } catch (eI) { } }
            if (w === null || w === undefined) continue;
            var bt = null;
            try { bt = w.bullet; } catch (eB) { }
            if (bt === null || bt === undefined) continue;
            var isLaser = false;
            try {
                var cls = bt.getClass().getName() + "";
                if (cls.indexOf("LaserBulletType") >= 0) isLaser = true;
            } catch (eC) { }
            if (!isLaser) continue;
            var cfg = {
                damage: config.damage,
                length: config.length,
                width: config.width,
                lifetime: config.lifetime
            };
            try { cfg.damage = bt.damage; } catch (eD) { }
            try { cfg.length = bt.length; } catch (eL) { }
            try { cfg.width = bt.width; } catch (eW) { }
            try { cfg.lifetime = bt.lifetime; } catch (eT) { }
            var custom = sMakeLaserBullet(cfg, colorsArr);
            w.bullet = custom;
            applied++;
        }
        Log.info("[singularity] claser set on " + unit.name + " applied=" + applied);
    } catch (e) {
        Log.err("[singularity] claser apply error @", e);
    }
}

// --- назначаем эффекты на аммо-типы блока ---
function sSetAmmo(block, set) {
    try {
        if (block === null) return;
        var map = block.ammoTypes;
        if (map === null || map === undefined) return;
        // перебираем ВСЕ предметы мода как ключи карты (без Java-итератора, он не доступен из Rhino)
        for (var i = 0; i < Vars.content.items().size; i++) {
            var item = Vars.content.items().get(i);
            if (item === null) continue;
            try {
                // ItemTurret.ammoTypes — это ObjectMap<Item, BulletType>
                var bt = map.get(item);
                if (bt !== null && bt !== undefined) {
                    if (set.shoot !== undefined) bt.shootEffect = set.shoot;
                    if (set.smoke !== undefined) bt.smokeEffect = set.smoke;
                    if (set.hit !== undefined) bt.hitEffect = set.hit;
                    if (set.despawn !== undefined) bt.despawnEffect = set.despawn;
                    if (set.trail !== undefined) bt.trailEffect = set.trail;
                }
            } catch (e2) { /* skip bullet */ }
        }
    } catch (e) {
        Log.err("[singularity] ammo apply error @", e);
    }
}

// --- применяем всё ПОСЛЕ инициализации контента ---
var singularityEffectsApplied = false;
function singularityApplyEffects() {
    if (singularityEffectsApplied) return;
    try {
        // турели
        sSetAmmo(sFind("nuvagrad"),      { shoot: singularityShoot, smoke: singularitySmoke, hit: singularityHit, despawn: singularityDespawn });
        sSetAmmo(sFind("new-era"),       { shoot: singularityShoot2, smoke: singularitySmoke2, hit: singularityHit2, despawn: singularityDespawn2 });
        sSetAmmo(sFind("railgun"),       { shoot: railShoot, smoke: singularitySmoke2, hit: railHit, despawn: singularityDespawn2 });
        sSetAmmo(sFind("railgun-2"),     { shoot: railShoot, smoke: singularitySmoke, hit: railHit, despawn: singularityDespawn2 });
        sSetAmmo(sFind("supernova"),     { shoot: starShoot, smoke: singularitySmoke, hit: starHit, despawn: starHit });
        sSetAmmo(sFind("absolute-exterminator"), { shoot: singularityShoot2, smoke: singularitySmoke2, hit: singularityHit2, despawn: singularityDespawn2 });

        // крафтеры/генераторы: свой craftEffect
        var forge = sFind("dark-matter-forge");
        if (forge !== null) forge.craftEffect = singularityCraft;
        var degen = sFind("dark-energy-generator");
        if (degen !== null) degen.craftEffect = singularityCraft2;
        var bhgen = sFind("black-hole-generator");
        if (bhgen !== null) bhgen.craftEffect = singularityCraft2;
        var sdev = sFind("star-devourer");
        if (sdev !== null) sdev.craftEffect = singularityCraft;

        // юниты: СВОИ лазеры (трёхслойный луч в фирменных цветах)
        sSetCustomLaser(sFindUnit("colossus"), { damage: 2200, length: 400, width: 26, lifetime: 30 },
            [Color.valueOf("ff3d6e"), Color.valueOf("ff8c9e"), Color.valueOf("fff0f4")]);
        sSetCustomLaser(sFindUnit("delta2-interversal-cruiser"), { damage: 2600, length: 440, width: 28, lifetime: 30 },
            [Color.valueOf("ffe066"), Color.valueOf("fff7c2"), Color.valueOf("ffffff")]);
        sSetCustomLaser(sFindUnit("unknown-tech-ship"), { damage: 1600, length: 360, width: 20, lifetime: 30 },
            [Color.valueOf("3fd6d6"), Color.valueOf("a8ffff"), Color.valueOf("ffffff")]);

        singularityEffectsApplied = true;
        Log.info("[singularity] custom effects applied");
    } catch (e) {
        Log.err("[singularity] effects apply error @", e);
    }
}

// пробуем сразу (если контент уже есть), потом по событию и с задержками
Events.on(ContentInitEvent, () => singularityApplyEffects());
Time.run(30, () => singularityApplyEffects());
Time.run(90, () => singularityApplyEffects());