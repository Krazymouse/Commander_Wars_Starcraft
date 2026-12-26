"use strict";
const $ = (id) => document.getElementById(id),
  one = (id) => units.find((u) => u.id === id);
const tabs = [
  "Battle Sandbox",
  "Unit Roster Audit",
  "Sound Library",
  "Visual Effects Library",
  "Overworld Sandbox",
  "Review Decisions",
  "Psionic Storm",
];
const statuses = ["Unreviewed", "Keep", "Adapt", "Replace", "Favorite"];
const fx = Object.values(media).filter((a) => ["combat", "mapfx", "terrain"].includes(a.type));
const sounds = Object.values(media).filter((a) => a.type === "sound");
let reviews = JSON.parse(localStorage.getItem("scw-review") || "{}"),
  page = 0,
  attacker = "SC_REAVER",
  defender = "SC_HYDRALISK",
  variant = "level",
  old = false;
let animate = () => {},
  voices = [],
  run = 0,
  queue = [],
  active = "sc_fx_plasma",
  sound = "anti_air_gun_fire.wav",
  volume = 0.65;
const esc = (t) => String(t).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const option = (arr, val) =>
  arr
    .map((t) => {
      let [k, n] = Array.isArray(t) ? t : [t, t];
      return '<option value="' + esc(k) + '" ' + (k === val ? "selected" : "") + ">" + esc(n) + "</option>";
    })
    .join("");
const select = (id, label, arr, val) =>
  "<label>" + label + '<select id="' + id + '">' + option(arr, val) + "</select></label>";
const button = (title, fn, cls = "") => '<button class="' + cls + '" onclick="' + fn + '">' + title + "</button>";
const unitOptions = units.map((u) => [u.id, u.name]);
const images = {},
  tints = new Map();
function image(src) {
  if (!images[src]) {
    let img = new Image();
    img.src = src;
    images[src] = img;
  }
  return images[src];
}
function draw(ctx, id, ms, x, y, scale = 1, flip = false, interval = 100, color = "", loop = true) {
  const a = media[id];
  if (!a) return;
  let img = image(a.src);
  if (!img.naturalWidth) return;
  if (color) {
    let key = id + color;
    if (!tints.has(key)) {
      let temp = document.createElement("canvas");
      temp.width = img.width;
      temp.height = img.height;
      let c = temp.getContext("2d");
      c.drawImage(img, 0, 0);
      c.globalCompositeOperation = "source-atop";
      c.globalAlpha = 0.68;
      c.fillStyle = color;
      c.fillRect(0, 0, img.width, img.height);
      tints.set(key, temp);
    }
    img = tints.get(key);
  }
  let f = Math.max(0, Math.floor(ms / interval));
  f = loop ? f % a.cols : Math.min(f, a.cols - 1);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(flip ? -scale : scale, scale);
  ctx.drawImage(
    img,
    f * a.width,
    0,
    a.width,
    a.height,
    -Math.floor(a.width / 2),
    -Math.floor(a.height / 2),
    a.width,
    a.height,
  );
  ctx.restore();
}
function actor(ctx, u, id, t, x, y, scale, flip, interval, color, loop) {
  const base = media[id] || media[id + "+mask"] ? id : "map_" + u.stem;
  draw(ctx, base + "+mask", t, x, y, scale, flip, interval, color, loop);
  draw(ctx, base, t, x, y, scale, flip, interval, "", loop);
}
function stop() {
  run++;
  queue.forEach(clearTimeout);
  queue = [];
  voices.forEach((a) => a.pause());
  voices = [];
  document.querySelectorAll("audio").forEach((a) => a.pause());
}
function go(n) {
  stop();
  page = n;
  if (n === 6 || location.hash === "#storm")
    history.replaceState(null, "", n === 6 ? "#storm" : location.pathname + location.search);
  document.querySelector("header .primary").style.display = n === 6 ? "none" : "";
  animate = () => {};
  $("nav").innerHTML = tabs.map((t, i) => button(t, "go(" + i + ")", i === n ? "active" : "")).join("");
  $("main").innerHTML =
    '<div class="row between"><h1>' +
    tabs[n] +
    '</h1><span class="sub">' +
    [
      "Browser simulation · One model per side",
      "49 forms · 28 updated · 21 unchanged",
      sounds.length + " WAV files",
      fx.length + " sheets",
      "Browser simulation · Local only",
      "Stored in this browser",
      "Browser simulation · Creative review",
    ][n] +
    '</span></div><div id="body"></div>';
  [battle, audit, () => library(true), () => library(false), overworld, decisions, stormReview][n]();
}
function thumb(u) {
  return '<canvas class="thumb" width="64" height="56" data-unit="' + u.id + '"></canvas>';
}
function thumbs() {
  document.querySelectorAll("[data-unit]").forEach((c) => {
    const u = one(c.dataset.unit),
      ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 64, 56);
    actor(ctx, u, "map_" + u.stem, 0, 32, 28, 1.25, false, 100, "#52e6be", true);
  });
}
function openAsset(id) {
  if (media[id].type === "sound") {
    sound = id;
    go(2);
  } else {
    active = id;
    go(3);
  }
}
function eventsTable(events) {
  const groups = {};
  for (let e of events) {
    if (e.kind === "pose") continue;
    const k = e.kind + e.asset;
    (groups[k] ??= { ...e, times: [] }).times.push(e.ms);
  }
  return (
    Object.values(groups)
      .map((e) => {
        const name = media[e.asset] ? button(e.asset, "openAsset('" + e.asset + "')", "text") : e.asset;
        const times = [...new Set(e.times)];
        return (
          '<div class="events"><span>' +
          e.ms +
          " ms</span><span>" +
          e.kind +
          "</span><div>" +
          name +
          (e.times.length > 1 ? " <small>×" + e.times.length + "</small>" : "") +
          (times.length > 1 ? "<br><small>" + times.join(" · ") + " ms</small>" : "") +
          (e.move ? "<br><small>" + e.duration + " ms travel</small>" : "") +
          "</div></div>"
        );
      })
      .join("") || '<p class="sub">No direct attack.</p>'
  );
}
function view(u, prior = old) {
  return ((prior && u.before) || u.variants)[variant] || { events: [], fire: 0, impact: 0 };
}
function revision(u) {
  return (
    '<div class="tabs">' +
    button("Current", "revisionTo(false)", old ? "" : "active") +
    (u.changed ? button("Before", "revisionTo(true)", old ? "active" : "") : "") +
    "</div>"
  );
}
function revisionTo(value) {
  old = value;
  go(0);
}
function autoTarget() {
  const u = one(attacker);
  if (["SC_VIKING_FIGHTER", "SC_PHOENIX", "SC_CORRUPTOR"].includes(u.id) && !one(defender).air)
    defender = "SC_MUTALISK";
  variant = one(defender).air ? "air" : "level";
  old = false;
}
const variants = [
  ["level", "Level ground"],
  ["higher", "Higher ground"],
  ["lower", "Lower ground"],
  ["air", "Air target"],
];
function audit() {
  $("body").innerHTML =
    '<div class="grid lib"><section class="panel"><div class="pad"><input class="wide" id="find" placeholder="Find a unit or asset"><div class="two sp">' +
    select("faction", "Faction", ["All", "Terran", "Protoss", "Zerg"]) +
    select("filter", "Review", ["All", "Updated", "Unchanged", "Unarmed"]) +
    '</div></div><div class="list" id="roster"></div></section><section id="audit"></section></div>';
  function list() {
    const rows = units.filter(
      (u) =>
        (!$("find").value ||
          JSON.stringify([u.name, u.variants, u.move]).toLowerCase().includes($("find").value.toLowerCase())) &&
        ($("faction").value === "All" || u.race === $("faction").value) &&
        { All: true, Updated: u.changed, Unchanged: !u.changed, Unarmed: !u.armed }[$("filter").value],
    );
    $("roster").innerHTML =
      rows
        .map(
          (u) =>
            '<button class="item ' +
            (attacker === u.id ? "active" : "") +
            '" data-id="' +
            u.id +
            '">' +
            thumb(u) +
            "<div>" +
            u.name +
            "<small>" +
            u.race +
            "</small></div>" +
            (u.changed ? '<span class="badge">Updated</span>' : "") +
            "</button>",
        )
        .join("") || '<div class="pad">No matching units</div>';
    $("roster")
      .querySelectorAll("button")
      .forEach(
        (b) =>
          (b.onclick = () => {
            attacker = b.dataset.id;
            autoTarget();
            list();
            detail();
          }),
      );
  }
  function detail() {
    let u = one(attacker);
    const column = (title, v) =>
      '<div class="panel pad"><h2>' +
      title +
      "</h2><small>" +
      v.fire +
      " ms attack · " +
      v.impact +
      ' ms impact</small><div class="sp">' +
      eventsTable(v.events) +
      "</div></div>";
    $("audit").innerHTML =
      '<div class="panel pad"><div class="row between"><div class="row">' +
      thumb(u) +
      "<div><h2>" +
      u.name +
      "</h2><small>" +
      u.id +
      " · " +
      u.race +
      "</small></div></div>" +
      button("Open in sandbox →", "old=false;go(0)", "primary") +
      '</div><hr><div class="row between">' +
      select("variant", "Presentation", variants, variant) +
      "<div>Movement<br>" +
      (u.move ? button(u.move, "openAsset(\''+u.move+'\')", "text") : "—") +
      '</div></div><p class="sub sp">' +
      u.abilities.map((a) => a.replace("ACTION_SC_", "").replaceAll("_", " ")).join(" · ") +
      "</p><code>" +
      u.script +
      '</code></div><div class="sp ' +
      (u.changed ? "two comp" : "") +
      '">' +
      column("Current · 1.1.20", view(u, false)) +
      (u.changed ? column("Before · 1.1.18", view(u, true)) : "") +
      '</div><p class="sub sp">Full health · Times from attack start. Target settings preview poses and do not determine attack eligibility.</p>';
    $("variant").onchange = (e) => {
      variant = e.target.value;
      detail();
    };
  }
  ["find", "faction", "filter"].forEach((id) => ($(id).oninput = list));
  list();
  detail();
  animate = thumbs;
}
function battle() {
  const u = one(attacker),
    v = structuredClone(view(u)),
    d = one(defender);
  let horizontal = 0;
  let events = structuredClone(v.events),
    total = v.fire + v.impact,
    ms = 0,
    playing = false,
    start = 0,
    rate = 1,
    size = 1,
    arc = 0,
    offset = 0;
  $("body").innerHTML =
    '<div class="grid"><div><section class="panel"><div class="two pad"><div class="spot">' +
    thumb(u) +
    select("atk", "Attacker", unitOptions, u.id) +
    '</div><div class="spot">' +
    thumb(d) +
    select("def", "Defender", unitOptions, d.id) +
    '</div></div><div class="stage"><canvas id="scene" width="384" height="172"></canvas></div><div class="pad"><div class="row between"><div class="row">' +
    button("▶ Play", "playBattle()", "primary") +
    '<button id="reset">↺ Reset</button><label><input type="checkbox" id="loop"> Loop</label></div><div class="row"><select id="speed">' +
    option(
      [
        ["0.5", "½×"],
        ["1", "1×"],
        ["2", "2×"],
      ],
      "1",
    ) +
    '</select><b id="clock"></b></div></div><div class="track" id="track"><div id="flight">Travel</div><div id="impact">Hit</div><i id="cursor"></i></div><input class="wide" id="seek" type="range" min="0" max="' +
    total +
    '" value="0"><div class="row between muted"><span>0 ms</span><span id="phase"></span><span>' +
    total +
    ' ms</span></div></div></section><section class="panel pad sp"><div class="row between"><h2>Preview controls</h2>' +
    select("variant", "Target", variants, variant) +
    '</div><div class="two sp">' +
    [
      ["volume", "Volume", 0, 100, volume * 100],
      ["size", "Effect size", 25, 250, 100],
      ["arc", "Trajectory", 0, 60, 0],
      ["offset", "Vertical offset", -38, 38, 0],
      ["velocity", "Projectile speed (%)", 50, 200, 100],
      ["horizontal", "Horizontal offset", -48, 48, 0],
    ]
      .map(
        ([id, n, min, max, val]) =>
          "<label>" +
          n +
          ' <output id="' +
          id +
          'Val">' +
          val +
          '</output><input id="' +
          id +
          '" type="range" min="' +
          min +
          '" max="' +
          max +
          '" value="' +
          val +
          '"></label>',
      )
      .join("") +
    '</div></section></div><div><section class="panel pad"><div class="row between"><h2>Attack cues</h2>' +
    revision(u) +
    '</div><p id="meta" class="sub sp"></p><div class="details" id="events"></div><div class="sp muted">Full squad timings · Select an asset to inspect it</div></section><section class="panel pad sp"><h2>Swap assets</h2><div id="edit"></div></section></div></div>';
  $("atk").onchange = (e) => {
    attacker = e.target.value;
    autoTarget();
    go(0);
  };
  $("def").onchange = (e) => {
    defender = e.target.value;
    variant = one(defender).air ? "air" : "level";
    go(0);
  };
  $("variant").onchange = (e) => {
    variant = e.target.value;
    go(0);
  };
  $("reset").onclick = () => go(0);
  function refresh() {
    $("events").innerHTML = eventsTable(events.slice().sort((a, b) => a.ms - b.ms));
    $("velocity").disabled = !events.some((e) => e.kind === "projectile" && e.phase === "fire");
    const flight =
      events.find((e) => e.kind === "projectile" && e.phase === "fire") ||
      events.find((e) => e.kind === "sound" && e.phase === "fire");
    $("flight").style.left = (100 * (flight?.ms || 0)) / (total || 1) + "%";
    $("flight").style.width = (100 * Math.max(0, v.fire - (flight?.ms || 0))) / (total || 1) + "%";
    $("flight").innerText = !flight ? "" : flight.kind === "projectile" ? "Travel" : "Launch";
    $("impact").style.left = (100 * v.fire) / (total || 1) + "%";
    $("impact").style.right = "0";
    $("meta").textContent = u.armed
      ? "Impact at " + v.fire + " ms · " + v.impact + " ms impact window"
      : "No direct weapon";
    $("track").hidden = !u.armed;
    $("seek").disabled = !u.armed;
    $("phase").textContent = "Impact " + v.fire + " ms";
  }
  function role(e) {
    if (e.kind !== "sound") return e.kind;
    if ((e.asset === "rocket_flying.wav" && u.id !== "SC_ROACH") || (u.id === "SC_ZEALOT" && e.ms === 1020))
      return "Travel sound";
    if (e.phase === "impact") return "Impact sound";
    if (u.id === "SC_BATTLECRUISER" && e.ms === 0) return "Charge sound";
    return "Launch sound";
  }
  function edit() {
    $("edit").innerHTML = "";
    if (!u.armed) return;
    for (let name of [
      "flash",
      "projectile",
      "impact",
      "Charge sound",
      "Launch sound",
      "Travel sound",
      "Impact sound",
    ]) {
      let group = events.filter((e) => role(e) === name);
      if (name === "Charge sound" && !group.length) continue;
      for (let key of new Set(group.length ? group.map((e) => e.asset) : [""])) {
        let set = group.filter((e) => e.asset === key),
          snd = name.endsWith("sound"),
          hit = name.startsWith("Impact") || name === "impact";
        let time = set[0]?.ms ?? (hit ? v.fire : Math.floor(v.fire * (name === "Travel sound" ? 0.76 : 0.48)));
        let row = document.createElement("div");
        row.className = "row sp";
        row.innerHTML =
          '<label style="flex:1;min-width:0">' +
          ({ flash: "Muzzle flash", projectile: "Projectile", impact: "Impact effect" }[name] || name) +
          "<select>" +
          option([["", "None"], ...(snd ? sounds : fx).map((a) => a.id)], key) +
          '</select></label><label style="width:86px">Start · ms<input type="number" min="0" max="' +
          (total - 1) +
          '" value="' +
          time +
          '"></label>';
        $("edit").append(row);
        const change = () => {
          stop();
          playing = false;
          ms = 0;
          const asset = row.querySelector("select").value;
          const at = Math.max(
            0,
            Math.min(name === "projectile" && !hit ? v.fire - 1 : total - 1, +row.querySelector("input").value),
          );
          events = events.filter((e) => !set.includes(e));
          if (asset) {
            if (!set.length)
              set = [
                {
                  kind: snd ? "sound" : name,
                  phase: hit ? "impact" : "fire",
                  ms: time,
                  frame: media[asset].frame || 100,
                  loops: 1,
                },
              ];
            set.forEach((e) => {
              e.asset = asset;
              e.ms = Math.min(total - 1, at + e.ms - time);
              if (name === "projectile" && e.phase === "fire") e.duration = Math.max(1, v.fire - e.ms);
              events.push(e);
            });
          }
          refresh();
          edit();
        };
        row.querySelectorAll("select,input").forEach((el) => (el.onchange = change));
      }
    }
  }
  edit();
  refresh();
  function cue() {
    stop();
    playing = true;
    start = performance.now() - ms / rate;
    for (let e of events.filter((e) => e.kind === "sound" && e.ms >= ms)) {
      let a = new Audio(media[e.asset].src);
      voices.push(a);
      a.volume = volume;
      a.playbackRate = rate;
      queue.push(setTimeout(() => a.play().catch(() => {}), (e.ms - ms) / rate));
    }
  }
  window.playBattle = () => {
    if (total) {
      ms = 0;
      cue();
    }
  };
  $("seek").oninput = (e) => {
    stop();
    playing = false;
    ms = +e.target.value;
  };
  $("speed").onchange = (e) => {
    rate = +e.target.value;
    if (playing) cue();
  };
  $("velocity").oninput = (e) => {
    const flight = events.find((e) => e.kind === "projectile" && e.phase === "fire");
    if (!flight) return;
    stop();
    playing = false;
    ms = 0;
    $("velocityVal").value = e.target.value;
    const duration = Math.round(((view(u).fire - flight.ms) * 100) / +e.target.value);
    const delta = flight.ms + Math.max(duration, 1) - v.fire;
    for (const other of events) if (other.phase === "impact") other.ms += delta;
    flight.duration = Math.max(duration, 1);
    v.fire += delta;
    total += delta;
    $("seek").max = total;
    $("track").nextElementSibling.nextElementSibling.lastElementChild.textContent = total + " ms";
    refresh();
    edit();
  };
  for (let name of ["volume", "size", "arc", "offset", "horizontal"])
    $(name).oninput = (e) => {
      $(name + "Val").value = e.target.value;
      size = +$("size").value / 100;
      arc = +$("arc").value;
      offset = +$("offset").value;
      horizontal = +$("horizontal").value;
      volume = +$("volume").value / 100;
      voices.forEach((a) => (a.volume = volume));
    };
  const ctx = $("scene").getContext("2d");
  ctx.imageSmoothingEnabled = false;
  animate = (now) => {
    thumbs();
    if (playing) {
      ms = Math.max(0, Math.floor((now - start) * rate));
      if (ms >= total) {
        ms = total;
        playing = false;
        if ($("loop").checked) {
          ms = 0;
          cue();
        }
      }
    }
    $("clock").textContent = ms + " ms";
    $("seek").value = ms;
    $("cursor").style.left = (100 * ms) / (total || 1) + "%";
    ctx.fillStyle = "#76b8ed";
    ctx.fillRect(0, 0, 384, 172);
    let hit = ms >= v.fire,
      shake = events.find((e) => e.kind === "shake" && ms >= e.ms && ms < e.ms + e.duration);
    ctx.save();
    if (shake) ctx.translate(Math.round(3 * Math.sin(ms * 0.17)), Math.round(2 * Math.cos(ms * 0.2)));
    for (let i = 0; i < 3; i++)
      for (let file of ["back_planes", "fore_plains+0"]) {
        let im = image("media/" + file + ".png");
        if (im.naturalWidth) {
          ctx.save();
          ctx.translate(i * 128 + (i % 2 ? 128 : 0), -20);
          ctx.scale(i % 2 ? -1 : 1, 1);
          ctx.drawImage(im, 0, 0);
          ctx.restore();
        }
      }
    let y = u.air ? 59 : 110,
      dy = variant === "air" ? 59 : variant === "higher" ? 86 : variant === "lower" ? 124 : 110;
    const pose = events.find((e) => e.kind === "pose" && !e.asset.endsWith("+mask"));
    const firing = playing || ms > 0;
    if (!(hit && u.id === "SC_BANELING"))
      actor(
        ctx,
        u,
        !hit && firing && pose ? pose.asset : u.stem,
        !hit && firing ? ms : now,
        78,
        y,
        1.45,
        false,
        firing && !hit ? pose?.frame : 100,
        "#ef563b",
        hit || !firing || pose?.loops > 1,
      );
    actor(ctx, d, d.stem, now, 305, dy, 1.45, true, 100, "#4e91ff", true);
    const tint = events.find((e) => e.kind === "tint" && ms >= e.ms && ms < e.ms + e.duration * e.loops);
    if (firing && tint) {
      ctx.save();
      ctx.globalAlpha = 0.35 * Math.abs(Math.sin(((ms - tint.ms) * Math.PI) / tint.duration));
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = tint.asset;
      const light = ctx.createRadialGradient(305, dy, 0, 305, dy, 49);
      light.addColorStop(0, tint.asset);
      light.addColorStop(1, "transparent");
      ctx.fillStyle = light;
      ctx.fillRect(255, dy - 50, 100, 100);
      ctx.restore();
    }
    if (firing)
      for (let e of events) {
        if (!["projectile", "flash", "impact"].includes(e.kind) || ms < e.ms) continue;
        const a = media[e.asset],
          t = ms - e.ms,
          f = e.frame || 100,
          m = e.kind === "projectile";
        if (t >= (e.duration || a.cols * f) || (e.phase === "fire" && hit)) continue;
        const top = e.asset === "sc_fx_volcan_eruption",
          p = m ? t / e.duration : 0;
        let x = e.kind === "impact" ? 305 : top ? 78 : 110 + 195 * p;
        let h = e.kind === "impact" ? dy : top ? y - 34 : y + (dy - y) * p - 4 * arc * p * (1 - p);
        draw(ctx, e.asset, t, x + horizontal, h - offset, 1.5 * size, false, f, e.mode === 2 ? "#ff614a" : "", m);
      }
    ctx.restore();
  };
}
function review(id) {
  const r = reviews[id] || {};
  $("review").innerHTML =
    '<hr><div class="row between"><h2>Review</h2>' +
    select("decision", "", statuses, r.status) +
    '</div><textarea id="note" rows="2" placeholder="Notes for this asset">' +
    esc(r.note || "") +
    "</textarea>";
  $("decision").onchange = $("note").oninput = () => {
    reviews[id] = { status: $("decision").value, note: $("note").value };
    localStorage.setItem("scw-review", JSON.stringify(reviews));
  };
}
function group(a) {
  if (a.type !== "sound") return a.type;
  return (
    [
      ["Impact", "hit|impact|explode|explosion|destroy|dying"],
      ["Weapons", "cannon|gun|weapon|shot|fire|laser|missile|rocket"],
      ["Movement", "move|engine|walk|plane"],
      ["Abilities", "power|heal|stealth|supply|repair|transform"],
      ["Environment", "rain|snow|wind|wave|volcan"],
      ["Interface", "button|cancel|select|click|menu|turn"],
    ].find((x) => new RegExp(x[1], "i").test(a.id))?.[0] || "Uncategorized"
  );
}
let audioCtx;
async function wave(a, canvas) {
  audioCtx ??= new AudioContext();
  try {
    const data = await audioCtx.decodeAudioData(await (await fetch(a.src)).arrayBuffer()),
      samples = data.getChannelData(0);
    const c = canvas.getContext("2d");
    c.fillStyle = "#71e6c6";
    for (let x = 0; x < 600; x++) {
      let peak = 0;
      for (let k = Math.floor((x * samples.length) / 600); k < ((x + 1) * samples.length) / 600; k++)
        peak = Math.max(peak, Math.abs(samples[k]));
      c.fillRect(x, 72 - peak * 70, 1, Math.max(1, peak * 140));
    }
    if (canvas.isConnected) $("length").textContent = data.duration.toFixed(2) + " s · " + data.sampleRate + " Hz";
  } catch {
    if (canvas.isConnected) canvas.hidden = true;
  }
}
function library(audio) {
  const all = audio ? sounds : fx,
    chosen = () => (audio ? sound : active);
  let rows,
    second = "",
    sequence = false;
  $("body").innerHTML =
    '<div class="grid lib"><section class="panel"><div class="pad"><input id="find" class="wide" placeholder="Search assets and units"><div class="two sp">' +
    select("category", "Category", ["All", ...new Set(all.map(group))]) +
    select("source", "Source", ["All", "Stock", "Mod", "Assigned"]) +
    '</div></div><div class="list" id="library"></div></section><section class="panel pad" id="viewer"></section></div>';
  function list() {
    rows = all.filter(
      (a) =>
        (a.id + " " + Object.keys(a.used || {}).join(" ")).toLowerCase().includes($("find").value.toLowerCase()) &&
        ($("category").value === "All" || group(a) === $("category").value) &&
        { All: true, Stock: a.stock, Mod: !a.stock, Assigned: !!a.used }[$("source").value],
    );
    $("library").innerHTML =
      rows
        .map(
          (a) =>
            '<button class="item ' +
            (a.id === chosen() ? "active" : "") +
            '" data-id="' +
            a.id +
            '"><div>' +
            a.id +
            "<small>" +
            group(a) +
            " · " +
            (a.stock ? "Stock" : "Mod") +
            "</small></div>" +
            (a.used ? "<b>" + Object.keys(a.used).length + "</b>" : "") +
            "</button>",
        )
        .join("") || '<div class="pad">No matching assets</div>';
    $("library")
      .querySelectorAll("button")
      .forEach(
        (b) =>
          (b.onclick = () => {
            sequence = false;
            pick(b.dataset.id, true);
          }),
      );
  }
  function pick(id, play) {
    stop();
    animate = () => {};
    if (audio) sound = id;
    else active = id;
    list();
    $("library").querySelector(".active")?.scrollIntoView({ block: "nearest" });
    const a = media[id],
      users = Object.keys(a.used || {});
    $("viewer").innerHTML =
      '<div class="row between"><h2>' +
      id +
      '</h2><span class="badge">' +
      (a.stock ? "Commander Wars" : "StarCraft Wars") +
      "</span></div><code>" +
      a.file +
      '</code><div id="preview"></div><div class="row sp"><small>Used by</small>' +
      (users
        .map((name) =>
          button(name, "attacker='" + units.find((u) => u.name === name).id + "';autoTarget();go(1)", "text"),
        )
        .join("") || "No recorded unit cue") +
      '</div><div id="review"></div>';
    review(id);
    if (audio) {
      $("preview").innerHTML =
        '<canvas class="wave" id="wave" width="600" height="144"></canvas><div id="length" class="sub"></div><audio id="player" controls src="' +
        a.src +
        '"></audio><div class="row sp"><button id="again">Replay</button><label><input id="repeat" type="checkbox"> Loop</label><label><input id="next" type="checkbox"> Play through list</label></div><div class="row sp">' +
        select("compare", "Play next", ["", ...sounds.map((a) => a.id)], second) +
        '<button id="pair">Play pair</button></div>';
      const player = $("player");
      player.volume = volume;
      player.onvolumechange = () => (volume = player.volume);
      $("repeat").onchange = (e) => (player.loop = e.target.checked);
      $("next").checked = sequence;
      $("next").onchange = (e) => (sequence = e.target.checked);
      $("again").onclick = () => {
        player.currentTime = 0;
        player.play();
      };
      $("compare").onchange = (e) => (second = e.target.value);
      let paired = false;
      $("pair").onclick = () => {
        paired = true;
        player.loop = $("repeat").checked = false;
        $("again").click();
      };
      player.onended = () => {
        const n = rows[rows.indexOf(a) + 1];
        if (paired && second) pick(second, true);
        else if (sequence && n) pick(n.id, true);
      };
      wave(a, $("wave"));
      if (play) player.play().catch(() => {});
    } else {
      $("preview").innerHTML =
        '<div class="assetview check" id="bg"><canvas width="640" height="260" id="sheet"></canvas></div><div class="row"><button id="toggle">Pause</button><button id="back">−1</button><button id="next">+1</button><b id="frame"></b><label><input type="checkbox" id="repeat" checked> Loop</label></div><div class="row sp">' +
        select("speed", "Speed", ["0.25", "0.5", "1", "2"], "1") +
        select("zoom", "Zoom", ["1", "2", "4"], "4") +
        select("bgsel", "Background", ["Checker", "Dark", "Light", "Grass"]) +
        select("compare", "Compare", ["", ...fx.map((a) => a.id)], second) +
        '</div><p class="sp sub">' +
        a.width +
        " × " +
        a.height +
        " px · " +
        a.cols +
        " columns × " +
        a.rows +
        " rows · " +
        (a.frame ? a.frame + " ms per frame · battle cue" : "100 ms engine default preview") +
        '</p><div class="sheet"><img src="' +
        a.src +
        '"></div>';
      let t = 0,
        paused = false,
        last = performance.now(),
        f = a.frame || 100;
      const pause = (p) => {
        paused = p;
        $("toggle").innerText = p ? "Play" : "Pause";
      };
      $("toggle").onclick = () => {
        if (t >= f * a.cols - 1) t = 0;
        pause(!paused);
      };
      for (let i of [-1, 1])
        $(i < 0 ? "back" : "next").onclick = () => {
          pause(true);
          t = ((Math.min(a.cols - 1, Math.floor(t / f)) + i + a.cols) % a.cols) * f;
        };
      $("compare").onchange = (e) => (second = e.target.value);
      $("bgsel").onchange = (e) =>
        ($("bg").className = "assetview " + ["check", "dark", "light", "grass"][e.target.selectedIndex]);
      animate = (now) => {
        if (!paused) t += Math.max(0, now - last) * +$("speed").value;
        last = now;
        if (t >= f * a.cols) {
          if ($("repeat").checked) t %= f * a.cols;
          else {
            t = f * a.cols - 1;
            pause(true);
          }
        }
        $("frame").textContent = Math.floor(t / f) + 1 + " / " + a.cols;
        const c = $("sheet").getContext("2d");
        c.clearRect(0, 0, 640, 260);
        draw(c, id, t, second ? 160 : 320, 130, +$("zoom").value, false, f);
        if (second) draw(c, second, t, 480, 130, +$("zoom").value, false, media[second].frame || 100);
      };
    }
  }
  ["find", "category", "source"].forEach((id) => ($(id).oninput = list));
  pick(chosen(), false);
}
function overworld() {
  $("body").innerHTML =
    button("Preview Psionic Storm →", "go(6)", "sp") +
    '<div class="grid"><div class="panel map grass" id="tiles">' +
    Array.from(
      { length: 35 },
      (_, i) => '<button data-i="' + i + '"><canvas width="64" height="64"></canvas></button>',
    ).join("") +
    '</div><div class="panel pad">' +
    select("mode", "Target", ["Single unit", "Terrain", "Adjacent units", "Five-tile cross", "Custom"]) +
    select(
      "overlay",
      "Effect",
      fx.map((a) => a.id),
      "power4",
    ) +
    select("unit", "Unit", unitOptions, attacker) +
    '<div class="row sp"><button class="primary" id="play">▶ Preview</button><label><input id="persistent" type="checkbox" checked> Persistent</label></div></div></div>';
  let chosen = new Set([17]),
    start = performance.now();
  $("play").onclick = () => (start = performance.now());
  $("mode").onchange = () =>
    (chosen = new Set([[17], [17], [16, 18], [10, 16, 17, 18, 24], []][$("mode").selectedIndex]));
  $("tiles")
    .querySelectorAll("button")
    .forEach(
      (el, i) =>
        (el.onclick = () => {
          if ($("mode").value !== "Custom") {
            chosen.clear();
            $("mode").value = "Custom";
          }
          if (chosen.has(i)) chosen.delete(i);
          else chosen.add(i);
        }),
    );
  animate = (now) => {
    const a = media[$("overlay").value],
      u = one($("unit").value),
      ms = now - start;
    $("tiles")
      .querySelectorAll("button")
      .forEach((b, i) => {
        let c = b.firstChild.getContext("2d");
        c.clearRect(0, 0, 64, 64);
        b.classList.toggle("active", chosen.has(i));
        if (!chosen.has(i)) return;
        if ($("mode").value !== "Terrain")
          actor(c, u, "map_" + u.stem, now, 32, 32, 1, false, u.idleMs, "#ed613a", true);
        if ($("persistent").checked || ms < a.cols * (a.frame || 100))
          draw(c, a.id, ms, 32, 32, 1, false, a.frame || 100);
      });
  };
}
function download(name, data, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function decisions() {
  $("body").innerHTML =
    '<section class="panel pad sp"><div class="row"><button class="primary" id="json">Export JSON</button><button id="csv">Export CSV</button><label>Import JSON<input type="file" id="import" accept=".json"></label>' +
    select("status", "Status", ["All", ...statuses]) +
    '</div><div class="list sp" id="reviewed"></div></section>';
  const all = [...sounds, ...fx];
  function list() {
    $("reviewed").innerHTML = all
      .map((a) => [a, reviews[a.id] || { status: "Unreviewed", note: "" }])
      .sort((a, b) => Number(!!reviews[b[0].id]) - Number(!!reviews[a[0].id]))
      .filter(([, r]) => $("status").value === "All" || r.status === $("status").value)
      .map(
        ([a, r]) =>
          '<button class="item" onclick="openAsset(\'' +
          a.id +
          "')\"><span>" +
          a.id +
          "<small>" +
          esc(r.note) +
          "</small></span><b>" +
          r.status +
          "</b></button>",
      )
      .join("");
  }
  $("status").onchange = list;
  list();
  $("json").onclick = () => download("decisions.json", JSON.stringify(reviews, null, 2), "application/json");
  $("csv").onclick = () =>
    download(
      "decisions.csv",
      [
        "Asset,Status,Note",
        ...all.map((a) =>
          [a.id, reviews[a.id]?.status || "Unreviewed", reviews[a.id]?.note || ""]
            .map((s) => '"' + s.replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"')
            .join(","),
        ),
      ].join("\r\n"),
      "text/csv",
    );
  $("import").onchange = async (e) => {
    try {
      const obj = JSON.parse(await e.target.files[0].text());
      for (const [id, r] of Object.entries(obj))
        if (!all.some((a) => a.id === id) || !statuses.includes(r.status) || typeof r.note !== "string")
          throw Error();
      Object.assign(reviews, obj);
      localStorage.setItem("scw-review", JSON.stringify(reviews));
      list();
    } catch {
      alert("Choose a valid review JSON file.");
    }
  };
}
function render(t) {
  animate(t);
  requestAnimationFrame(render);
}
go(location.hash === "#storm" ? 6 : 0);
requestAnimationFrame(render);
function stormReview() {
  $("body").innerHTML = `<div class="grid storm">
    <section class="panel pad">
      <div class="row between"><h2>High Templar</h2><span class="badge" id="tileCount"></span></div>
      <div class="stormStage"><canvas id="stormMap" width="576" height="448" aria-label="Select any tile to cast Psionic Storm"></canvas></div>
      <div class="row between"><span class="sub">Click a tile to move the target</span><span class="sub" id="position"></span></div>
    </section>
    <section class="panel pad">
      <div class="row between"><h2>Playback</h2><span id="phase" class="badge"></span></div>
      <div class="row sp"><button class="primary" id="playStorm">Pause</button><button id="castAgain">Replay</button><label><input type="checkbox" id="repeatStorm" checked> Loop</label></div>
      <div class="two sp">${select(
        "stormSpeed",
        "Speed",
        [
          ["0.25", "¼ speed"],
          ["0.5", "½ speed"],
          ["1", "Native"],
          ["2", "Double"],
        ],
        "1",
      )}
      ${select(
        "stormZoom",
        "Zoom",
        [
          ["32", "1×"],
          ["64", "2×"],
        ],
        "64",
      )}</div>
      <div class="row between sp"><h2>Discharge</h2><span class="sub">12 frames · 80 ms each</span></div>
      <div id="stormFrames" class="sp">${Array.from({ length: 12 }, (_, i) => `<button aria-label="Frame ${i + 1}"><canvas width="48" height="48"></canvas>${i + 1}</button>`).join("")}</div>
      <div class="row sp"><h2>Target</h2><button id="center">Center</button><button id="edge">Edge</button><button id="corner">Corner</button></div>
      <div class="two sp">${select("stormBG", "Background", ["Grass", "Dark", "Light", "Checker"], "Grass")}
      ${select("stormView", "Visibility", ["All visible", "Center fogged", "West fogged"], "All visible")}</div>
      <div class="row sp"><label><input type="checkbox" id="models" checked> Units</label><label><input type="checkbox" id="gridLines" checked> Tile grid</label></div>
    </section>
  </div>`;
  const map = $("stormMap"),
    ctx = map.getContext("2d");
  const parts = [
    ["core", 0, 0, "MARINE"],
    ["north", 0, -1, "ROACH"],
    ["east", 1, 0, "ZEALOT"],
    ["south", 0, 1, "HYDRALISK"],
    ["west", -1, 0, "MARAUDER"],
  ];
  // The stock plains texture encodes palette indices in the red channel.
  // Approximate the summer palette from the native capture on a separate canvas.
  const indices = image("media/plains+0.png"),
    grass = document.createElement("canvas");
  grass.width = grass.height = 16;
  indices.decode().then(() => {
    const surface = grass.getContext("2d");
    surface.drawImage(indices, 0, 0);
    surface.globalCompositeOperation = "lighter";
    surface.fillStyle = "#80dc28";
    surface.fillRect(0, 0, 16, 16);
  });
  let x = 4,
    y = 3,
    elapsed = matchMedia("(prefers-reduced-motion: reduce)").matches ? 480 : 0,
    last = performance.now(),
    playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const buttons = Array.from($("stormFrames").children);
  function playback(on) {
    playing = on;
    last = performance.now();
    $("playStorm").textContent = playing ? "Pause" : "Play";
  }
  function restart() {
    elapsed = 0;
    playback(true);
  }
  function target(a, b) {
    x = a;
    y = b;
    restart();
  }
  $("center").onclick = () => target(4, 3);
  $("edge").onclick = () => target(0, 3);
  $("corner").onclick = () => target(8, 0);
  map.onclick = (event) => {
    const r = map.getBoundingClientRect();
    target(
      Math.min(8, Math.floor(((event.clientX - r.left) * 9) / r.width)),
      Math.min(6, Math.floor(((event.clientY - r.top) * 7) / r.height)),
    );
  };
  $("castAgain").onclick = restart;
  $("playStorm").onclick = () => {
    if (elapsed >= 1280) restart();
    else playback(!playing);
  };
  buttons.forEach((btn, i) => {
    btn.onclick = () => {
      playback(false);
      elapsed = 240 + i * 80;
    };
  });
  const strips = parts.map(([key]) => image(media["sc_storm_" + key].src));
  Promise.all(strips.map((img) => img.decode())).then(() => {
    buttons.forEach((btn, i) => {
      const c = btn.firstChild.getContext("2d");
      parts.forEach(([, dx, dy], j) =>
        c.drawImage(strips[j], i * 64, 0, 64, 64, (dx + 1) * 16, (dy + 1) * 16, 16, 16),
      );
    });
  });
  playback(playing);
  animate = (now) => {
    if (playing) {
      elapsed += Math.max(0, now - last) * Number($("stormSpeed").value);
      if (!$("repeatStorm").checked && elapsed >= 1280) {
        elapsed = 1280;
        playback(false);
      } else elapsed %= 2020;
    }
    last = now;
    const frame = Math.floor((elapsed - 240) / 80),
      size = +$("stormZoom").value;
    const fog = ["", "core", "west"][$("stormView").selectedIndex];
    const bg = $("stormBG").value;
    if (map.width !== 9 * size) {
      map.width = 9 * size;
      map.height = 7 * size;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, map.width, map.height);
    for (let b = 0; b < 7; b++)
      for (let a = 0; a < 9; a++) {
        if (bg === "Grass") {
          ctx.drawImage(grass, a * size, b * size, size, size);
          ctx.fillStyle = "rgba(14,30,38,0.34)";
        } else
          ctx.fillStyle =
            bg === "Light" ? "#ebeefa" : bg === "Checker" ? ((a + b) % 2 ? "#364059" : "#252c3d") : "#101423";
        ctx.fillRect(a * size, b * size, size, size);
        if ($("gridLines").checked) {
          ctx.strokeStyle = "rgba(103,139,164,0.27)";
          ctx.strokeRect(a * size + 0.5, b * size + 0.5, size - 1, size - 1);
        }
      }
    function model(unit, a, b, cast = false) {
      if (!$("models").checked) return;
      const u = one("SC_" + unit),
        gesture = cast && elapsed < 1280;
      actor(
        ctx,
        u,
        "map_" + u.stem + (gesture ? "+cast" : ""),
        elapsed,
        (a + 0.5) * size,
        (b + 0.5) * size,
        size / 64,
        false,
        gesture ? 80 : 200,
        cast ? "#fa4545" : "#4e91ff",
        !gesture,
      );
    }
    model("HIGH_TEMPLAR", x < 3 ? x + 3 : x - 3, y, true);
    model("GHOST", x + 1, y + 1);
    let count = 0;
    for (const [key, dx, dy, unit] of parts) {
      const a = x + dx,
        b = y + dy;
      if (a < 0 || b < 0 || a >= 9 || b >= 7) continue;
      if (fog === key) {
        ctx.fillStyle = "rgba(13,19,30,0.82)";
        ctx.fillRect(a * size, b * size, size, size);
        continue;
      }
      count++;
      model(unit, a, b);
      if (frame >= 0 && frame < 12)
        draw(ctx, "sc_storm_" + key, frame * 80, (a + 0.5) * size, (b + 0.5) * size, size / 64, false, 80);
    }
    $("position").textContent = "Tile (" + (x + 1) + ", " + (y + 1) + ")";
    $("tileCount").textContent = count + " visible tiles";
    $("phase").textContent = frame < 0 ? "Casting" : frame >= 12 ? "Recovery" : "Frame " + (frame + 1) + " / 12";
    buttons.forEach((btn, i) => btn.classList.toggle("active", i === frame));
  };
}
