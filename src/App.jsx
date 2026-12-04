import { useEffect, useMemo, useRef, useState } from "react";

// ====== Edit Here ✏️ (عدّلي هنا) ======
const YEAR = 2027;
const PASSWORD = "1234"; // غيّريه للباسورد بتاعكم (تاريخ أو كلمة بينكم)
const HINT = "تلميح: يوم ما اتعرفنا 💕"; // اكتبي أي تلميح، أو سيبيه فاضي
const TITLE = "سنة جديدة لينا"; // العنوان الكبير
const SINCE = "2024-02-14"; // تاريخ ارتباطكم (YYYY-MM-DD) - بيحسب "بقالنا كام يوم"، سيبيه "" لو مش عايزاه
const COUPLE_PHOTO = ""; // صورتكم الأساسية (رابط أو "/us.jpg" من public) - لو فاضي بيظهر 💑
const NAME = "حبيبي"; // اسم الشخص اللي هتتبعتله
const FROM = "حبيبتك"; // اسمك إنتي (بيظهر "من ... إلى ...")
// الرسالة الكبيرة اللي بتظهر وتتكتب حرف حرف لما الهدية تتفتح (غيّريها براحتك)
const LETTER =
  "كل سنة وإحنا سوا يا أحلى حاجة في حياتي 💕 شكراً إنك كنت جنبي السنة دي كلها، وإنك بتخلي أصعب أيامي أحلى. بتمنى 2027 تكون سنة كلها حب وضحك وأحلام بتتحقق لينا إحنا الاتنين، وأنا متأكدة إن أجمل حاجة فيها هتكون إننا مع بعض 🎉";
// صوركم (بتظهر الأول). src = رابط صورة أو مسار في public (مثلاً "/us1.jpg").
// لو سبتيه "" بيظهر إيموجي مكان الصورة. تقدري تزودي أو تقللي.
const PHOTOS = [
  { src: "", emoji: "📸", caption: "أول مرة" },
  { src: "", emoji: "🥰", caption: "أحلى يوم" },
  { src: "", emoji: "✈️", caption: "مشوارنا" },
  { src: "", emoji: "💍", caption: "لحظة مميزة" },
];
// الـ 3 أمنيات اللي بتتقلب (بتظهر بعد الصور). image = رابط صورة أو مسار في public (مثلاً "/us1.jpg").
// لو سبتيه "" بيظهر الإيموجي بدالها.
const WISHES = [
  { emoji: "💖", title: "أمنيتنا لسنة 2027", text: "تكون سنتنا كلها سعادة وراحة بال", image: "" },
  { emoji: "✈️", title: "أحلامنا سوا", text: "نحقق أحلامنا مع بعض ونسافر ونفرح كتير", image: "" },
  { emoji: "🌙", title: "وعد بينا", text: "نفضل جنب بعض في كل لحظة، حلوة أو صعبة", image: "" },
];
// ======================

// Jingle Bells (لحن تراثي) - [تردد, مدة]
const N = { C: 523, D: 587, E: 659, F: 698, G: 784 };
const MELODY = [
  ["E", 1], ["E", 1], ["E", 2], ["E", 1], ["E", 1], ["E", 2],
  ["E", 1], ["G", 1], ["C", 1.5], ["D", 0.5], ["E", 4],
  ["F", 1], ["F", 1], ["F", 1.5], ["F", 0.5], ["F", 1], ["E", 1], ["E", 1], ["E", 0.5], ["E", 0.5],
  ["E", 1], ["D", 1], ["D", 1], ["E", 1], ["D", 2], ["G", 2],
];

export default function App() {
  const [giftOpen, setGiftOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [input, setInput] = useState("");
  const [wrong, setWrong] = useState(false);
  const ctxRef = useRef(null);
  const timerRef = useRef(null);
  const playingRef = useRef(false);
  const letterRef = useRef(null);

  useEffect(() => {
    if (giftOpen) {
      const t = setTimeout(() => letterRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 150);
      return () => clearTimeout(t);
    }
  }, [giftOpen]);

  useEffect(() => {
    return () => {
      playingRef.current = false;
      clearTimeout(timerRef.current);
    };
  }, []);

  const flakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 6 + Math.random() * 10,
        dur: 6 + Math.random() * 8,
        delay: -Math.random() * 10,
      })),
    []
  );

  const heartLayer = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className="heart"
          style={{
            left: `${Math.random() * 100}%`,
            fontSize: 12 + Math.random() * 20,
            animationDuration: `${8 + Math.random() * 8}s`,
            animationDelay: `${-Math.random() * 12}s`,
          }}
        >
          {i % 3 === 0 ? "💗" : "❤"}
        </span>
      )),
    []
  );

  const playLoop = (i = 0) => {
    if (!playingRef.current) return;
    const ctx = ctxRef.current;
    const [note, beats] = MELODY[i % MELODY.length];
    const dur = beats * 0.28;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = N[note];
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur * 0.95);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
    timerRef.current = setTimeout(() => playLoop(i + 1), dur * 1000);
  };

  const toggleMusic = () => {
    if (playingRef.current) {
      playingRef.current = false;
      clearTimeout(timerRef.current);
      setPlaying(false);
      return;
    }
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    ctxRef.current.resume();
    playingRef.current = true;
    setPlaying(true);
    playLoop();
  };

  const tryUnlock = () => {
    if (input.trim() === PASSWORD) {
      setUnlocked(true);
      if (!playingRef.current) toggleMusic();
    } else {
      setWrong(true);
      setTimeout(() => setWrong(false), 600);
    }
  };

  if (!unlocked) {
    return (
      <div className="ny lock" dir="rtl">
        <style>{css}</style>
        {flakes.map((f) => (
          <span
            key={f.id}
            className="flake"
            style={{
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
            }}
          />
        ))}
        {heartLayer}
        <div className={`lockbox ${wrong ? "shake" : ""}`}>
          <div className="lockicon">🔒</div>
          <h2>مفاجأة رأس السنة لـ {NAME} 🎁</h2>
          <p>اكتب الباسورد عشان تفتح الهدية</p>
          <input
            type="password"
            value={input}
            placeholder="الباسورد"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
            autoFocus
          />
          <button type="button" onClick={tryUnlock}>
            افتح 💝
          </button>
          {wrong && <div className="err">الباسورد غلط، جرّب تاني 🙈</div>}
          {HINT && <small>{HINT}</small>}
        </div>
      </div>
    );
  }

  const lights = [
    [150, 95, "#ff4d6d"], [125, 140, "#ffd60a"], [178, 150, "#ffb3d1"],
    [100, 195, "#ffd60a"], [150, 200, "#ff4d6d"], [200, 195, "#ffb3d1"],
    [75, 255, "#ffb3d1"], [125, 262, "#ff4d6d"], [180, 258, "#ffd60a"], [228, 255, "#ff4d6d"],
  ];

  return (
    <div className="ny" dir="rtl">
      <style>{css}</style>
      <Fireworks />
      {heartLayer}

      {flakes.map((f) => (
        <span
          key={f.id}
          className="flake"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}

      <button type="button" className="music" onClick={toggleMusic}>
        {playing ? "⏸ إيقاف الموسيقى" : "🎵 شغّل الموسيقى"}
      </button>

      <h1 className="title">
        {TITLE} <span className="year">{YEAR}</span>
      </h1>

      <section className="couple-card" aria-label="تفاصيل الارتباط">
        <p className="sub">من {FROM} إلى {NAME} 💞</p>
        <div className="hero">
          {COUPLE_PHOTO ? <img src={COUPLE_PHOTO} alt="" /> : <span>💑</span>}
        </div>
        <Together />
      </section>

      <Countdown />

      <div className="stage">
        <svg className="tree" viewBox="0 0 300 380">
          <polygon
            className="star"
            points="150,12 158,36 184,36 163,51 171,76 150,61 129,76 137,51 116,36 142,36"
            fill="#ffd60a"
          />
          <polygon points="150,50 80,150 220,150" fill="#1f8a4c" />
          <polygon points="150,100 60,215 240,215" fill="#17763f" />
          <polygon points="150,150 40,285 260,285" fill="#0f6333" />
          <rect x="132" y="285" width="36" height="45" fill="#7a4b24" />
          {lights.map(([x, y, c], i) => (
            <circle
              key={i}
              className="bulb"
              cx={x}
              cy={y}
              r="7"
              fill={c}
              style={{ animationDelay: `${i * 0.25}s`, color: c }}
            />
          ))}
        </svg>

        <div className={`gift ${giftOpen ? "open" : ""}`} onClick={() => setGiftOpen(!giftOpen)}>
          <div className="lid"><i /></div>
          <div className="box"><i /></div>
          <small>{giftOpen ? "اضغط تقفلها" : "اضغط افتح الهدية 🎁"}</small>
        </div>
      </div>

      {giftOpen && (
        <div className="letter" ref={letterRef}>
          <div className="seal">💌</div>
          <h3>إلى {NAME} ❤️</h3>
          <p><Typewriter text={LETTER} /></p>
          <div className="sign">— {FROM}</div>
        </div>
      )}

      <h2 className="sec">ذكرياتنا 📸</h2>
      <div className="gallery memories">
        {PHOTOS.map((p, i) => (
          <figure key={i} className="photo" style={{ animationDelay: `${i * 0.15}s` }}>
            {p.src ? <img src={p.src} alt={p.caption} /> : <div className="ph">{p.emoji}</div>}
            <figcaption>{p.caption}</figcaption>
          </figure>
        ))}
      </div>

      <h2 className="sec">أمنياتنا لسنة {YEAR} ✨</h2>
      <div className="gallery">
        {WISHES.map((w, i) => (
          <FlipCard key={i} {...w} delay={i * 0.2} />
        ))}
      </div>
    </div>
  );
}

function FlipCard({ emoji, title, text, image, delay }) {
  const [on, setOn] = useState(false);
  return (
    <div className={`flip ${on ? "on" : ""}`} style={{ animationDelay: `${delay}s` }} onClick={() => setOn(!on)}>
      <div className="flip-in">
        <div className={`face front ${image ? "hasimg" : ""}`}>
          {image ? <img src={image} alt={title} /> : <span className="em">{emoji}</span>}
          <b>{title}</b>
          <small>اضغط عشان تتقلب</small>
        </div>
        <div className="face back">{text}</div>
      </div>
    </div>
  );
}

function Together() {
  if (!SINCE) return null;
  const days = Math.max(0, Math.floor((Date.now() - new Date(SINCE).getTime()) / 86400000));
  return (
    <div className="since">
      بقالنا <b>{days}</b> يوم مع بعض 💞
    </div>
  );
}

function Countdown() {
  const target = new Date(`${YEAR}-01-01T00:00:00`).getTime();
  const [left, setLeft] = useState(target - Date.now());
  useEffect(() => {
    const t = setInterval(() => setLeft(target - Date.now()), 1000);
    return () => clearInterval(t);
  }, [target]);
  if (left <= 0) return <div className="done">🎉 كل سنة وإنتم طيبين! 🎉</div>;
  const s = Math.floor(left / 1000);
  const parts = [
    [Math.floor(s / 86400), "يوم"],
    [Math.floor((s % 86400) / 3600), "ساعة"],
    [Math.floor((s % 3600) / 60), "دقيقة"],
    [s % 60, "ثانية"],
  ];
  return (
    <div className="count">
      {parts.map(([n, l]) => (
        <div key={l} className="cbox">
          <b>{String(n).padStart(2, "0")}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  );
}

function Typewriter({ text }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= text.length) return;
    const t = setTimeout(() => setN(n + 1), 55);
    return () => clearTimeout(t);
  }, [n, text]);
  return <>{text.slice(0, n)}<span className="caret">|</span></>;
}

function Fireworks() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const g = c.getContext("2d");
    let parts = [], raf;
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize();
    const burst = (x, y) => {
      const hue = Math.random() < 0.65 ? 320 + Math.random() * 40 : 35 + Math.random() * 20;
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 4.5;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, hue: hue + Math.random() * 40 });
      }
    };
    const loop = () => {
      g.clearRect(0, 0, c.width, c.height);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.life -= 0.012;
        g.globalAlpha = Math.max(p.life, 0);
        g.fillStyle = `hsl(${p.hue},100%,60%)`;
        g.beginPath(); g.arc(p.x, p.y, 2.2, 0, 7); g.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    const auto = setInterval(() => burst(Math.random() * c.width, Math.random() * c.height * 0.5), 1400);
    const click = (e) => burst(e.clientX, e.clientY);
    window.addEventListener("click", click);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(auto);
      window.removeEventListener("click", click);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} className="fw" />;
}

const css = `
@import url("https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap");
*{box-sizing:border-box}
.ny{min-height:100vh;max-width:100%;overflow:hidden;position:relative;text-align:center;color:#fff;font-family:"Cairo",system-ui,"Segoe UI",Tahoma,sans-serif;
background:radial-gradient(ellipse at top,#7d2058,#2a0f3a 75%);padding:24px 12px 48px}
.flake{position:absolute;top:-20px;background:#ffe3ec;border-radius:50%;opacity:.8;animation:fall linear infinite;pointer-events:none}
@keyframes fall{to{transform:translateY(110vh) translateX(40px)}}
.title{font-size:clamp(2rem,6vw,3.6rem);margin:50px 0 12px;animation:pop 1s ease both;position:relative;z-index:2}
.year{color:#ffd60a;display:inline-block;animation:pulse 2s ease-in-out infinite;text-shadow:0 0 20px #ffd60a}
@keyframes pop{from{opacity:0;transform:scale(.6)}}
@keyframes pulse{50%{transform:scale(1.15)}}
.music{position:absolute;top:16px;left:16px;z-index:5;border:0;border-radius:99px;padding:10px 18px;font-size:1rem;cursor:pointer;background:#ffffff22;color:#fff;backdrop-filter:blur(6px)}
.music:hover{background:#ffffff44}
.couple-card{position:relative;z-index:2;max-width:340px;margin:0 auto 18px;padding:18px 16px;border-radius:22px;background:#ffffff14;border:1px solid #ffb3d144;backdrop-filter:blur(8px);box-shadow:0 10px 28px #00000044}
.sub{margin:0 0 8px;color:#ffd6e0;font-size:1.12rem;font-weight:600}
.hero{width:136px;height:136px;margin:10px auto 12px;border-radius:50%;border:3px solid #ffd27d;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:3.6rem;background:#ffffff18;box-shadow:0 0 26px #ff5c8a77;animation:pulse 3s ease-in-out infinite}
.hero img{width:100%;height:100%;object-fit:cover}
.since{font-size:1.08rem;color:#ffd27d;margin:0;line-height:1.5}
.since b{font-size:1.45rem;font-variant-numeric:tabular-nums}
.stage{display:flex;justify-content:center;align-items:flex-end;gap:40px;flex-wrap:wrap;margin-top:10px;position:relative;z-index:2}
.tree{width:min(300px,80vw);filter:drop-shadow(0 0 25px #1f8a4c88);animation:sway 4s ease-in-out infinite;transform-origin:bottom}
@keyframes sway{50%{transform:rotate(1.5deg)}}
.star{animation:spin 3s ease-in-out infinite;transform-origin:150px 44px;filter:drop-shadow(0 0 10px #ffd60a)}
@keyframes spin{50%{transform:scale(1.25) rotate(15deg)}}
.bulb{animation:twinkle 1.2s ease-in-out infinite;filter:drop-shadow(0 0 6px currentColor)}
@keyframes twinkle{50%{opacity:.25}}
.gift{width:150px;height:170px;position:relative;cursor:pointer;margin-bottom:14px}
.gift small{position:absolute;bottom:-26px;width:100%;opacity:.8}
.box,.lid{position:absolute;left:0;right:0;background:#d6336c}
.box{bottom:0;height:90px;border-radius:0 0 10px 10px}
.lid{bottom:90px;height:30px;left:-8px;right:-8px;border-radius:8px;transition:transform .6s cubic-bezier(.3,1.6,.5,1);transform-origin:left bottom;z-index:2}
.box i,.lid i{position:absolute;left:50%;width:22px;margin-left:-11px;top:0;bottom:0;background:#ffd60a}
.lid::before{content:"🎀";position:absolute;top:-30px;left:50%;transform:translateX(-50%);font-size:2rem}
.gift:not(.open){animation:bounce 1.6s ease-in-out infinite}
@keyframes bounce{50%{transform:translateY(-10px)}}
.gift.open .lid{transform:translateY(-40px) rotate(-35deg)}
.surprise{position:absolute;bottom:90px;left:-70px;right:-70px;min-height:20px;z-index:1;font-size:1rem;line-height:1.6}
.surprise p{margin:0;background:#fff;color:#0a1030;border-radius:12px;padding:10px;animation:rise .8s ease both}
@keyframes rise{from{opacity:0;transform:translateY(40px) scale(.5)}}
.gallery{display:flex;justify-content:center;gap:20px;flex-wrap:wrap;max-width:100%;margin-top:60px;position:relative;z-index:2}
.photo{margin:0;background:#fff;color:#0a1030;padding:10px 10px 6px;border-radius:6px;width:160px;box-shadow:0 8px 24px #0006;animation:pop .8s ease both;transition:transform .3s}
.photo:nth-child(odd){transform:rotate(-3deg)}.photo:nth-child(even){transform:rotate(3deg)}
.photo:hover{transform:scale(1.06) rotate(0)}
.photo img,.ph{width:100%;height:130px;object-fit:cover;display:block;border-radius:3px}
.ph{display:flex;align-items:center;justify-content:center;font-size:3.5rem;background:linear-gradient(135deg,#ffd6e0,#c7e9ff)}
.photo figcaption{padding-top:6px;font-weight:600}
.lock{display:flex;align-items:center;justify-content:center}
.lockbox{position:relative;z-index:2;background:#ffffff14;backdrop-filter:blur(10px);border:1px solid #ffffff33;border-radius:20px;padding:32px 28px;width:min(360px,90vw);display:flex;flex-direction:column;gap:12px;animation:pop .8s ease both}
.lockbox h2{margin:0}.lockbox p{margin:0;opacity:.85}
.lockicon{font-size:3rem;animation:bounce 1.6s ease-in-out infinite}
.lockbox input{padding:12px;border-radius:12px;border:0;font-size:1.1rem;text-align:center;outline:none}
.lockbox button{padding:12px;border:0;border-radius:12px;background:linear-gradient(135deg,#d6336c,#ff8fa3);color:#fff;font-size:1.1rem;cursor:pointer}
.lockbox button:hover{filter:brightness(1.1)}
.err{color:#ffb3c1}
.lockbox small{opacity:.7}
.fw{position:fixed;inset:0;z-index:3;pointer-events:none}
.count{display:grid;grid-template-columns:repeat(4,minmax(64px,88px));justify-content:center;gap:10px;max-width:390px;margin:14px auto 22px;position:relative;z-index:2}
.cbox{background:#ffffff1a;border:1px solid #ffd60a66;border-radius:14px;padding:10px 8px;backdrop-filter:blur(6px)}
.cbox b{display:block;font-size:1.7rem;color:#ffd60a;font-variant-numeric:tabular-nums;line-height:1.2}
.cbox span{font-size:.82rem;opacity:.88}
.done{font-size:1.8rem;margin:10px 0 20px;animation:pulse 1.5s infinite;position:relative;z-index:2}
.caret{animation:twinkle .8s infinite}
.flip{width:200px;height:260px;perspective:800px;cursor:pointer;animation:pop .8s ease both}
.flip-in{position:relative;width:100%;height:100%;transition:transform .7s;transform-style:preserve-3d}
.flip.on .flip-in{transform:rotateY(180deg)}
.flip:hover .flip-in{filter:brightness(1.06)}
.face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:14px;box-shadow:0 8px 24px #0006}
.front{background:linear-gradient(135deg,#d6336c,#ff8fa3 60%,#ffd27d);color:#fff}
.front .em{font-size:3.2rem}.front small{opacity:.8}
.back{background:#fff;color:#0a1030;transform:rotateY(180deg);font-size:1rem;line-height:1.7;text-align:center}
.heart{position:fixed;bottom:-40px;color:#ff5c8a;opacity:.65;animation:floatUp linear infinite;pointer-events:none;z-index:1}
@keyframes floatUp{to{transform:translateY(-115vh) rotate(25deg);opacity:0}}
.letter{position:relative;z-index:2;max-width:620px;margin:50px auto 0;padding:34px 30px 26px;background:linear-gradient(160deg,#fff7f0,#ffe3ec);color:#4a1535;border-radius:20px;box-shadow:0 12px 40px #0007;animation:rise .9s ease both;text-align:center}
.letter h3{margin:6px 0 10px;font-size:1.5rem;color:#d6336c}
.letter p{margin:0;font-size:1.3rem;line-height:2;min-height:6em}
.letter .sign{margin-top:14px;font-weight:700;color:#d6336c;font-size:1.15rem}
.seal{position:absolute;top:-26px;left:50%;transform:translateX(-50%);font-size:2.6rem;animation:pulse 2s infinite}
.sec{position:relative;z-index:2;margin:54px 0 0;font-size:1.6rem;color:#ffd27d}
.memories{margin-top:18px;max-width:100%}
.memories .photo{width:210px}
.memories .photo img,.memories .ph{height:210px}
.front.hasimg{justify-content:flex-end;padding:0 10px 12px;overflow:hidden}
.front.hasimg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:16px}
.front.hasimg::after{content:"";position:absolute;inset:0;border-radius:16px;background:linear-gradient(transparent 45%,#000a)}
.front.hasimg b,.front.hasimg small{position:relative;z-index:1;text-shadow:0 1px 4px #000}
body{overflow-x:hidden}
.shake{animation:shake .5s}
@keyframes shake{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}
@media (max-width:480px){
.ny{padding:16px 8px 36px;overflow-x:hidden}
.title{margin:54px 0 10px;font-size:1.9rem}
.music{top:10px;left:10px;padding:8px 12px;font-size:.85rem}
.couple-card{max-width:310px;padding:14px 12px;border-radius:18px}
.sub{font-size:1.02rem}
.count{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:356px}
.cbox{padding:8px 4px;border-radius:12px}
.cbox b{font-size:1.3rem}
.cbox span{font-size:.75rem}
.stage{flex-direction:column;align-items:center;gap:40px}
.tree{width:min(250px,76vw)}
.gift{margin-bottom:40px}
.gallery{gap:14px;margin-top:40px}
.flip{width:calc(50% - 12px);max-width:180px;height:230px}
.lockbox{padding:24px 18px}
}
@media (min-width:1024px) and (max-width:1200px){
.stage{gap:32px}.tree{width:280px}.gallery{gap:18px}.flip{width:190px;height:250px}.letter{max-width:560px}
}
@media (max-width:480px){
.letter{margin:46px 6px 0;padding:30px 18px 22px}.letter p{font-size:1.15rem}
}
@media (max-width:380px){
.title{font-size:1.6rem}.sub{font-size:.92rem}
.couple-card{max-width:95vw;padding:12px 10px}
.hero{width:116px;height:116px;font-size:3rem;margin:8px auto 10px}
.since{font-size:.98rem}.since b{font-size:1.25rem}
.count{gap:5px;max-width:100%}.cbox{padding:7px 2px}.cbox b{font-size:1.1rem}.cbox span{font-size:.68rem}
.music{font-size:.75rem;padding:6px 10px}
.tree{width:min(220px,70vw)}
.flip{width:100%;max-width:240px;height:240px}
.lockbox{width:92vw;padding:20px 14px}.lockbox h2{font-size:1.15rem}
.ny{padding-left:4px;padding-right:4px}
}
@media (max-width:480px){
.sec{margin-top:40px;font-size:1.35rem}
.memories .photo{width:calc(50% - 12px);padding:8px 8px 4px}
.memories .photo img,.memories .ph{height:150px}
}
@media (max-width:380px){
.memories .photo{width:100%;max-width:240px}
.memories .photo img,.memories .ph{height:200px}
}
`;
