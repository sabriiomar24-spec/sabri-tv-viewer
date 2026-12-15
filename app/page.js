
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [channels, setChannels] = useState([]);
  const [matches, setMatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [matchesLoading, setMatchesLoading] = useState(false);

  const [error, setError] = useState("");
  const [matchesError, setMatchesError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("الكل");
  const [tab, setTab] = useState("home");
  const [favorites, setFavorites] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const [showSplash, setShowSplash] = useState(true);
  const [splashExiting, setSplashExiting] = useState(false);

  // تحميل القنوات
  async function loadChannels() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("channels")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      console.error("SABRI CHANNELS ERROR:", error);
      setError("تعذر تحميل القنوات. تحقق من اتصال الإنترنت.");
    } else {
      setChannels(data || []);
    }

    setLoading(false);
  }

  // تحميل المباريات
  async function loadMatches() {
    setMatchesLoading(true);
    setMatchesError("");

    const { data, error } = await supabase
      .from("matches")
      .select("*")
      .order("match_date", { ascending: true })
      .order("match_time", { ascending: true });

    if (error) {
      console.error("SABRI MATCHES ERROR:", error);
      setMatchesError("تعذر تحميل المباريات: " + error.message);
    } else {
      setMatches(data || []);
    }

    setMatchesLoading(false);
  }

  // مراقبة الاتصال بالإنترنت
  useEffect(() => {
    setIsOnline(navigator.onLine);

    function handleOnline() {
      setIsOnline(true);
      loadChannels();
      loadMatches();
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    loadChannels();
    loadMatches();

    try {
      const saved = JSON.parse(
        localStorage.getItem("sabri-favorites") || "[]"
      );
      setFavorites(saved);
    } catch {
      setFavorites([]);
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // توقيت شاشة البداية
  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setSplashExiting(true);
    }, 2200);

    const removeTimer = setTimeout(() => {
      setShowSplash(false);
    }, 2900);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  function retryConnection() {
    if (!navigator.onLine) {
      setIsOnline(false);
      return;
    }

    setIsOnline(true);
    loadChannels();
    loadMatches();
  }

  // المفضلة
  function toggleFavorite(id) {
    setFavorites((old) => {
      const next = old.includes(id)
        ? old.filter((item) => item !== id)
        : [...old, id];

      localStorage.setItem(
        "sabri-favorites",
        JSON.stringify(next)
      );

      return next;
    });
  }

  // تشغيل القناة
  function openChannel(channel) {
    if (!navigator.onLine) {
      setIsOnline(false);
      return;
    }

    const url =
      channel.url || channel.stream_url || channel.link;

    if (!url) {
      alert("رابط هذه القناة غير متوفر");
      return;
    }

    const playerUrl =
      "sabri-player://play?url=" +
      encodeURIComponent(url) +
      "&name=" +
      encodeURIComponent(channel.name || "SABRI TV");

    window.location.href = playerUrl;
  }

  // تشغيل المباراة من خلال القناة المرتبطة بها
  function openMatch(match) {
    const channel = channels.find(
      (item) =>
        Number(item.id) === Number(match.channel_id)
    );

    if (!channel) {
      alert("القناة الناقلة لهذه المباراة غير متوفرة.");
      return;
    }

    openChannel(channel);
  }

  // مشاركة التطبيق
  async function shareApp() {
    const shareData = {
      title: "SABRI TV",
      text: "اكتشف قنواتك المفضلة مع SABRI TV",
      url: "https://sabri-tv-viewer.vercel.app/",
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        alert("تم نسخ رابط التطبيق!");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        alert("تعذرت مشاركة الرابط.");
      }
    }
  }

  // التصنيفات
  const categories = useMemo(() => {
    const values = channels
      .map((c) => c.country || c.category || c.group_title)
      .filter(Boolean);

    return ["الكل", ...new Set(values)];
  }, [channels]);

  // القنوات الظاهرة
  const visibleChannels = channels.filter((channel) => {
    const name = (channel.name || "").toLowerCase();
    const query = search.toLowerCase();
    const matchesSearch = name.includes(query);

    const group =
      channel.country || channel.category || channel.group_title;

    const matchesCategory =
      category === "الكل" || group === category;

    const matchesTab =
      tab !== "favorites" || favorites.includes(channel.id);

    return matchesSearch && matchesCategory && matchesTab;
  });

  return (
    <main className="app">

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #080d18;
          color: white;
          font-family: Arial, sans-serif;
        }

        button,
        input {
          font: inherit;
        }

        button {
          cursor: pointer;
        }

        .app {
          min-height: 100vh;
          padding-bottom: 90px;
          background:
            radial-gradient(
              ellipse at top right,
              #123a39 0%,
              transparent 38%
            ),
            #080d18;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 18px;
          border-bottom: 1px solid #ffffff12;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .brand-icon {
          width: 43px;
          height: 43px;
          border-radius: 13px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #19d6a2, #087e91);
          color: #041610;
          font-size: 23px;
          font-weight: 900;
        }

        .brand-name {
          font-size: 22px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .brand-name span {
          color: #18d6a2;
        }

        .live {
          color: #18d6a2;
          background: #18d6a218;
          border: 1px solid #18d6a244;
          border-radius: 30px;
          padding: 7px 12px;
          font-size: 12px;
        }

        .menu-button {
          background: transparent;
          border: 0;
          color: white;
          font-size: 27px;
          padding: 5px 8px;
        }

        .menu-overlay {
          position: fixed;
          inset: 0;
          background: #000a;
          z-index: 20;
        }

        .side-menu {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 285px;
          max-width: 85%;
          background: #111d2d;
          z-index: 21;
          padding: 25px 18px;
          box-shadow: -10px 0 35px #0008;
          overflow-y: auto;
          animation: menuSlide 0.2s ease-out;
        }

        @keyframes menuSlide {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }

        .menu-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .menu-heading strong {
          font-size: 21px;
        }

        .menu-heading strong span {
          color: #19d6a2;
        }

        .menu-close {
          background: transparent;
          border: 0;
          color: white;
          font-size: 25px;
        }

        .menu-caption {
          color: #8d9daf;
          font-size: 12px;
          margin-bottom: 10px;
        }

        .menu-link {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 15px 10px;
          color: white;
          text-decoration: none;
          border: 0;
          border-bottom: 1px solid #ffffff12;
          background: transparent;
          width: 100%;
          text-align: right;
          font-size: 15px;
        }

        .menu-icon {
          font-size: 21px;
          width: 28px;
          text-align: center;
        }

        .menu-footer {
          color: #718198;
          font-size: 11px;
          text-align: center;
          margin-top: 35px;
        }

        .hero {
          margin: 20px 16px;
          padding: 25px 20px;
          border-radius: 22px;
          background: linear-gradient(115deg, #123d3b, #14253b 75%);
          border: 1px solid #ffffff15;
          position: relative;
          overflow: hidden;
        }

        .hero:after {
          content: "▶";
          position: absolute;
          left: 22px;
          top: 20px;
          font-size: 65px;
          color: #ffffff12;
        }

        .hero small {
          color: #20dfad;
          font-weight: bold;
        }

        .hero h1 {
          font-size: 25px;
          margin: 12px 0 8px;
        }

        .hero p {
          color: #bdcbd2;
          font-size: 13px;
          margin: 0;
        }

        .search {
          margin: 0 16px 22px;
          display: flex;
          align-items: center;
          background: #151f30;
          border: 1px solid #28364a;
          border-radius: 14px;
          padding: 0 15px;
        }

        .search input {
          width: 100%;
          background: transparent;
          border: 0;
          outline: none;
          color: white;
          padding: 15px 10px;
          direction: rtl;
        }

        .search input::placeholder {
          color: #8190a4;
        }

        .section-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 0 17px 14px;
        }

        .section-head h2 {
          font-size: 18px;
          margin: 0;
        }

        .count {
          color: #19d6a2;
          font-size: 12px;
        }

        .categories {
          display: flex;
          gap: 9px;
          overflow-x: auto;
          padding: 0 16px 18px;
          scrollbar-width: none;
        }

        .categories::-webkit-scrollbar {
          display: none;
        }

        .category {
          white-space: nowrap;
          border: 1px solid #29374b;
          background: #151f30;
          color: #b9c5d3;
          border-radius: 30px;
          padding: 9px 16px;
          font-size: 13px;
        }

        .category.active {
          background: #18c99a;
          border-color: #18c99a;
          color: #061a15;
          font-weight: bold;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          padding: 0 15px;
        }

        .channel {
          position: relative;
          min-width: 0;
          min-height: 145px;
          padding: 15px 7px 12px;
          border-radius: 17px;
          border: 1px solid #26364b;
          background: linear-gradient(145deg, #19263a, #101a2a);
          color: white;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .channel:active {
          transform: scale(.97);
        }

        .logo {
          width: 65px;
          height: 65px;
          object-fit: contain;
          border-radius: 12px;
        }

        .logo-placeholder {
          width: 65px;
          height: 65px;
          border-radius: 15px;
          display: grid;
          place-items: center;
          background: #23364b;
          font-size: 31px;
        }

        .channel-name {
          font-size: 12px;
          font-weight: bold;
          text-align: center;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .play-label {
          color: #19d6a2;
          font-size: 10px;
        }

        .heart {
          position: absolute;
          top: 7px;
          right: 8px;
          border: 0;
          background: transparent;
          color: #8190a4;
          font-size: 17px;
          padding: 3px;
          z-index: 2;
        }

        .heart.selected {
          color: #ff6584;
        }

        .message {
          text-align: center;
          padding: 45px 15px;
          color: #aab8c8;
          grid-column: 1 / -1;
        }

        .retry {
          margin-top: 12px;
          padding: 10px 20px;
          border: 0;
          border-radius: 10px;
          background: #18c99a;
          color: #061a15;
        }

        .bottom {
          position: fixed;
          z-index: 5;
          bottom: 0;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-around;
          padding: 12px 5px calc(12px + env(safe-area-inset-bottom));
          background: #101a29f5;
          border-top: 1px solid #29364a;
          backdrop-filter: blur(15px);
        }

        .nav {
          border: 0;
          background: transparent;
          color: #8291a5;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          font-size: 10px;
          min-width: 58px;
        }

        .nav span:first-child {
          font-size: 21px;
        }

        .nav.active {
          color: #19d6a2;
        }

        .placeholder-page {
          margin: 25px 16px;
          padding: 45px 20px;
          text-align: center;
          border-radius: 20px;
          background: #151f30;
          color: #b8c5d3;
        }

        /* تصميم المباريات */

        .matches-list {
          padding: 0 15px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .match-card {
          background: linear-gradient(145deg, #19263a, #101a2a);
          border: 1px solid #26364b;
          border-radius: 18px;
          padding: 16px;
        }

        .match-competition {
          text-align: center;
          color: #19d6a2;
          font-size: 13px;
          font-weight: bold;
          margin-bottom: 15px;
        }

        .match-teams {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          gap: 8px;
        }

        .match-team {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 9px;
          min-width: 0;
        }

        .match-team img,
        .match-team-placeholder {
          width: 65px;
          height: 65px;
          object-fit: contain;
          border-radius: 12px;
        }

        .match-team-placeholder {
          display: grid;
          place-items: center;
          background: #23364b;
          font-size: 28px;
        }

        .match-team strong {
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .match-vs {
          color: #19d6a2;
          font-size: 19px;
          font-weight: 900;
        }

        .match-details {
          text-align: center;
          color: #aab8c8;
          font-size: 12px;
          margin: 16px 0;
          line-height: 1.9;
        }

        .match-channel {
          text-align: center;
          color: #19d6a2;
          font-size: 13px;
          margin-bottom: 12px;
        }

        .match-watch {
          width: 100%;
          border: 0;
          border-radius: 12px;
          padding: 12px;
          background: #18c99a;
          color: #061a15;
          font-weight: bold;
          font-size: 14px;
        }

        .match-empty {
          text-align: center;
          padding: 45px 15px;
          color: #aab8c8;
        }

        /* نافذة عدم الاتصال بالإنترنت */

        .offline-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(2, 7, 17, 0.88);
          backdrop-filter: blur(9px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          animation: offlineFade 0.25s ease;
        }

        @keyframes offlineFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .offline-modal {
          width: 100%;
          max-width: 440px;
          background: linear-gradient(150deg, #132541, #081426 75%);
          border: 1px solid #18d6a2;
          border-radius: 27px;
          padding: 30px 22px 25px;
          text-align: center;
          box-shadow: 0 0 40px #00d6a222;
          position: relative;
          overflow: hidden;
        }

        .offline-modal::before {
          content: "";
          position: absolute;
          width: 230px;
          height: 230px;
          background: #0bd5a015;
          border-radius: 50%;
          top: -140px;
          left: -90px;
          pointer-events: none;
        }

        .offline-symbol {
          width: 118px;
          height: 118px;
          border-radius: 50%;
          border: 3px solid #12c9db;
          background: #0b1c35;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 23px;
          position: relative;
          box-shadow: 0 0 25px #08c9e633;
        }

        .offline-symbol span {
          font-size: 61px;
          line-height: 1;
        }

        .offline-cross {
          position: absolute;
          width: 90px;
          height: 5px;
          border-radius: 10px;
          background: #ff475e;
          transform: rotate(-45deg);
          box-shadow: 0 0 10px #ff475e88;
        }

        .offline-tv {
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 3px;
          color: #19d6a2;
          margin-bottom: 15px;
        }

        .offline-title {
          color: #ffffff;
          font-size: 25px;
          font-weight: 900;
          margin: 0 0 18px;
          line-height: 1.5;
        }

        .offline-title span {
          color: #19d6a2;
        }

        .offline-text {
          color: #d1dbea;
          font-size: 16px;
          line-height: 1.9;
          margin: 0 0 23px;
        }

        .offline-retry {
          width: 100%;
          border: 0;
          border-radius: 50px;
          padding: 16px 15px;
          background: linear-gradient(100deg, #08d5ad, #13e6b4);
          color: #05251e;
          font-size: 17px;
          font-weight: 900;
          box-shadow: 0 7px 24px #00d6a033;
        }

        .offline-retry:active {
          transform: scale(.98);
        }

        .offline-footer {
          color: #8d9eb5;
          font-size: 11px;
          letter-spacing: 5px;
          margin-top: 23px;
          font-weight: bold;
        }

        @media (max-width: 360px) {
          .offline-modal {
            padding: 25px 17px 22px;
          }

          .offline-title {
            font-size: 22px;
          }

          .offline-text {
            font-size: 14px;
          }
        }

        @media (min-width: 650px) {
          .app {
            max-width: 900px;
            margin: auto;
          }

          .grid {
            grid-template-columns: repeat(5, minmax(0, 1fr));
          }

          .hero {
            padding: 35px;
          }
        }

        /* شاشة بداية SABRI TV */

        .splash-screen {
          position: fixed;
          inset: 0;
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000;
          opacity: 1;
          visibility: visible;
          transition:
            opacity 0.7s ease,
            visibility 0.7s ease;
        }

        .splash-screen.is-exiting {
          opacity: 0;
          visibility: hidden;
        }

        .splash-logo {
          width: 230px;
          height: 230px;
          max-width: 65vw;
          max-height: 65vw;
          object-fit: contain;
          opacity: 0;
          transform: scale(0.82);
          animation:
            splashLogoIn 0.9s ease-out forwards,
            splashGlow 1.7s ease-in-out 0.9s infinite alternate;
        }

        @keyframes splashLogoIn {
          0% {
            opacity: 0;
            transform: scale(0.82);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes splashGlow {
          from {
            filter:
              drop-shadow(0 0 8px #087bff)
              drop-shadow(0 0 15px #00d9ff);
          }
          to {
            filter:
              drop-shadow(0 0 22px #087bff)
              drop-shadow(0 0 38px #00d9ff);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .splash-logo {
            animation: none;
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      {/* الشريط العلوي */}

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div className="brand-name">
            SABRI <span>TV</span>
          </div>
        </div>

        <button
          className="menu-button"
          onClick={() => setMenuOpen(true)}
          aria-label="فتح القائمة"
        >
          ☰
        </button>
      </header>

      {/* القائمة الجانبية */}

      {menuOpen && (
        <>
          <div
            className="menu-overlay"
            onClick={() => setMenuOpen(false)}
          />

          <aside className="side-menu">
            <div className="menu-heading">
              <strong>
                SABRI <span>TV</span>
              </strong>

              <button
                className="menu-close"
                onClick={() => setMenuOpen(false)}
                aria-label="إغلاق القائمة"
              >
                ✕
              </button>
            </div>

            <p className="menu-caption">
              تواصل معنا وتابعنا
            </p>

            <a
              className="menu-link"
              href="mailto:sabriiomar24@gmail.com"
              onClick={() => setMenuOpen(false)}
            >
              <span className="menu-icon">✉️</span>
              Contact Us
            </a>

            <a
              className="menu-link"
              href="https://www.facebook.com/omar.sabri.525975"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              <span className="menu-icon">📘</span>
              Facebook
            </a>

            <a
              className="menu-link"
              href="https://www.instagram.com/sabri_.omar?hvrq=cGdrazlsdjlkN2t1"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              <span className="menu-icon">📸</span>
              Instagram
            </a>

            <a
              className="menu-link"
              href="https://youtube.com/@rihlla?si=LuMXTE3d3uCXcECvv"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              <span className="menu-icon">▶️</span>
              YouTube
            </a>

            <a
              className="menu-link"
              href="https://x.com/AlrqmyAlsh35864"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              <span className="menu-icon">𝕏</span>
              X
            </a>

            <button
              className="menu-link"
              onClick={() => {
                setMenuOpen(false);
                shareApp();
              }}
            >
              <span className="menu-icon">🔗</span>
              Share App
            </button>

            <a
              className="menu-link"
              href="/privacy"
              onClick={() => setMenuOpen(false)}
            >
              <span className="menu-icon">🛡️</span>
              Privacy Policy
            </a>

            <p className="menu-footer">
              SABRI TV © 2026
            </p>
          </aside>
        </>
      )}

      {/* الواجهة الرئيسية */}

      <section className="hero">
        <small>WELCOME TO SABRI TV</small>
        <h1>عالمك التلفزيوني في مكان واحد</h1>
        <p>اكتشف قنواتك المفضلة واستمتع بالمشاهدة</p>
      </section>

      {/* القنوات والمباريات */}

      {tab === "home" || tab === "favorites" ? (
        <>
          <div className="search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن قناة..."
            />
          </div>

          <div className="section-head">
            <h2>
              {tab === "favorites"
                ? "قنواتي المفضلة"
                : "القنوات التلفزيونية"}
            </h2>

            <span className="count">
              {visibleChannels.length} قناة
            </span>
          </div>

          {tab === "home" && (
            <div className="categories">
              {categories.map((item) => (
                <button
                  key={item}
                  className={`category ${
                    category === item ? "active" : ""
                  }`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          )}

          <section className="grid">
            {loading && (
              <div className="message">
                جارٍ تحميل القنوات...
              </div>
            )}

            {!loading && error && (
              <div className="message">
                {error}
                <br />
                <button
                  className="retry"
                  onClick={loadChannels}
                >
                  إعادة المحاولة
                </button>
              </div>
            )}

            {!loading && !error && visibleChannels.length === 0 && (
              <div className="message">
                {tab === "favorites"
                  ? "لم تضف أي قناة إلى المفضلة بعد."
                  : "لا توجد قنوات مطابقة حالياً."}
              </div>
            )}

            {!loading &&
              !error &&
              visibleChannels.map((channel) => (
                <div className="channel" key={channel.id}>
                  <button
                    className={`heart ${
                      favorites.includes(channel.id)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => toggleFavorite(channel.id)}
                    aria-label="إضافة إلى المفضلة"
                  >
                    {favorites.includes(channel.id) ? "♥" : "♡"}
                  </button>

                  <button
                    className="channel"
                    style={{
                      border: 0,
                      background: "transparent",
                      padding: 0,
                      minHeight: "auto",
                      width: "100%",
                    }}
                    onClick={() => openChannel(channel)}
                  >
                    {channel.logo || channel.logo_url ? (
                      <img
                        className="logo"
                        src={channel.logo || channel.logo_url}
                        alt={channel.name || "Channel"}
                      />
                    ) : (
                      <div className="logo-placeholder">
                        📺
                      </div>
                    )}

                    <span className="channel-name">
                      {channel.name}
                    </span>

                    <span className="play-label">
                      ▶ مشاهدة الآن
                    </span>
                  </button>
                </div>
              ))}
          </section>
        </>
      ) : tab === "matches" ? (
        <>
          <div className="section-head" style={{ marginTop: 25 }}>
            <h2>⚽ المباريات</h2>

            <span className="count">
              {matches.length} مباراة
            </span>
          </div>

          {matchesLoading ? (
            <div className="match-empty">
              جارٍ تحميل المباريات...
            </div>
          ) : matchesError ? (
            <div className="match-empty">
              {matchesError}
              <br />
              <button
                className="retry"
                onClick={loadMatches}
              >
                إعادة المحاولة
              </button>
            </div>
          ) : matches.length === 0 ? (
            <div className="match-empty">
              لا توجد مباريات حالياً.
            </div>
          ) : (
            <section className="matches-list">
              {matches.map((match) => {
                const channel = channels.find(
                  (item) =>
                    Number(item.id) === Number(match.channel_id)
                );

                return (
                  <article
                    className="match-card"
                    key={match.id}
                  >
                    <div className="match-competition">
                      {match.competition || "مباراة"}
                    </div>

                    <div className="match-teams">
                      <div className="match-team">
                        {match.team1_logo ? (
                          <img
                            src={match.team1_logo}
                            alt={match.team1_name}
                          />
                        ) : (
                          <div className="match-team-placeholder">
                            ⚽
                          </div>
                        )}

                        <strong>{match.team1_name}</strong>
                      </div>

                      <div className="match-vs">
                        VS
                      </div>

                      <div className="match-team">
                        {match.team2_logo ? (
                          <img
                            src={match.team2_logo}
                            alt={match.team2_name}
                          />
                        ) : (
                          <div className="match-team-placeholder">
                            ⚽
                          </div>
                        )}

                        <strong>{match.team2_name}</strong>
                      </div>
                    </div>

                    <div className="match-details">
                      📅 {match.match_date}
                      <br />
                      🕒 {match.match_time?.slice(0, 5)}
                    </div>

                    <div className="match-channel">
                      📺 القناة الناقلة:{" "}
                      {channel?.name || "غير متوفرة"}
                    </div>

                    <button
                      className="match-watch"
                      onClick={() => openMatch(match)}
                    >
                      ▶ مشاهدة المباراة
                    </button>
                  </article>
                );
              })}
            </section>
          )}
        </>
      ) : (
        <section className="placeholder-page">
          <div style={{ fontSize: 45 }}>
            ⚙️
          </div>

          <h2>الإعدادات</h2>

          <p>
            إعدادات التطبيق ستتوفر قريباً.
          </p>
        </section>
      )}

      {/* شريط التنقل السفلي */}

      <nav className="bottom">
        <button
          className={`nav ${tab === "home" ? "active" : ""}`}
          onClick={() => {
            setTab("home");
            setCategory("الكل");
          }}
        >
          <span>⌂</span>
          <span>الرئيسية</span>
        </button>

        <button
          className={`nav ${tab === "matches" ? "active" : ""}`}
          onClick={() => setTab("matches")}
        >
          <span>⚽</span>
          <span>المباريات</span>
        </button>

        <button
          className={`nav ${tab === "favorites" ? "active" : ""}`}
          onClick={() => setTab("favorites")}
        >
          <span>♥</span>
          <span>المفضلة</span>
        </button>

        <button
          className={`nav ${tab === "settings" ? "active" : ""}`}
          onClick={() => setTab("settings")}
        >
          <span>⚙</span>
          <span>الإعدادات</span>
        </button>
      </nav>

      {/* نافذة عدم الاتصال بالإنترنت */}

      {!isOnline && (
        <div className="offline-overlay">
          <div
            className="offline-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="offline-title"
          >
            <div className="offline-symbol">
              <span>📶</span>
              <div className="offline-cross" />
            </div>

            <div className="offline-tv">
              SABRI TV
            </div>

            <h2
              className="offline-title"
              id="offline-title"
            >
              لا يوجد اتصال <span>بالإنترنت</span>
            </h2>

            <p className="offline-text">
              شكراً على محاولتك الوصول إلى SABRI TV،
              يسعدنا وجودك معنا!
              <br />
              ولكن يبدو أنك غير متصل بالإنترنت حالياً.
              <br />
              يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.
            </p>

            <button
              className="offline-retry"
              onClick={retryConnection}
            >
              ↻ إعادة المحاولة
            </button>

            <div className="offline-footer">
              S A B R I&nbsp; T V
            </div>
          </div>
        </div>
      )}

      {/* شاشة بداية SABRI TV */}

      {showSplash && (
        <div
          className={`splash-screen ${
            splashExiting ? "is-exiting" : ""
          }`}
        >
          <img
            src="/logo.jpg"
            alt="SABRI TV"
            className="splash-logo"
          />
        </div>
      )}

    </main>
  );
}
