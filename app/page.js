
"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [channels, setChannels] = useState([]);
  const [matches, setMatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [channelsLoadingMore, setChannelsLoadingMore] = useState(false);
  const [matchesLoading, setMatchesLoading] = useState(false);

  const [error, setError] = useState("");
  const [matchesError, setMatchesError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("__all__");
  const [tab, setTab] = useState("home");
  const [favorites, setFavorites] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  const [theme, setTheme] = useState("dark");
  const [language, setLanguage] = useState("ar");
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  const channelsRequest = useRef(0);
  const matchesRequest = useRef(0);
  const matchesLoaded = useRef(false);

  const isArabic = language === "ar";

  const t = {
    home: isArabic ? "الرئيسية" : "Home",
    matches: isArabic ? "المباريات" : "Matches",
    favorites: isArabic ? "المفضلة" : "Favorites",
    settings: isArabic ? "الإعدادات" : "Settings",
    all: isArabic ? "الكل" : "All",
    channels: isArabic ? "القنوات التلفزيونية" : "TV Channels",
    myFavorites: isArabic ? "قنواتي المفضلة" : "My Favorites",
    search: isArabic ? "ابحث عن قناة..." : "Search channels...",
    loading: isArabic ? "جارٍ تحميل القنوات..." : "Loading channels...",
    loadingMore: isArabic ? "جارٍ تحميل المزيد من القنوات..." : "Loading more channels...",
    retry: isArabic ? "إعادة المحاولة" : "Try Again",
    noChannels: isArabic ? "لا توجد قنوات مطابقة حالياً." : "No matching channels found.",
    noFavorites: isArabic ? "لم تضف أي قناة إلى المفضلة بعد." : "You haven't added any favorites yet.",
    watchNow: isArabic ? "مشاهدة الآن" : "Watch Now",
    watchMatch: isArabic ? "مشاهدة المباراة" : "Watch Match",
    refresh: isArabic ? "تحديث المباريات" : "Refresh Matches",
    updating: isArabic ? "جارٍ التحديث..." : "Updating...",
    loadingMatches: isArabic ? "جارٍ تحميل المباريات..." : "Loading matches...",
    noMatches: isArabic ? "لا توجد مباريات حالياً." : "No matches available.",
    competition: isArabic ? "مباراة" : "Match",
    channel: isArabic ? "القناة الناقلة:" : "Broadcast channel:",
    unavailable: isArabic ? "غير متوفرة" : "Unavailable",
    appearance: isArabic ? "المظهر" : "Appearance",
    dark: isArabic ? "ليلي" : "Dark",
    light: isArabic ? "نهاري" : "Light",
    language: isArabic ? "اللغة" : "Language",
    about: isArabic ? "حول التطبيق" : "About the App",
    description: isArabic
      ? "SABRI TV وجهتك لمشاهدة القنوات التلفزيونية والاستمتاع بالمباريات في مكان واحد، بتصميم بسيط وسهل الاستخدام."
      : "SABRI TV is your destination for watching TV channels and enjoying matches in one place, with a simple and easy-to-use design.",
    welcome: isArabic ? "مرحباً بك في SABRI TV" : "WELCOME TO SABRI TV",
    heroTitle: isArabic ? "عالمك التلفزيوني في مكان واحد" : "Your TV World in One Place",
    heroText: isArabic ? "اكتشف قنواتك المفضلة واستمتع بالمشاهدة" : "Discover your favorite channels and enjoy watching.",
    menuCaption: isArabic ? "تواصل معنا وتابعنا" : "Connect with us",
    contact: "Contact Us",
    privacy: "Privacy Policy",
    share: isArabic ? "مشاركة التطبيق" : "Share App",
    copied: isArabic ? "تم نسخ رابط التطبيق!" : "App link copied!",
    shareError: isArabic ? "تعذرت مشاركة الرابط." : "Unable to share the link.",
    noInternet: isArabic ? "لا يوجد اتصال بالإنترنت" : "No Internet Connection",
    offlineText: isArabic
      ? "يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى."
      : "Please check your internet connection and try again.",
    retryConnection: isArabic ? "إعادة المحاولة" : "Try Again",
    channelUnavailable: isArabic ? "رابط هذه القناة غير متوفر" : "Channel link is unavailable",
    matchChannelUnavailable: isArabic ? "القناة الناقلة لهذه المباراة غير متوفرة." : "The broadcast channel is unavailable.",
    copyright: "© 2027 SABRI TV",
    madeIn: "MADE IN: TASGUINT OUNEINE",
  };

  // تحميل الإعدادات المحفوظة
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("sabri-theme");
      const savedLanguage = localStorage.getItem("sabri-language");

      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
      }

      if (savedLanguage === "ar" || savedLanguage === "en") {
        setLanguage(savedLanguage);
      }

      const savedFavorites = JSON.parse(
        localStorage.getItem("sabri-favorites") || "[]"
      );

      setFavorites(Array.isArray(savedFavorites) ? savedFavorites : []);
    } catch {
      setFavorites([]);
    }

    setPreferencesLoaded(true);
  }, []);

  // تحميل القنوات على دفعات
  const loadChannels = useCallback(async () => {
    const requestId = ++channelsRequest.current;
    const pageSize = 60;

    setError("");

    if (channelsRequest.current === requestId && channels.length === 0) {
      setLoading(true);
    }

    setChannelsLoadingMore(false);

    let offset = 0;
    let firstPage = true;

    try {
      while (true) {
        const { data, error } = await supabase
          .from("channels")
          .select("*")
          .order("name", { ascending: true })
          .range(offset, offset + pageSize - 1);

        if (requestId !== channelsRequest.current) return;

        if (error) {
          throw error;
        }

        const batch = data || [];

        if (firstPage) {
          setChannels(batch);
          setLoading(false);
          firstPage = false;
        } else if (batch.length > 0) {
          setChannels((previous) => [...previous, ...batch]);
        }

        if (batch.length < pageSize) {
          break;
        }

        setChannelsLoadingMore(true);
        offset += pageSize;
      }
    } catch (err) {
      if (requestId !== channelsRequest.current) return;

      console.error("SABRI CHANNELS ERROR:", err);
      setError(err.message || "Unable to load channels.");
    } finally {
      if (requestId === channelsRequest.current) {
        setLoading(false);
        setChannelsLoadingMore(false);
      }
    }
  }, [channels.length]);

  // تحميل المباريات عند الحاجة فقط
  const loadMatches = useCallback(async (forceRefresh = false) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setMatchesError(
        language === "ar"
          ? "لا يوجد اتصال بالإنترنت."
          : "No internet connection."
      );
      return;
    }

    if (matchesLoaded.current && !forceRefresh) {
      return;
    }

    const requestId = ++matchesRequest.current;

    setMatchesLoading(true);
    setMatchesError("");

    const { data, error } = await supabase
      .from("matches")
      .select(`
        id,
        team1_name,
        team1_logo,
        team2_name,
        team2_logo,
        competition,
        match_date,
        match_time,
        channel_id
      `)
      .order("match_date", { ascending: true })
      .order("match_time", { ascending: true });

    if (requestId !== matchesRequest.current) return;

    console.log("SABRI MATCHES DATA:", data);
    console.log("SABRI MATCHES ERROR:", error);

    if (error) {
      setMatches([]);
      matchesLoaded.current = false;
      setMatchesError(
        "Unable to load matches: " +
        error.message +
        (error.code ? " (Code: " + error.code + ")" : "")
      );
    } else {
      setMatches(data || []);
      matchesLoaded.current = true;
      setMatchesError("");
    }

    setMatchesLoading(false);
  }, [language]);

  // تحميل القنوات فقط عند فتح الموقع
  useEffect(() => {
    loadChannels();

    setIsOnline(navigator.onLine);

    function handleOnline() {
      setIsOnline(true);
      loadChannels();

      if (tab === "matches") {
        loadMatches(true);
      }
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      channelsRequest.current++;
      matchesRequest.current++;

      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [loadChannels]);

  // تحميل المباريات عند فتح قسمها
  useEffect(() => {
    if (tab === "matches") {
      loadMatches();
    }
  }, [tab, loadMatches]);

  function changeTheme(value) {
    setTheme(value);
    localStorage.setItem("sabri-theme", value);
  }

  function changeLanguage(value) {
    setLanguage(value);
    localStorage.setItem("sabri-language", value);
  }

  function retryConnection() {
    if (!navigator.onLine) {
      setIsOnline(false);
      return;
    }

    setIsOnline(true);
    loadChannels();

    if (tab === "matches") {
      loadMatches(true);
    }
  }

  function toggleFavorite(id) {
    setFavorites((old) => {
      const next = old.includes(id)
        ? old.filter((item) => item !== id)
        : [...old, id];

      localStorage.setItem("sabri-favorites", JSON.stringify(next));
      return next;
    });
  }

  function openChannel(channel) {
    if (!navigator.onLine) {
      setIsOnline(false);
      return;
    }

    const url = channel.url || channel.stream_url || channel.link;

    if (!url) {
      alert(t.channelUnavailable);
      return;
    }

    const playerUrl =
      "sabri-player://play?url=" +
      encodeURIComponent(url) +
      "&name=" +
      encodeURIComponent(channel.name || "SABRI TV");

    window.location.href = playerUrl;
  }

  function openMatch(match) {
    const channel = channels.find(
      (item) => Number(item.id) === Number(match.channel_id)
    );

    if (!channel) {
      alert(t.matchChannelUnavailable);
      return;
    }

    openChannel(channel);
  }

  async function shareApp() {
    const shareData = {
      title: "SABRI TV",
      text: "Discover your favorite channels with SABRI TV",
      url: "https://sabri-tv-viewer.vercel.app/",
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        alert(t.copied);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        alert(t.shareError);
      }
    }
  }

  const categories = useMemo(() => {
    const values = channels
      .map((c) => c.country || c.category || c.group_title)
      .filter(Boolean);

    return ["__all__", ...new Set(values)];
  }, [channels]);

  const visibleChannels = useMemo(() => {
    return channels.filter((channel) => {
      const name = (channel.name || "").toLowerCase();
      const query = search.toLowerCase();
      const matchesSearch = name.includes(query);

      const group = channel.country || channel.category || channel.group_title;
      const matchesCategory = category === "__all__" || group === category;
      const matchesTab = tab !== "favorites" || favorites.includes(channel.id);

      return matchesSearch && matchesCategory && matchesTab;
    });
  }, [channels, search, category, tab, favorites]);

  return (
    <main
      className={`app ${theme === "light" ? "light-theme" : "dark-theme"} ${preferencesLoaded ? "page-ready" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
      lang={language}
    >
      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        html {
          background: #080808;
        }

        body {
          margin: 0;
          font-family: Arial, sans-serif;
          background: #080808;
        }

        button, input {
          font: inherit;
        }

        button {
          cursor: pointer;
        }

        .app {
          --bg: #080808;
          --surface: #151515;
          --surface2: #211b15;
          --card: #171717;
          --text: #ffffff;
          --muted: #a9a29a;
          --accent: #c4a078;
          --accent-dark: #211a12;
          --border: #3b3025;
          --nav-bg: rgba(17, 17, 17, .94);

          min-height: 100vh;
          padding-bottom: calc(85px + env(safe-area-inset-bottom));
          background: var(--bg);
          color: var(--text);
          opacity: 0;
          visibility: hidden;
        }

        .app.page-ready {
          opacity: 1;
          visibility: visible;
          animation: sabriPageEnter .35s ease-out both;
        }

        @keyframes sabriPageEnter {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .app.light-theme {
          --bg: #f4f0e9;
          --surface: #ffffff;
          --surface2: #e9ddcc;
          --card: #ffffff;
          --text: #211b15;
          --muted: #776d61;
          --accent: #9a7046;
          --accent-dark: #e7d5bd;
          --border: #d8c6ae;
          --nav-bg: rgba(255, 255, 255, .95);
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 13px 17px;
          border-bottom: 1px solid var(--border);
          background: var(--bg);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .brand-logo {
          width: 43px;
          height: 43px;
          border-radius: 12px;
          object-fit: contain;
          background: var(--surface2);
          padding: 3px;
        }

        .brand-name {
          font-size: 22px;
          font-weight: 900;
          letter-spacing: 1px;
          color: var(--text);
        }

        .brand-name span,
        .menu-heading strong span {
          color: var(--accent);
        }

        .menu-button {
          background: transparent;
          border: 0;
          color: var(--text);
          font-size: 25px;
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
          background: var(--surface);
          z-index: 21;
          padding: 25px 18px;
          box-shadow: -10px 0 35px #0008;
          overflow-y: auto;
          color: var(--text);
        }

        [dir="ltr"] .side-menu {
          right: auto;
          left: 0;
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

        .menu-close {
          background: transparent;
          border: 0;
          color: var(--text);
          font-size: 25px;
        }

        .menu-caption {
          color: var(--muted);
          font-size: 12px;
        }

        .menu-link {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 15px 10px;
          color: var(--text);
          text-decoration: none;
          border: 0;
          border-bottom: 1px solid var(--border);
          background: transparent;
          width: 100%;
          text-align: start;
          font-size: 15px;
        }

        .menu-icon {
          font-size: 20px;
          width: 28px;
        }

        .menu-footer {
          color: var(--muted);
          font-size: 11px;
          text-align: center;
          margin-top: 35px;
        }

        .hero {
          margin: 18px 15px;
          padding: 24px 19px;
          border-radius: 20px;
          background: linear-gradient(120deg, #241d15, #111111);
          border: 1px solid var(--border);
          position: relative;
          overflow: hidden;
        }

        .light-theme .hero {
          background: linear-gradient(120deg, #ead8c0, #f8f4ed);
        }

        .hero:after {
          content: "▶";
          position: absolute;
          left: 20px;
          top: 15px;
          font-size: 65px;
          color: var(--accent);
          opacity: .12;
        }

        .hero small {
          color: var(--accent);
          font-weight: bold;
        }

        .hero h1 {
          font-size: 23px;
          margin: 12px 0 8px;
          position: relative;
          z-index: 1;
        }

        .hero p {
          color: var(--muted);
          font-size: 13px;
          margin: 0;
          position: relative;
          z-index: 1;
        }

        .search {
          margin: 0 15px 22px;
          display: flex;
          align-items: center;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 0 14px;
          color: var(--accent);
        }

        .search input {
          width: 100%;
          background: transparent;
          border: 0;
          outline: none;
          color: var(--text);
          padding: 15px 10px;
          direction: inherit;
        }

        .search input::placeholder {
          color: var(--muted);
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
          color: var(--accent);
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
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--muted);
          border-radius: 30px;
          padding: 9px 16px;
          font-size: 13px;
        }

        .category.active {
          background: var(--accent);
          border-color: var(--accent);
          color: #17110b;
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
          border: 1px solid var(--border);
          background: var(--surface2);
          color: var(--text);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
        }

        .channel:active {
          transform: scale(.97);
        }

        .channel-open {
          border: 0;
          background: transparent;
          padding: 0;
          min-height: auto;
          width: 100%;
          color: var(--text);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .logo, .logo-placeholder {
          width: 65px;
          height: 65px;
          object-fit: contain;
          border-radius: 12px;
          background: #c4a078;
          padding: 5px;
          flex-shrink: 0;
        }

        .logo {
          display: block;
        }

        .logo-placeholder {
          display: grid;
          place-items: center;
          color: #21170d;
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
          color: var(--accent);
          font-size: 10px;
        }

        .heart {
          position: absolute;
          top: 7px;
          right: 8px;
          border: 0;
          background: transparent;
          color: var(--muted);
          font-size: 19px;
          padding: 3px;
          z-index: 2;
        }

        [dir="ltr"] .heart {
          right: auto;
          left: 8px;
        }

        .heart.selected {
          color: #e45d72;
        }

        .message, .match-empty {
          text-align: center;
          padding: 40px 15px;
          color: var(--muted);
          grid-column: 1 / -1;
          line-height: 1.9;
        }

        .retry {
          margin-top: 12px;
          padding: 10px 20px;
          border: 0;
          border-radius: 10px;
          background: var(--accent);
          color: #17110b;
          font-weight: bold;
        }

        .bottom {
          position: fixed;
          z-index: 5;
          bottom: 0;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-around;
          align-items: center;
          padding: 9px 7px calc(9px + env(safe-area-inset-bottom));
          background: var(--nav-bg);
          border-top: 1px solid var(--border);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
        }

        .nav {
          border: 0;
          background: transparent;
          color: var(--muted);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          font-size: 10px;
          min-width: 65px;
          padding: 5px 8px;
          border-radius: 14px;
          transition: .2s ease;
        }

        .nav-icon {
          width: 25px;
          height: 25px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .nav-icon svg {
          width: 23px;
          height: 23px;
          fill: none;
          stroke: currentColor;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .nav.active {
          color: var(--accent);
          background: var(--accent-dark);
          font-weight: bold;
        }

        .nav.active .nav-icon svg {
          stroke-width: 2.3;
        }

        .placeholder-page {
          margin: 20px 15px;
          padding: 23px 18px;
          border-radius: 20px;
          background: var(--surface);
          border: 1px solid var(--border);
          color: var(--text);
        }

        .settings-title {
          font-size: 19px;
          margin: 0 0 20px;
        }

        .settings-section {
          margin-bottom: 17px;
          padding: 17px;
          border: 1px solid var(--border);
          background: var(--surface2);
          border-radius: 17px;
        }

        .settings-label {
          color: var(--muted);
          font-size: 13px;
          margin-bottom: 14px;
          display: block;
        }

        .setting-options {
          display: flex;
          gap: 10px;
        }

        .setting-option {
          flex: 1;
          border: 1px solid var(--border);
          background: var(--surface);
          color: var(--text);
          border-radius: 13px;
          min-height: 53px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          font-size: 14px;
        }

        .setting-option.selected {
          border-color: var(--accent);
          background: var(--accent);
          color: #17110b;
          font-weight: bold;
        }

        .setting-symbol {
          font-size: 21px;
        }

        .about-title {
          color: var(--accent);
          font-weight: 900;
          font-size: 19px;
          margin-bottom: 9px;
        }

        .about-description {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.9;
          margin: 0;
        }

        .settings-footer {
          text-align: center;
          margin-top: 24px;
          padding: 15px 5px 3px;
          color: var(--muted);
          font-size: 10px;
          line-height: 2;
          letter-spacing: 1px;
        }

        .settings-footer strong {
          color: var(--accent);
          display: block;
          font-size: 11px;
        }

        .matches-list {
          padding: 0 15px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .match-card {
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 18px;
          padding: 16px;
        }

        .match-competition {
          text-align: center;
          color: var(--accent);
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

        .match-team img, .match-team-placeholder {
          width: 65px;
          height: 65px;
          object-fit: contain;
          border-radius: 12px;
          background: #c4a078;
          padding: 5px;
          flex-shrink: 0;
        }

        .match-team img {
          display: block;
        }

        .match-team-placeholder {
          display: grid;
          place-items: center;
          color: #21170d;
          font-size: 28px;
        }

        .match-team strong {
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .match-vs {
          color: var(--accent);
          font-size: 19px;
          font-weight: 900;
        }

        .match-details {
          text-align: center;
          color: var(--muted);
          font-size: 12px;
          margin: 16px 0;
          line-height: 1.9;
        }

        .match-channel {
          text-align: center;
          color: var(--accent);
          font-size: 13px;
          margin-bottom: 12px;
        }

        .match-watch {
          width: 100%;
          border: 0;
          border-radius: 12px;
          padding: 12px;
          background: var(--accent);
          color: #17110b;
          font-weight: bold;
          font-size: 14px;
        }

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
        }

        .offline-modal {
          width: 100%;
          max-width: 440px;
          background: #151515;
          border: 1px solid #c4a078;
          border-radius: 27px;
          padding: 30px 22px 25px;
          text-align: center;
          box-shadow: 0 0 40px #c4a07822;
          color: white;
        }

        .offline-symbol {
          width: 118px;
          height: 118px;
          border-radius: 50%;
          border: 3px solid #c4a078;
          background: #211b15;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 23px;
          position: relative;
        }

        .offline-symbol span {
          font-size: 61px;
        }

        .offline-cross {
          position: absolute;
          width: 90px;
          height: 5px;
          border-radius: 10px;
          background: #ff475e;
          transform: rotate(-45deg);
        }

        .offline-tv {
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 3px;
          color: #c4a078;
          margin-bottom: 15px;
        }

        .offline-title {
          color: white;
          font-size: 23px;
          font-weight: 900;
          margin: 0 0 18px;
          line-height: 1.5;
        }

        .offline-text {
          color: #d1dbea;
          font-size: 15px;
          line-height: 1.9;
          margin: 0 0 23px;
        }

        .offline-retry {
          width: 100%;
          border: 0;
          border-radius: 50px;
          padding: 15px;
          background: #c4a078;
          color: #17110b;
          font-size: 16px;
          font-weight: 900;
        }

        .offline-footer {
          color: #c4a078;
          font-size: 11px;
          letter-spacing: 5px;
          margin-top: 23px;
          font-weight: bold;
        }

        @media (max-width: 360px) {
          .grid {
            gap: 8px;
            padding: 0 10px;
          }

          .channel {
            min-height: 135px;
          }

          .nav {
            min-width: 57px;
            font-size: 9px;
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

        @media (prefers-reduced-motion: reduce) {
          .app.page-ready {
            animation: none;
          }
        }
      `}</style>

      {/* الشريط العلوي */}
      <header className="topbar">
        <div className="brand">
          <img
            src="/logo.jpg"
            alt="SABRI TV Logo"
            className="brand-logo"
            width="43"
            height="43"
          />
          <div className="brand-name">
            SABRI <span>TV</span>
          </div>
        </div>

        <button
          className="menu-button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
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
              >
                ✕
              </button>
            </div>

            <p className="menu-caption">{t.menuCaption}</p>

            <a className="menu-link" href="mailto:sabriiomar24@gmail.com">
              <span className="menu-icon">✉</span>
              {t.contact}
            </a>

            <a
              className="menu-link"
              href="https://www.facebook.com/omar.sabri.525975"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="menu-icon">📘</span>
              Facebook
            </a>

            <a
              className="menu-link"
              href="https://www.instagram.com/sabri_.omar?hvrq=cGdrazlsdjlkN2t1"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="menu-icon">📸</span>
              Instagram
            </a>

            <a
              className="menu-link"
              href="https://youtube.com/@rihlla?si=LuMXTE3d3uCXcECvv"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="menu-icon">▶</span>
              YouTube
            </a>

            <a
              className="menu-link"
              href="https://x.com/AlrqmyAlsh35864"
              target="_blank"
              rel="noopener noreferrer"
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
              <span className="menu-icon">↗</span>
              {t.share}
            </button>

            <a className="menu-link" href="/privacy">
              <span className="menu-icon">🛡</span>
              {t.privacy}
            </a>

            <p className="menu-footer">SABRI TV © 2027</p>
          </aside>
        </>
      )}

      {/* الصفحة الرئيسية */}
      {tab === "home" && (
        <>
          <section className="hero">
            <small>{t.welcome}</small>
            <h1>{t.heroTitle}</h1>
            <p>{t.heroText}</p>
          </section>

          <div className="search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.search}
            />
          </div>

          <div className="section-head">
            <h2>{t.channels}</h2>
            <span className="count">
              {visibleChannels.length} {isArabic ? "قناة" : "Channels"}
            </span>
          </div>

          <div className="categories">
            {categories.map((item) => (
              <button
                key={item}
                className={`category ${category === item ? "active" : ""}`}
                onClick={() => setCategory(item)}
              >
                {item === "__all__" ? t.all : item}
              </button>
            ))}
          </div>

          <section className="grid">
            {loading && channels.length === 0 && (
              <div className="message">{t.loading}</div>
            )}

            {!loading && error && channels.length === 0 && (
              <div className="message">
                {error}
                <br />
                <button className="retry" onClick={loadChannels}>
                  {t.retry}
                </button>
              </div>
            )}

            {visibleChannels.map((channel) => (
              <div className="channel" key={channel.id}>
                <button
                  className={`heart ${
                    favorites.includes(channel.id) ? "selected" : ""
                  }`}
                  onClick={() => toggleFavorite(channel.id)}
                  aria-label="Add to favorites"
                >
                  {favorites.includes(channel.id) ? "♥" : "♡"}
                </button>

                <button
                  className="channel-open"
                  onClick={() => openChannel(channel)}
                >
                  {channel.logo || channel.logo_url ? (
                    <img
                      className="logo"
                      src={channel.logo || channel.logo_url}
                      alt={channel.name || "Channel"}
                      width="65"
                      height="65"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="logo-placeholder">📺</div>
                  )}

                  <span className="channel-name">{channel.name}</span>
                  <span className="play-label">▶ {t.watchNow}</span>
                </button>
              </div>
            ))}

            {channelsLoadingMore && (
              <div className="message">{t.loadingMore}</div>
            )}

            {!loading && !error && visibleChannels.length === 0 && (
              <div className="message">{t.noChannels}</div>
            )}

            {!loading && error && channels.length > 0 && (
              <div className="message">
                {error}
                <br />
                <button className="retry" onClick={loadChannels}>
                  {t.retry}
                </button>
              </div>
            )}
          </section>
        </>
      )}

      {/* المفضلة */}
      {tab === "favorites" && (
        <>
          <div className="section-head" style={{ marginTop: 25 }}>
            <h2>{t.myFavorites}</h2>
            <span className="count">{visibleChannels.length}</span>
          </div>

          <div className="search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.search}
            />
          </div>

          <section className="grid">
            {loading && channels.length === 0 ? (
              <div className="message">{t.loading}</div>
            ) : visibleChannels.length === 0 ? (
              <div className="message">{t.noFavorites}</div>
            ) : (
              visibleChannels.map((channel) => (
                <div className="channel" key={channel.id}>
                  <button
                    className="heart selected"
                    onClick={() => toggleFavorite(channel.id)}
                    aria-label="Remove from favorites"
                  >
                    ♥
                  </button>

                  <button
                    className="channel-open"
                    onClick={() => openChannel(channel)}
                  >
                    {channel.logo || channel.logo_url ? (
                      <img
                        className="logo"
                        src={channel.logo || channel.logo_url}
                        alt={channel.name || "Channel"}
                        width="65"
                        height="65"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="logo-placeholder">📺</div>
                    )}

                    <span className="channel-name">{channel.name}</span>
                    <span className="play-label">▶ {t.watchNow}</span>
                  </button>
                </div>
              ))
            )}
          </section>
        </>
      )}

      {/* المباريات */}
      {tab === "matches" && (
        <>
          <div className="section-head" style={{ marginTop: 25 }}>
            <h2>⚽ {t.matches}</h2>
            <span className="count">
              {matches.length} {isArabic ? "مباراة" : "Matches"}
            </span>
          </div>

          <div style={{ textAlign: "center", margin: "0 15px 15px" }}>
            <button
              className="retry"
              onClick={() => loadMatches(true)}
              disabled={matchesLoading}
            >
              {matchesLoading ? t.updating : "↻ " + t.refresh}
            </button>
          </div>

          {matchesLoading && matches.length === 0 ? (
            <div className="match-empty">{t.loadingMatches}</div>
          ) : matchesError ? (
            <div className="match-empty">
              {matchesError}
              <br />
              <button className="retry" onClick={() => loadMatches(true)}>
                {t.retry}
              </button>
            </div>
          ) : matches.length === 0 ? (
            <div className="match-empty">{t.noMatches}</div>
          ) : (
            <section className="matches-list">
              {matches.map((match) => {
                const channel = channels.find(
                  (item) => Number(item.id) === Number(match.channel_id)
                );

                return (
                  <article className="match-card" key={match.id}>
                    <div className="match-competition">
                      {match.competition || t.competition}
                    </div>

                    <div className="match-teams">
                      <div className="match-team">
                        {match.team1_logo ? (
                          <img
                            src={match.team1_logo}
                            alt={match.team1_name}
                            width="65"
                            height="65"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="match-team-placeholder">⚽</div>
                        )}
                        <strong>{match.team1_name}</strong>
                      </div>

                      <div className="match-vs">VS</div>

                      <div className="match-team">
                        {match.team2_logo ? (
                          <img
                            src={match.team2_logo}
                            alt={match.team2_name}
                            width="65"
                            height="65"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="match-team-placeholder">⚽</div>
                        )}
                        <strong>{match.team2_name}</strong>
                      </div>
                    </div>

                    <div className="match-details">
                      📅 {match.match_date}
                      <br />
                      🕒 {match.match_time
                        ? String(match.match_time).slice(0, 5)
                        : "--:--"}
                    </div>

                    <div className="match-channel">
                      📺 {t.channel} {channel?.name || t.unavailable}
                    </div>

                    <button
                      className="match-watch"
                      onClick={() => openMatch(match)}
                    >
                      ▶ {t.watchMatch}
                    </button>
                  </article>
                );
              })}
            </section>
          )}
        </>
      )}

      {/* الإعدادات */}
      {tab === "settings" && (
        <section className="placeholder-page">
          <h2 className="settings-title">{t.settings}</h2>

          <div className="settings-section">
            <span className="settings-label">{t.appearance}</span>

            <div className="setting-options">
              <button
                className={`setting-option ${
                  theme === "dark" ? "selected" : ""
                }`}
                onClick={() => changeTheme("dark")}
                aria-label="Dark mode"
              >
                <span className="setting-symbol">🌙</span>
                {t.dark}
              </button>

              <button
                className={`setting-option ${
                  theme === "light" ? "selected" : ""
                }`}
                onClick={() => changeTheme("light")}
                aria-label="Light mode"
              >
                <span className="setting-symbol">☀️</span>
                {t.light}
              </button>
            </div>
          </div>

          <div className="settings-section">
            <span className="settings-label">{t.language}</span>

            <div className="setting-options">
              <button
                className={`setting-option ${
                  language === "ar" ? "selected" : ""
                }`}
                onClick={() => changeLanguage("ar")}
                aria-label="Arabic language"
              >
                <span className="setting-symbol">ع</span>
                العربية
              </button>

              <button
                className={`setting-option ${
                  language === "en" ? "selected" : ""
                }`}
                onClick={() => changeLanguage("en")}
                aria-label="English language"
              >
                <span className="setting-symbol">EN</span>
                English
              </button>
            </div>
          </div>

          <div className="settings-section">
            <span className="settings-label">{t.about}</span>
            <div className="about-title">SABRI TV</div>
            <p className="about-description">{t.description}</p>
          </div>

          <div className="settings-footer">
            <strong>{t.copyright}</strong>
            {t.madeIn}
          </div>
        </section>
      )}

      {/* شريط التنقل السفلي */}
      <nav className="bottom">
        <button
          className={`nav ${tab === "home" ? "active" : ""}`}
          onClick={() => {
            setTab("home");
            setCategory("__all__");
            setSearch("");
          }}
        >
          <span className="nav-icon">
            <svg viewBox="0 0 24 24">
              <path d="M3 10.5 12 3l9 7.5" />
              <path d="M5.5 9.5V21h13V9.5" />
              <path d="M9 21v-7h6v7" />
            </svg>
          </span>
          <span>{t.home}</span>
        </button>

        <button
          className={`nav ${tab === "matches" ? "active" : ""}`}
          onClick={() => setTab("matches")}
        >
          <span className="nav-icon">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="m12 7 3 2-1 4h-4L9 9z" />
              <path d="m9 9-3-1M15 9l3-1M10 13l-2 4M14 13l2 4M8 17l-3 1M16 17l3 1" />
            </svg>
          </span>
          <span>{t.matches}</span>
        </button>

        <button
          className={`nav ${tab === "favorites" ? "active" : ""}`}
          onClick={() => setTab("favorites")}
        >
          <span className="nav-icon">
            <svg viewBox="0 0 24 24">
              <path d="M20.8 8.8c0 5.2-8.8 11-8.8 11S3.2 14 3.2 8.8A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.8 2.4Z" />
            </svg>
          </span>
          <span>{t.favorites}</span>
        </button>

        <button
          className={`nav ${tab === "settings" ? "active" : ""}`}
          onClick={() => setTab("settings")}
        >
          <span className="nav-icon">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="3" />
              <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" />
            </svg>
          </span>
          <span>{t.settings}</span>
        </button>
      </nav>

      {/* نافذة عدم الاتصال بالإنترنت */}
      {!isOnline && (
        <div className="offline-overlay">
          <div className="offline-modal" role="dialog" aria-modal="true">
            <div className="offline-symbol">
              <span>📶</span>
              <div className="offline-cross" />
            </div>

            <div className="offline-tv">SABRI TV</div>

            <h2 className="offline-title">{t.noInternet}</h2>

            <p className="offline-text">{t.offlineText}</p>

            <button className="offline-retry" onClick={retryConnection}>
              ↻ {t.retryConnection}
            </button>

            <div className="offline-footer">S A B R I&nbsp; T V</div>
          </div>
        </div>
      )}
    </main>
  );
}
