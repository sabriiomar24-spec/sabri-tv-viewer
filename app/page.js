
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("الكل");
  const [tab, setTab] = useState("home");
  const [favorites, setFavorites] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);

  async function loadChannels() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("channels")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      setError("تعذر تحميل القنوات. تحقق من اتصال الإنترنت.");
    } else {
      setChannels(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadChannels();

    try {
      const saved = JSON.parse(
        localStorage.getItem("sabri-favorites") || "[]"
      );
      setFavorites(saved);
    } catch {
      setFavorites([]);
    }
  }, []);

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

  function openChannel(channel) {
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

  const categories = useMemo(() => {
    const values = channels
      .map((c) => c.country || c.category || c.group_title)
      .filter(Boolean);

    return ["الكل", ...new Set(values)];
  }, [channels]);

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
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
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
      `}</style>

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

      <section className="hero">
        <small>WELCOME TO SABRI TV</small>
        <h1>عالمك التلفزيوني في مكان واحد</h1>
        <p>اكتشف قنواتك المفضلة واستمتع بالمشاهدة</p>
      </section>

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
      ) : (
        <section className="placeholder-page">
          <div style={{ fontSize: 45 }}>
            {tab === "matches" ? "⚽" : "⚙️"}
          </div>

          <h2>
            {tab === "matches" ? "المباريات" : "الإعدادات"}
          </h2>

          <p>
            {tab === "matches"
              ? "قسم المباريات قيد التجهيز."
              : "إعدادات التطبيق ستتوفر قريباً."}
          </p>
        </section>
      )}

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
    </main>
  );
}
