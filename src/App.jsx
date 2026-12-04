import { useEffect, useMemo, useRef, useState } from "react";

// ====== Edit Here ======
const YEAR = 2027;
const PASSWORD = "1234";
const HINT = "Hint: The day our story began 💕";
const NAME = "My Love";
// Message typed letter-by-letter inside the gift box
const LETTER =
  "Happy New Year! Here’s to another year of laughter, warmth, growth, and favorite memories together 🎉✨";
// 3 flip cards
const WISHES = [
  { emoji: "💖", title: "For You", text: "May your year be full of joy and peace of mind" },
  { emoji: "🚀", title: "For Us", text: "Chasing dreams together, traveling, and making memories" },
  { emoji: "🌙", title: "My Promise", text: "Always right beside you in every moment" },
];
// =======================

// Jingle Bells - [frequency, duration]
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

  const flakes = useMemo(
    () =>
      Array.from({ length: 45 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 6 + Math.random() * 10,
        dur: 6 + Math.random() * 8,
        delay: -Math.random() * 10,
      })),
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
      <div className="ny lock" dir="ltr">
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
        <div className={`lockbox ${wrong ? "shake" : ""}`}>
          <div className="lockicon">🔒</div>
          <h2>New Year Surprise for {NAME} 🎁</h2>
          <p>Enter the passcode to open the gift</p>
          <input
            type="password"
            value={input}
            placeholder="Passcode"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
            autoFocus
          />
          <button type="button" onClick={tryUnlock}>
            Unlock 💝
          </button>
          {wrong && <div className="err">Wrong passcode, try again 🙈</div>}
          {HINT && <small>{HINT}</small>}
        </div>
      </div>
    );
  }

  const lights = [
    [150, 95, "#ff4d6d"], [125, 140, "#ffd60a"], [178, 150, "#4cc9f0"],
    [100, 195, "#ffd60a"], [150, 200, "#ff4d6d"], [200, 195, "#4cc9f0"],
    [75, 255, "#4cc9f0"], [125, 262, "#ff4d6d"], [180, 258, "#ffd60a"], [228, 255, "#ff4d6d"],
  ];

  return (
    <div className="ny" dir="ltr">
      <style>{css}</style>
      <Fireworks />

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
        {playing ? "⏸ Pause Music" : "🎵 Play Music"}
      </button>

      <h1 className="title">
        Happy New Year <span className="year">{YEAR}</span>
      </h1>

      <Countdown />

      <div className="stage">
        {/* Tree */}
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

        {/* Gift */}
        <div className={`gift ${giftOpen ? "open" : ""}`} onClick={() => setGiftOpen(!giftOpen)}>
          <div className="surprise">
            {giftOpen && (
              <p>
                <Typewriter text={LETTER} />
              </p>
            )}
          </div>
          <div className="lid">
            <i />
          </div>
          <div className="box">
            <i />
          </div>
          <small>{giftOpen ? "Tap to close" : "Tap to open gift 🎁"}</small>
        </div>
      </div>

      {/* Cards */}
      <div className="gallery">
        {WISHES.map((w, i) => (
          <FlipCard key={i} {...w} delay={i * 0.2} />
        ))}
      </div>
    </div>
  );
}

function FlipCard({ emoji, title, text, delay }) {
  const [on, setOn] = useState(false);
  return (
    <div className={`flip ${on ? "on" : ""}`} style={{ animationDelay: `${delay}s` }} onClick={() => setOn(!on)}>
      <div className="flip-in">
        <div className="face front">
          <span className="em">{emoji}</span>
          <b>{title}</b>
          <small>Tap to flip</small>
        </div>
        <div className="face back">{text}</div>
      </div>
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
  if (left <= 0) return <div className="done">🎉 Happy New Year! 🎉</div>;
  const s = Math.floor(left / 1000);
  const parts = [
    [Math.floor(s / 86400), "Days"],
    [Math.floor((s % 86400) / 3600), "Hours"],
    [Math.floor((s % 3600) / 60), "Minutes"],
    [s % 60, "Seconds"],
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
    setN(0);
  }, [text]);
  useEffect(() => {
    if (n >= text.length) return;
    const t = setTimeout(() => setN(n + 1), 55);
    return () => clearTimeout(t);
  }, [n, text]);
  return (
    <>
      {text.slice(0, n)}
      <span className="caret">|</span>
    </>
  );
}

function Fireworks() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const g = c.getContext("2d");
    let parts = [];
    let raf;
    const resize = () => {
      c.width = innerWidth;
      c.height = innerHeight;
    };
    resize();
    const burst = (x, y) => {
      const hue = Math.random() * 360;
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1 + Math.random() * 4.5;
        parts.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          hue: hue + Math.random() * 40,
        });
      }
    };
    const loop = () => {
      g.clearRect(0, 0, c.width, c.height);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.life -= 0.012;
        g.globalAlpha = Math.max(p.life, 0);
        g.fillStyle = `hsl(${p.hue},100%,60%)`;
        g.beginPath();
        g.arc(p.x, p.y, 2.2, 0, 7);
        g.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    const auto = setInterval(() => burst(Math.random() * c.width, Math.random() * c.height * 0.5), 1400);
    const click = (e) => burst(e.clientX, e.clientY);
    addEventListener("click", click);
    addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(auto);
      removeEventListener("click", click);
      removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} className="fw" />;
}

const css = `
.ny{min-height:100vh;overflow:hidden;position:relative;text-align:center;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
background:radial-gradient(ellipse at top,#1b2a6b,#0a1030 70%);padding:24px 12px 48px}
.flake{position:absolute;top:-20px;background:#fff;border-radius:50%;opacity:.8;animation:fall linear infinite;pointer-events:none}
@keyframes fall{to{transform:translateY(110vh) translateX(40px)}}
.title{font-size:clamp(2rem,6vw,3.6rem);margin:50px 0 10px;animation:pop 1s ease both}
.year{color:#ffd60a;display:inline-block;animation:pulse 2s ease-in-out infinite;text-shadow:0 0 20px #ffd60a}
@keyframes pop{from{opacity:0;transform:scale(.6)}}
@keyframes pulse{50%{transform:scale(1.15)}}
.music{position:absolute;top:16px;right:16px;z-index:5;border:0;border-radius:99px;padding:10px 18px;font-size:1rem;cursor:pointer;background:#ffffff22;color:#fff;backdrop-filter:blur(6px)}
.music:hover{background:#ffffff44}
.stage{display:flex;justify-content:center;align-items:flex-end;gap:40px;flex-wrap:wrap;margin-top:10px;position:relative;z-index:2}
.tree{width:min(300px,80vw);filter:drop-shadow(0 0 25px #1f8a4c88);animation:sway 4s ease-in-out infinite;transform-origin:bottom}
@keyframes sway{50%{transform:rotate(1.5deg)}}
.star{animation:spin 3s ease-in-out infinite;transform-origin:150px 44px;filter:drop-shadow(0 0 10px #ffd60a)}
@keyframes spin{50%{transform:scale(1.25) rotate(15deg)}}
.bulb{animation:twinkle 1.2s ease-in-out infinite;filter:drop-shadow(0 0 6px currentColor)}
@keyframes twinkle{50%{opacity:.25}}
.gift{width:150px;height:170px;position:relative;cursor:pointer;margin-bottom:14px}
.gift small{position:absolute;bottom:-26px;width:100%;opacity:.8}
.box,.lid{position:absolute;left:0;right:0;background:#e63946}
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
.gallery{display:flex;justify-content:center;gap:20px;flex-wrap:wrap;margin-top:60px;position:relative;z-index:2}
.lock{display:flex;align-items:center;justify-content:center}
.lockbox{position:relative;z-index:2;background:#ffffff14;backdrop-filter:blur(10px);border:1px solid #ffffff33;border-radius:20px;padding:32px 28px;width:min(360px,90vw);display:flex;flex-direction:column;gap:12px;animation:pop .8s ease both}
.lockbox h2{margin:0}.lockbox p{margin:0;opacity:.85}
.lockicon{font-size:3rem;animation:bounce 1.6s ease-in-out infinite}
.lockbox input{padding:12px;border-radius:12px;border:0;font-size:1.1rem;text-align:center;outline:none}
.lockbox button{padding:12px;border:0;border-radius:12px;background:#e63946;color:#fff;font-size:1.1rem;cursor:pointer}
.lockbox button:hover{background:#ff4d6d}
.err{color:#ffb3c1}
.lockbox small{opacity:.7}
.fw{position:fixed;inset:0;z-index:3;pointer-events:none}
.count{display:flex;justify-content:center;gap:12px;margin:10px 0 20px;position:relative;z-index:2}
.cbox{background:#ffffff1a;border:1px solid #ffffff33;border-radius:14px;padding:10px 14px;min-width:68px;backdrop-filter:blur(6px)}
.cbox b{display:block;font-size:1.8rem;color:#ffd60a}.cbox span{font-size:.8rem;opacity:.8}
.done{font-size:1.8rem;margin:10px 0 20px;animation:pulse 1.5s infinite;position:relative;z-index:2}
.caret{animation:twinkle .8s infinite}
.flip{width:170px;height:200px;perspective:800px;cursor:pointer;animation:pop .8s ease both}
.flip-in{position:relative;width:100%;height:100%;transition:transform .7s;transform-style:preserve-3d}
.flip.on .flip-in{transform:rotateY(180deg)}
.flip:hover .flip-in{filter:brightness(1.08)}
.face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:14px;box-shadow:0 8px 24px #0006}
.front{background:linear-gradient(135deg,#e63946,#ff8fa3);color:#fff}
.front .em{font-size:3.2rem}.front small{opacity:.8}
.back{background:#fff;color:#0a1030;transform:rotateY(180deg);font-size:1rem;line-height:1.7;text-align:center}
.shake{animation:shake .5s}
@keyframes shake{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}
`;
