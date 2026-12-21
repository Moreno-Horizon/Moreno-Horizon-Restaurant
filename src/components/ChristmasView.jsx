import React, { useState, useEffect, useMemo } from "react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  User,
  Key,
  Sparkles,
  CheckCircle,
  ArrowRight,
  UtensilsCrossed,
  Gift,
  Star,
} from "lucide-react";
import {
  CHRISTMAS,
  CHRISTMAS_START,
  getChristmasText,
} from "../christmas";

const SnowflakeLayer = () => {
  const flakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const size = 8 + ((i * 7) % 14);
        return {
          id: i,
          left: `${(i * 3.7 + (i % 5) * 4) % 100}%`,
          fontSize: `${size}px`,
          opacity: 0.25 + ((i * 13) % 55) / 100,
          animationDuration: `${9 + ((i * 5) % 12)}s`,
          animationDelay: `${-((i * 2.3) % 15)}s`,
          "--drift": `${(i % 2 === 0 ? 1 : -1) * (15 + ((i * 9) % 35))}px`,
          char: i % 3 === 0 ? "❄" : i % 3 === 1 ? "✦" : "•",
        };
      }),
    [],
  );

  return (
    <div className="xmas-snow" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="xmas-flake"
          style={{
            left: f.left,
            fontSize: f.fontSize,
            opacity: f.opacity,
            animationDuration: f.animationDuration,
            animationDelay: f.animationDelay,
            "--drift": f["--drift"],
          }}
        >
          {f.char}
        </span>
      ))}
    </div>
  );
};

const getTimeLeft = () => {
  const diff = CHRISTMAS_START.getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    ended: false,
  };
};

const ChristmasView = ({
  t,
  lang,
  setView,
  occupiedSeats,
  submitChristmasBooking,
  todayStr,
}) => {
  const xt = getChristmasText(lang);
  const dir = t.dir || (lang === "ar" ? "rtl" : "ltr");

  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    room: "",
    guests: "2",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // { id, status }

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = Math.max(0, CHRISTMAS.capacity - occupiedSeats);
  const remainingPct = Math.round((remaining / CHRISTMAS.capacity) * 100);
  const requestedGuests = Number(form.guests || 1);
  const isFull = remaining === 0;
  const needsWaitlist = isFull || requestedGuests > remaining;
  const isPastEvent = todayStr > CHRISTMAS.date;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isPastEvent) {
      setError(xt.ended);
      return;
    }
    if (form.name.trim().length < 3) {
      setError(xt.invalidName);
      return;
    }
    if (form.room.length !== 4) {
      setError(xt.invalidRoom);
      return;
    }
    const phoneDigits = (form.phone || "").replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      setError(xt.invalidPhone);
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitChristmasBooking({
        name: form.name.trim(),
        phone: form.phone,
        room: form.room,
        guests: String(requestedGuests),
        status: needsWaitlist ? "waitlist" : "pending",
      });

      if (res?.ok) {
        setResult({ id: res.id, status: res.status });
      } else {
        setError(res?.error || xt.error);
      }
    } catch (err) {
      console.error(err);
      setError(xt.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir={dir}
      className="xmas-scope relative min-h-screen -mx-4 md:-mx-8 -mt-24 pt-28 pb-20 px-4 md:px-8 overflow-hidden text-[#fff7e6]"
      style={{
        background:
          "radial-gradient(ellipse at top, #5c0f18 0%, #3b0a0f 45%, #1c0407 100%)",
      }}
    >
      <SnowflakeLayer />

      {/* Warm golden ambient glows */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[360px] rounded-full blur-[120px] opacity-30"
        style={{ background: "#d4a64a" }}
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full blur-[130px] opacity-20"
        style={{ background: "#c81d25" }}
      />

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Hero Header */}
        <div className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#d4a64a]/40 bg-[#d4a64a]/10 text-[#f7e7a1] text-xs font-black uppercase tracking-[0.25em] mb-6">
            <Sparkles size={14} className="xmas-twinkle" />
            <span>{xt.eyebrow}</span>
            <Sparkles size={14} className="xmas-twinkle" />
          </div>

          <h1 className="text-5xl md:text-7xl font-serif font-bold xmas-gold-text drop-shadow-2xl mb-4 leading-tight">
            {xt.title}
          </h1>

          <p className="text-base md:text-xl text-[#fff7e6]/80 max-w-2xl mx-auto font-medium leading-relaxed">
            {xt.subtitle}
          </p>

          {/* Festive divider */}
          <div className="flex items-center justify-center gap-3 mt-6">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-[#d4a64a]" />
            <Star size={16} className="text-[#f7e7a1] fill-[#f7e7a1] xmas-twinkle" />
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-[#d4a64a]" />
          </div>
        </div>

        {/* Countdown */}
        {!timeLeft.ended && (
          <div className="mb-10 text-center">
            <p className="text-xs font-black uppercase tracking-[0.25em] text-[#f7e7a1]/80 mb-4">
              {xt.countdown}
            </p>
            <div className="grid grid-cols-4 gap-3 md:gap-5 max-w-lg mx-auto">
              {[
                { val: timeLeft.days, label: xt.days },
                { val: timeLeft.hours, label: xt.hours },
                { val: timeLeft.minutes, label: xt.minutes },
                { val: timeLeft.seconds, label: xt.seconds },
              ].map((u) => (
                <div
                  key={u.label}
                  className="rounded-2xl border border-[#d4a64a]/30 bg-black/25 backdrop-blur-md py-4 px-2 shadow-lg"
                >
                  <div className="text-2xl md:text-4xl font-black text-[#f7e7a1] tabular-nums">
                    {String(u.val).padStart(2, "0")}
                  </div>
                  <div className="text-[10px] md:text-xs font-bold text-[#fff7e6]/60 uppercase tracking-wider mt-1">
                    {u.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fixed Event Details Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            { icon: <Calendar size={22} />, label: xt.dateLabel, value: xt.dateValue },
            { icon: <Clock size={22} />, label: xt.timeLabel, value: xt.timeValue },
            { icon: <MapPin size={22} />, label: xt.placeLabel, value: xt.placeValue },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-4 p-5 rounded-2xl border border-[#d4a64a]/25 bg-black/25 backdrop-blur-md"
            >
              <div className="w-12 h-12 rounded-xl bg-[#d4a64a]/15 border border-[#d4a64a]/30 flex items-center justify-center text-[#f7e7a1] shrink-0">
                {item.icon}
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#f7e7a1]/70">
                  {item.label}
                </p>
                <p className="text-base md:text-lg font-black text-[#fff7e6]">
                  {item.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Capacity Bar */}
        <div className="p-6 rounded-3xl border border-[#d4a64a]/30 bg-black/30 backdrop-blur-md mb-8">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-[#f7e7a1] font-bold text-sm">
              <UtensilsCrossed size={18} />
              <span>{xt.menuNote}</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-black text-[#f7e7a1]">
                {remaining}
              </span>
              <span className="text-xs font-bold text-[#fff7e6]/70">
                {xt.seatsLeft} ({xt.of} {CHRISTMAS.capacity})
              </span>
            </div>
          </div>
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{
                width: isFull ? "100%" : `${Math.max(4, remainingPct)}%`,
                background: isFull
                  ? "linear-gradient(90deg, #991b1b, #ef4444)"
                  : "linear-gradient(90deg, #b8862b, #f7e7a1, #d4a64a)",
              }}
            />
          </div>
          {isFull && (
            <p className="text-xs font-black text-red-300 mt-3 uppercase tracking-widest">
              {xt.fullyBooked} — {xt.joinWaitlist}
            </p>
          )}
        </div>

        {/* Main Card: Success or Booking Form */}
        <div className="rounded-[2.2rem] border border-[#d4a64a]/35 bg-black/35 backdrop-blur-xl p-7 md:p-12 shadow-2xl">
          {result ? (
            <div className="text-center py-6 animate-scale-in">
              <div className="w-20 h-20 rounded-full bg-[#d4a64a]/20 border-2 border-[#d4a64a] text-[#f7e7a1] flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={42} />
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold xmas-gold-text mb-3">
                {result.status === "waitlist" ? xt.waitlistTitle : xt.successTitle}
              </h2>
              <p className="text-[#fff7e6]/80 text-base md:text-lg font-medium mb-6 max-w-md mx-auto">
                {result.status === "waitlist" ? xt.waitlistMsg : xt.successMsg}
              </p>
              <div className="inline-block px-6 py-3 rounded-2xl border border-[#d4a64a]/40 bg-[#d4a64a]/10 mb-8">
                <span className="text-xs uppercase tracking-widest text-[#f7e7a1]/70 block mb-1 font-bold">
                  {xt.bookingId}
                </span>
                <span className="text-2xl font-black text-[#f7e7a1] tracking-wider">
                  #MH-{String(result.id).slice(-4)}
                </span>
              </div>
              <div>
                <button
                  onClick={() => setView("home")}
                  className="inline-flex items-center gap-2 px-10 py-4 rounded-full font-black text-[#2b0509] transition-all hover:scale-105 xmas-glow-btn"
                  style={{
                    background: "linear-gradient(110deg, #d4a64a, #f7e7a1, #d4a64a)",
                  }}
                >
                  <span>{xt.backHome}</span>
                  <ArrowRight
                    size={18}
                    className={dir === "rtl" ? "rotate-180" : ""}
                  />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 rounded-2xl bg-red-950/70 border border-red-400/40 text-red-100 font-bold text-sm text-center">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Full Name */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#f7e7a1]/80 flex items-center gap-2">
                    <User size={14} /> {xt.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={xt.fullName}
                    className="xmas-input"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-2 xmas-phone">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#f7e7a1]/80 flex items-center gap-2">
                    <span>{xt.phone}</span>
                  </label>
                  <div dir="ltr">
                    <PhoneInput
                      international
                      defaultCountry="EG"
                      value={form.phone}
                      onChange={(val) => setForm({ ...form, phone: val || "" })}
                      placeholder={xt.phone}
                    />
                  </div>
                </div>

                {/* Room */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#f7e7a1]/80 flex items-center gap-2">
                    <Key size={14} /> {xt.room}
                  </label>
                  <input
                    type="text"
                    required
                    pattern="[0-9]{4}"
                    inputMode="numeric"
                    maxLength={4}
                    value={form.room}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "").slice(0, 4);
                      setForm({ ...form, room: v });
                    }}
                    placeholder="1234"
                    className="xmas-input"
                  />
                </div>

                {/* Guests */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#f7e7a1]/80 flex items-center gap-2">
                    <Users size={14} /> {xt.guests}
                  </label>
                  <select
                    value={form.guests}
                    onChange={(e) => setForm({ ...form, guests: e.target.value })}
                    className="xmas-input"
                  >
                    {Array.from(
                      { length: CHRISTMAS.maxGuestsPerBooking },
                      (_, i) => i + 1,
                    ).map((n) => (
                      <option key={n} value={n}>
                        {n} {xt.guest}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || isPastEvent}
                className="w-full py-5 rounded-full font-black text-lg md:text-xl text-[#2b0509] transition-all flex items-center justify-center gap-3 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed xmas-glow-btn"
                style={{
                  background: "linear-gradient(110deg, #b8862b 0%, #f7e7a1 50%, #d4a64a 100%)",
                }}
              >
                <Gift size={22} />
                <span>
                  {submitting
                    ? xt.reserving
                    : isPastEvent
                      ? xt.ended
                      : needsWaitlist
                        ? xt.joinWaitlist
                        : xt.reserve}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChristmasView;
