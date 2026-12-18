
"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";

const SOCIAL_LINKS = {
  email: "mailto:sabriiomar24@gmail.com",
  facebook: "https://www.facebook.com/omar.sabri.525975",
  instagram: "https://www.instagram.com/sabri_.omar",
  youtube: "https://youtube.com/@rihlla",
  x: "https://x.com/AlrqmyAlsh35864",
};

function MenuIcon({ type }) {
  const paths = {
    contact: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    facebook: <><path d="M15 3h-3a5 5 0 0 0-5 5v3H4v4h3v6h4v-6h3l1-4h-4V8a1 1 0 0 1 1-1h3z"/></>,
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></>,
    youtube: <><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/></>,
    x: <><path d="m4 4 16 16M20 4 4 20"/></>,
    share: <><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-5M9 13l6 5"/></>,
    privacy: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[type]}
    </svg>
  );
}

export default function Home() {
  const [channels, setChannels] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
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
    loading: isArabic ? "جارٍ تحميل محتوى SABRI TV..." : "Loading SABRI TV...",
    retry: isArabic ? "إعادة المحاولة" : "Try Again",
    noChannels: isArabic ? "لا توجد قنوات مطابقة حالياً." : "No matching channels found.",
    noFavorites: isArabic ? "لم تضف أي قناة إلى المفضلة بعد." : "No favorites yet.",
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
      : "SABRI TV is your destination for watching TV channels and matches in one place.",
    welcome: isArabic ? "مرحباً بك في SABRI TV" : "WELCOME TO SABRI TV",
    heroTitle: isArabic ? "عالمك التلفزيوني في مكان واحد" : "Your TV World in One Place",
    heroText: isArabic ? "اكتشف قنواتك المفضلة واستمتع بالمشاهدة" : "Discover your favorite channels.",
    menuCaption: isArabic ? "تواصل معنا وتابعنا" : "Connect with us",
    contact: "Contact Us",
    privacy: "Privacy Policy",
    share: isArabic ? "مشاركة التطبيق" : "Share App",
    copied: isArabic ? "تم نسخ رابط التطبيق!" : "App link copied!",
    shareError: isArabic ? "تعذرت مشاركة الرابط." : "Unable to share the link.",
    noInternet: isArabic ? "لا يوجد اتصال بالإنترنت" : "No Internet Connection",
    offlineText: isArabic ? "يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى." : "Please check your internet connection.",
    retryConnection: isArabic ? "إعادة المحاولة" : "Try Again",
    channelUnavailable: isArabic ? "رابط هذه القناة غير متوفر" : "Channel link is unavailable",
    matchChannelUnavailable: isArabic ? "القناة الناقلة لهذه المباراة غير متوفرة." : "Broadcast channel unavailable.",
    copyright: "© 2027 SABRI TV",
    madeIn: "MADE IN: TASGUINT OUNEINE",
  };

  // قراءة الإعدادات المحفوظة
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("sabri-theme");
      const savedLanguage = localStorage.getItem("sabri-language");
      const savedFavorites = JSON.parse(localStorage.getItem("sabri-favorites") || "[]");

      if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
      if (savedLanguage === "ar" || savedLanguage === "en") setLanguage(savedLanguage);
      setFavorites(Array.isArray(savedFavorites) ? savedFavorites : []);
    } catch {
      setFavorites([]);
    }
    setPreferencesLoaded(true);
  }, []);

  // تحميل القنوات والمباريات بالتوازي في بداية فتح الموقع
  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError("");

    const [channelsResult, matchesResult] = await Promise.all([
      supabase
        .from("channels")
        .select("*")
        .order("name", { ascending: true }),

      supabase
        .from("matches")
        .select("id,team1_name,team1_logo,team2_name,team2_logo,competition,match_date,match_time,channel_id")
        .order("match_date", { ascending: true })
        .order("match_time", { ascending: true }),
    ]);

    if (channelsResult.error) {
      console.error("SABRI CHANNELS ERROR:", channelsResult.error);
      setError(channelsResult.error.message);
      setChannels([]);
    } else {
      setChannels(channelsResult.data || []);
    }

    if (matchesResult.error) {
      console.error("SABRI MATCHES ERROR:", matchesResult.error);
      setMatchesError(matchesResult.error.message);
      setMatches([]);
    } else {
      setMatches(matchesResult.data || []);
      setMatchesError("");
    }

    setLoading(false);
  }, []);

  const loadMatches = useCallback(async () => {
    setMatchesLoading(true);
    setMatchesError("");

    const { data, error } = await supabase
      .from("matches")
      .select("id,team1_name,team1_logo,team2_name,team2_logo,competition,match_date,match_time,channel_id")
      .order("match_date", { ascending: true })
      .order("match_time", { ascending: true });

    if (error) {
      setMatchesError(error.message);
    } else {
      setMatches(data || []);
      setMatchesError("");
    }

    setMatchesLoading(false);
  }, []);

  useEffect(() => {
    loadInitialData();
    setIsOnline(navigator.onLine);

    const online = () => {
      setIsOnline(true);
      loadInitialData();
    };

    const offline = () => setIsOnline(false);

    window.addEventListener("online", online);
    window.addEventListener("offline", offline);

    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
  }, [loadInitialData]);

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
    loadInitialData();
  }

  function toggleFavorite(id) {
    setFavorites((old) => {
      const next = old.includes(id) ? old.filter((item) => item !== id) : [...old, id];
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

    window.location.href =
      "sabri-player://play?url=" +
      encodeURIComponent(url) +
      "&name=" +
      encodeURIComponent(channel.name || "SABRI TV");
  }

  function openMatch(match) {
    const channel = channels.find((item) => Number(item.id) === Number(match.channel_id));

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
      if (err.name !== "AbortError") alert(t.shareError);
    }
  }

  const categories = useMemo(() => {
    const values = channels.map((c) => c.country || c.category || c.group_title).filter(Boolean);
    return ["__all__", ...new Set(values)];
  }, [channels]);

  const visibleChannels = useMemo(() => {
    return channels.filter((channel) => {
      const name = (channel.name || "").toLowerCase();
      const matchesSearch = name.includes(search.toLowerCase());
      const group = channel.country || channel.category || channel.group_title;
      const matchesCategory = category === "__all__" || group === category;
      const matchesTab = tab !== "favorites" || favorites.includes(channel.id);
      return matchesSearch && matchesCategory && matchesTab;
    });
  }, [channels, search, category, tab, favorites]);

  // لا نظهر الصفحة قبل اكتمال الإعدادات والتحميل الأولي
  const pageReady = preferencesLoaded && !loading;

  return (
    <main
      className={`app ${theme === "light" ? "light-theme" : "dark-theme"} ${pageReady ? "page-ready" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
      lang={language}
    >
      <style jsx global>{`
        * { box-sizing: border-box; }
        html, body { margin: 0; background: #080808; font-family: Arial, sans-serif; }
        button, input { font: inherit; }
        button { cursor: pointer; }

        .app {
          --bg:#080808; --surface:#151515; --surface2:#211b15;
          --text:#fff; --muted:#a9a29a; --accent:#c4a078;
          --accent-dark:#211a12; --border:#3b3025; --nav-bg:rgba(17,17,17,.96);
          min-height:100vh; padding-bottom:calc(85px + env(safe-area-inset-bottom));
          background:var(--bg); color:var(--text); visibility:hidden; opacity:0;
        }
        .app.page-ready { visibility:visible; opacity:1; }
        .app.light-theme {
          --bg:#f4f0e9; --surface:#fff; --surface2:#e9ddcc;
          --text:#211b15; --muted:#776d61; --accent:#9a7046;
          --accent-dark:#e7d5bd; --border:#d8c6ae; --nav-bg:rgba(255,255,255,.96);
        }

        .initial-loading {
          position:fixed; inset:0; z-index:2000; background:#080808;
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          color:#c4a078; gap:18px;
        }
        .initial-loading img { width:82px; height:82px; object-fit:contain; border-radius:18px; }
        .loader { width:34px; height:34px; border:3px solid #493a29; border-top-color:#c4a078; border-radius:50%; animation:spin .8s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }

        .topbar { display:flex; align-items:center; justify-content:space-between; padding:13px 17px; border-bottom:1px solid var(--border); }
        .brand { display:flex; align-items:center; gap:10px; }
        .brand-logo { width:43px; height:43px; border-radius:12px; object-fit:contain; background:var(--surface2); padding:3px; }
        .brand-name { font-size:22px; font-weight:900; letter-spacing:1px; }
        .brand-name span,.menu-heading strong span { color:var(--accent); }

        /* زر القائمة في نفس جهة القائمة */
        .menu-button { order:-1; width:44px; height:44px; display:grid; place-items:center; background:var(--surface); border:1px solid var(--border); border-radius:13px; color:var(--accent); }
        .hamburger { width:22px; display:flex; flex-direction:column; gap:5px; }
        .hamburger i { display:block; height:2px; width:100%; border-radius:5px; background:currentColor; }

        .menu-overlay { position:fixed; inset:0; background:#000b; z-index:20; }
        .side-menu {
          position:fixed; top:0; right:0; bottom:0; width:300px; max-width:86%;
          background:var(--surface); z-index:21; padding:25px 19px;
          box-shadow:-12px 0 40px #0009; overflow-y:auto; color:var(--text);
          animation:drawerIn .22s ease-out;
        }
        [dir="ltr"] .side-menu { right:auto; left:0; box-shadow:12px 0 40px #0009; }
        @keyframes drawerIn { from { transform:translateX(100%); } to { transform:translateX(0); } }
        [dir="ltr"] .side-menu { animation-name:drawerInLeft; }
        @keyframes drawerInLeft { from { transform:translateX(-100%); } to { transform:translateX(0); } }

        .menu-heading { display:flex; justify-content:space-between; align-items:center; margin-bottom:25px; padding-bottom:18px; border-bottom:1px solid var(--border); }
        .menu-heading strong { font-size:22px; }
        .menu-close { width:38px; height:38px; border-radius:11px; border:1px solid var(--border); background:var(--surface2); color:var(--text); font-size:20px; }
        .menu-caption { color:var(--muted); font-size:13px; margin:0 0 15px; }
        .menu-link {
          display:flex; align-items:center; gap:14px; min-height:56px; padding:9px 12px;
          color:var(--text); text-decoration:none; border:1px solid transparent;
          border-bottom-color:var(--border); background:transparent; width:100%;
          text-align:start; font-size:15px; border-radius:12px; margin-bottom:5px;
        }
        .menu-link:active { background:var(--surface2); }
        .menu-icon {
          width:37px; height:37px; flex:0 0 37px; display:grid; place-items:center;
          border-radius:11px; color:var(--accent); background:var(--surface2);
        }
        .menu-icon svg { width:19px; height:19px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
        .menu-footer { color:var(--muted); font-size:11px; text-align:center; margin-top:30px; }

        .hero { margin:18px 15px; padding:24px 19px; border-radius:20px; background:linear-gradient(120deg,#241d15,#111); border:1px solid var(--border); position:relative; overflow:hidden; }
        .light-theme .hero { background:linear-gradient(120deg,#ead8c0,#f8f4ed); }
        .hero:after { content:"▶"; position:absolute; left:20px; top:15px; font-size:65px; color:var(--accent); opacity:.12; }
        .hero small { color:var(--accent); font-weight:bold; }
        .hero h1 { font-size:23px; margin:12px 0 8px; position:relative; z-index:1; }
        .hero p { color:var(--muted); font-size:13px; margin:0; position:relative; z-index:1; }

        .search { margin:0 15px 22px; display:flex; align-items:center; background:var(--surface); border:1px solid var(--border); border-radius:14px; padding:0 14px; color:var(--accent); }
        .search input { width:100%; background:transparent; border:0; outline:none; color:var(--text); padding:15px 10px; direction:inherit; }
        .search input::placeholder { color:var(--muted); }
        .section-head { display:flex; justify-content:space-between; align-items:center; margin:0 17px 14px; }
        .section-head h2 { font-size:18px; margin:0; }
        .count { color:var(--accent); font-size:12px; }
        .categories { display:flex; gap:9px; overflow-x:auto; padding:0 16px 18px; scrollbar-width:none; }
        .categories::-webkit-scrollbar { display:none; }
        .category { white-space:nowrap; border:1px solid var(--border); background:var(--surface); color:var(--muted); border-radius:30px; padding:9px 16px; font-size:13px; }
        .category.active { background:var(--accent); border-color:var(--accent); color:#17110b; font-weight:bold; }

        .grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; padding:0 15px; }
        .channel { position:relative; min-width:0; min-height:145px; padding:15px 7px 12px; border-radius:17px; border:1px solid var(--border); background:var(--surface2); color:var(--text); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; width:100%; }
        .channel-open { border:0; background:transparent; padding:0; min-height:auto; width:100%; color:var(--text); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; }
        .logo,.logo-placeholder { width:65px; height:65px; object-fit:contain; border-radius:12px; background:#c4a078; padding:5px; flex-shrink:0; }
        .logo-placeholder { display:grid; place-items:center; color:#21170d; font-size:31px; }
        .channel-name { font-size:12px; font-weight:bold; text-align:center; line-height:1.5; overflow-wrap:anywhere; }
        .play-label { color:var(--accent); font-size:10px; }
        .heart { position:absolute; top:7px; right:8px; border:0; background:transparent; color:var(--muted); font-size:19px; padding:3px; z-index:2; }
        [dir="ltr"] .heart { right:auto; left:8px; }
        .heart.selected { color:#e45d72; }
        .message,.match-empty { text-align:center; padding:40px 15px; color:var(--muted); grid-column:1/-1; line-height:1.9; }
        .retry { margin-top:12px; padding:10px 20px; border:0; border-radius:10px; background:var(--accent); color:#17110b; font-weight:bold; }

        .bottom { position:fixed; z-index:5; bottom:0; left:0; right:0; display:flex; justify-content:space-around; align-items:center; padding:9px 7px calc(9px + env(safe-area-inset-bottom)); background:var(--nav-bg); border-top:1px solid var(--border); backdrop-filter:blur(18px); }
        .nav { border:0; background:transparent; color:var(--muted); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px; font-size:10px; min-width:65px; padding:5px 8px; border-radius:14px; }
        .nav-icon { width:25px; height:25px; display:flex; align-items:center; justify-content:center; }
        .nav-icon svg { width:23px; height:23px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
        .nav.active { color:var(--accent); background:var(--accent-dark); font-weight:bold; }

        .placeholder-page { margin:20px 15px; padding:23px 18px; border-radius:20px; background:var(--surface); border:1px solid var(--border); color:var(--text); }
        .settings-title { font-size:19px; margin:0 0 20px; }
        .settings-section { margin-bottom:17px; padding:17px; border:1px solid var(--border); background:var(--surface2); border-radius:17px; }
        .settings-label { color:var(--muted); font-size:13px; margin-bottom:14px; display:block; }
        .setting-options { display:flex; gap:10px; }
        .setting-option { flex:1; border:1px solid var(--border); background:var(--surface); color:var(--text); border-radius:13px; min-height:53px; display:flex; align-items:center; justify-content:center; gap:9px; font-size:14px; }
        .setting-option.selected { border-color:var(--accent); background:var(--accent); color:#17110b; font-weight:bold; }
        .setting-symbol { font-size:21px; }
        .about-title { color:var(--accent); font-weight:900; font-size:19px; margin-bottom:9px; }
        .about-description { color:var(--muted); font-size:13px; line-height:1.9; margin:0; }
        .settings-footer { text-align:center; margin-top:24px; padding:15px 5px 3px; color:var(--muted); font-size:10px; line-height:2; letter-spacing:1px; }
        .settings-footer strong { color:var(--accent); display:block; font-size:11px; }

        .matches-list { padding:0 15px; display:flex; flex-direction:column; gap:14px; }
        .match-card { background:var(--surface2); border:1px solid var(--border); border-radius:18px; padding:16px; }
        .match-competition { text-align:center; color:var(--accent); font-size:13px; font-weight:bold; margin-bottom:15px; }
        .match-teams { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:8px; }
        .match-team { display:flex; flex-direction:column; align-items:center; text-align:center; gap:9px; min-width:0; }
        .match-team img,.match-team-placeholder { width:65px; height:65px; object-fit:contain; border-radius:12px; background:#c4a078; padding:5px; flex-shrink:0; }
        .match-team-placeholder { display:grid; place-items:center; color:#21170d; font-size:28px; }
        .match-team strong { font-size:13px; overflow-wrap:anywhere; }
        .match-vs { color:var(--accent); font-size:19px; font-weight:900; }
        .match-details { text-align:center; color:var(--muted); font-size:12px; margin:16px 0; line-height:1.9; }
        .match-channel { text-align:center; color:var(--accent); font-size:13px; margin-bottom:12px; }
        .match-watch { width:100%; border:0; border-radius:12px; padding:12px; background:var(--accent); color:#17110b; font-weight:bold; font-size:14px; }

        .offline-overlay { position:fixed; inset:0; z-index:1000; background:rgba(2,7,17,.88); backdrop-filter:blur(9px); display:flex; align-items:center; justify-content:center; padding:20px; }
        .offline-modal { width:100%; max-width:440px; background:#151515; border:1px solid #c4a078; border-radius:27px; padding:30px 22px 25px; text-align:center; box-shadow:0 0 40px #c4a07822; color:white; }
        .offline-symbol { width:118px; height:118px; border-radius:50%; border:3px solid #c4a078; background:#211b15; display:flex; align-items:center; justify-content:center; margin:0 auto 23px; position:relative; }
        .offline-symbol span { font-size:61px; }
        .offline-cross { position:absolute; width:90px; height:5px; border-radius:10px; background:#ff475e; transform:rotate(-45deg); }
        .offline-tv { font-size:14px; font-weight:900; letter-spacing:3px; color:#c4a078; margin-bottom:15px; }
        .offline-title { color:white; font-size:23px; font-weight:900; margin:0 0 18px; }
        .offline-text { color:#d1dbea; font-size:15px; line-height:1.9; margin:0 0 23px; }
        .offline-retry { width:100%; border:0; border-radius:50px; padding:15px; background:#c4a078; color:#17110b; font-size:16px; font-weight:900; }
        .offline-footer { color:#c4a078; font-size:11px; letter-spacing:5px; margin-top:23px; font-weight:bold; }

        @media(max-width:360px) { .grid { gap:8px; padding:0 10px; } .channel { min-height:135px; } .nav { min-width:57px; font-size:9px; } }
        @media(min-width:650px) { .app { max-width:900px; margin:auto; } .grid { grid-template-columns:repeat(5,minmax(0,1fr)); } .hero { padding:35px; } }
      `}</style>

      {!pageReady && (
        <div className="initial-loading">
          <img src="/logo.jpg" alt="SABRI TV" />
          <div className="loader" />
          <strong>{t.loading}</strong>
        </div>
      )}

      <header className="topbar">
        <div className="brand">
          <img src="/logo.jpg" alt="SABRI TV Logo" className="brand-logo" width="43" height="43" />
          <div className="brand-name">SABRI <span>TV</span></div>
        </div>

        <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <span className="hamburger"><i /><i /><i /></span>
        </button>
      </header>

      {/* القائمة الجانبية: عناصر التواصل فقط */}
      {menuOpen && (
        <>
          <div className="menu-overlay" onClick={() => setMenuOpen(false)} />
          <aside className="side-menu">
            <div className="menu-heading">
              <strong>SABRI <span>TV</span></strong>
              <button className="menu-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">✕</button>
            </div>

            <p className="menu-caption">{t.menuCaption}</p>

            <a className="menu-link" href={SOCIAL_LINKS.email}>
              <span className="menu-icon"><MenuIcon type="contact" /></span>
              {t.contact}
            </a>
            <a className="menu-link" href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer">
              <span className="menu-icon"><MenuIcon type="facebook" /></span>
              Facebook
            </a>
            <a className="menu-link" href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer">
              <span className="menu-icon"><MenuIcon type="instagram" /></span>
              Instagram
            </a>
            <a className="menu-link" href={SOCIAL_LINKS.youtube} target="_blank" rel="noopener noreferrer">
              <span className="menu-icon"><MenuIcon type="youtube" /></span>
              YouTube
            </a>
            <a className="menu-link" href={SOCIAL_LINKS.x} target="_blank" rel="noopener noreferrer">
              <span className="menu-icon"><MenuIcon type="x" /></span>
              X
            </a>
            <button className="menu-link" onClick={() => { setMenuOpen(false); shareApp(); }}>
              <span className="menu-icon"><MenuIcon type="share" /></span>
              {t.share}
            </button>
            <a className="menu-link" href="/privacy">
              <span className="menu-icon"><MenuIcon type="privacy" /></span>
              {t.privacy}
            </a>

            <p className="menu-footer">SABRI TV © 2027</p>
          </aside>
        </>
      )}

      {tab === "home" && (
        <>
          <section className="hero">
            <small>{t.welcome}</small>
            <h1>{t.heroTitle}</h1>
            <p>{t.heroText}</p>
          </section>

          <div className="search">
            <span>⌕</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.search} />
          </div>

          <div className="section-head">
            <h2>{t.channels}</h2>
            <span className="count">{visibleChannels.length} {isArabic ? "قناة" : "Channels"}</span>
          </div>

          <div className="categories">
            {categories.map((item) => (
              <button key={item} className={`category ${category === item ? "active" : ""}`} onClick={() => setCategory(item)}>
                {item === "__all__" ? t.all : item}
              </button>
            ))}
          </div>

          <section className="grid">
            {error && channels.length === 0 ? (
              <div className="message">{error}<br /><button className="retry" onClick={loadInitialData}>{t.retry}</button></div>
            ) : visibleChannels.map((channel) => (
              <div className="channel" key={channel.id}>
                <button className={`heart ${favorites.includes(channel.id) ? "selected" : ""}`} onClick={() => toggleFavorite(channel.id)} aria-label="Add to favorites">
                  {favorites.includes(channel.id) ? "♥" : "♡"}
                </button>
                <button className="channel-open" onClick={() => openChannel(channel)}>
                  {channel.logo || channel.logo_url
                    ? <img className="logo" src={channel.logo || channel.logo_url} alt={channel.name || "Channel"} width="65" height="65" loading="lazy" decoding="async" />
                    : <div className="logo-placeholder">📺</div>}
                  <span className="channel-name">{channel.name}</span>
                  <span className="play-label">▶ {t.watchNow}</span>
                </button>
              </div>
            ))}
            {!error && visibleChannels.length === 0 && <div className="message">{t.noChannels}</div>}
          </section>
        </>
      )}

      {tab === "favorites" && (
        <>
          <div className="section-head" style={{ marginTop: 25 }}>
            <h2>{t.myFavorites}</h2>
            <span className="count">{visibleChannels.length}</span>
          </div>
          <div className="search">
            <span>⌕</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.search} />
          </div>
          <section className="grid">
            {visibleChannels.length === 0 ? <div className="message">{t.noFavorites}</div> : visibleChannels.map((channel) => (
              <div className="channel" key={channel.id}>
                <button className="heart selected" onClick={() => toggleFavorite(channel.id)} aria-label="Remove from favorites">♥</button>
                <button className="channel-open" onClick={() => openChannel(channel)}>
                  {channel.logo || channel.logo_url
                    ? <img className="logo" src={channel.logo || channel.logo_url} alt={channel.name || "Channel"} width="65" height="65" loading="lazy" decoding="async" />
                    : <div className="logo-placeholder">📺</div>}
                  <span className="channel-name">{channel.name}</span>
                  <span className="play-label">▶ {t.watchNow}</span>
                </button>
              </div>
            ))}
          </section>
        </>
      )}

      {tab === "matches" && (
        <>
          <div className="section-head" style={{ marginTop: 25 }}>
            <h2>⚽ {t.matches}</h2>
            <span className="count">{matches.length} {isArabic ? "مباراة" : "Matches"}</span>
          </div>
          <div style={{ textAlign: "center", margin: "0 15px 15px" }}>
            <button className="retry" onClick={loadMatches} disabled={matchesLoading}>
              {matchesLoading ? t.updating : "↻ " + t.refresh}
            </button>
          </div>

          {matchesLoading && matches.length === 0 ? (
            <div className="match-empty">{t.loadingMatches}</div>
          ) : matchesError ? (
            <div className="match-empty">{matchesError}<br /><button className="retry" onClick={loadMatches}>{t.retry}</button></div>
          ) : matches.length === 0 ? (
            <div className="match-empty">{t.noMatches}</div>
          ) : (
            <section className="matches-list">
              {matches.map((match) => {
                const channel = channels.find((item) => Number(item.id) === Number(match.channel_id));
                return (
                  <article className="match-card" key={match.id}>
                    <div className="match-competition">{match.competition || t.competition}</div>
                    <div className="match-teams">
                      <div className="match-team">
                        {match.team1_logo ? <img src={match.team1_logo} alt={match.team1_name} width="65" height="65" loading="lazy" decoding="async" /> : <div className="match-team-placeholder">⚽</div>}
                        <strong>{match.team1_name}</strong>
                      </div>
                      <div className="match-vs">VS</div>
                      <div className="match-team">
                        {match.team2_logo ? <img src={match.team2_logo} alt={match.team2_name} width="65" height="65" loading="lazy" decoding="async" /> : <div className="match-team-placeholder">⚽</div>}
                        <strong>{match.team2_name}</strong>
                      </div>
                    </div>
                    <div className="match-details">
                      📅 {match.match_date}<br />
                      🕒 {match.match_time ? String(match.match_time).slice(0, 5) : "--:--"}
                    </div>
                    <div className="match-channel">📺 {t.channel} {channel?.name || t.unavailable}</div>
                    <button className="match-watch" onClick={() => openMatch(match)}>▶ {t.watchMatch}</button>
                  </article>
                );
              })}
            </section>
          )}
        </>
      )}

      {tab === "settings" && (
        <section className="placeholder-page">
          <h2 className="settings-title">{t.settings}</h2>
          <div className="settings-section">
            <span className="settings-label">{t.appearance}</span>
            <div className="setting-options">
              <button className={`setting-option ${theme === "dark" ? "selected" : ""}`} onClick={() => changeTheme("dark")}><span className="setting-symbol">🌙</span>{t.dark}</button>
              <button className={`setting-option ${theme === "light" ? "selected" : ""}`} onClick={() => changeTheme("light")}><span className="setting-symbol">☀️</span>{t.light}</button>
            </div>
          </div>
          <div className="settings-section">
            <span className="settings-label">{t.language}</span>
            <div className="setting-options">
              <button className={`setting-option ${language === "ar" ? "selected" : ""}`} onClick={() => changeLanguage("ar")}><span className="setting-symbol">ع</span>العربية</button>
              <button className={`setting-option ${language === "en" ? "selected" : ""}`} onClick={() => changeLanguage("en")}><span className="setting-symbol">EN</span>English</button>
            </div>
          </div>
          <div className="settings-section">
            <span className="settings-label">{t.about}</span>
            <div className="about-title">SABRI TV</div>
            <p className="about-description">{t.description}</p>
          </div>
          <div className="settings-footer"><strong>{t.copyright}</strong>{t.madeIn}</div>
        </section>
      )}

      <nav className="bottom">
        <button className={`nav ${tab === "home" ? "active" : ""}`} onClick={() => { setTab("home"); setCategory("__all__"); setSearch(""); }}>
          <span className="nav-icon"><svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5M5.5 9.5V21h13V9.5M9 21v-7h6v7" /></svg></span>
          <span>{t.home}</span>
        </button>
        <button className={`nav ${tab === "matches" ? "active" : ""}`} onClick={() => setTab("matches")}>
          <span className="nav-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m12 7 3 2-1 4h-4L9 9zM9 9 6 8m9 1 3-1m-8 5-2 4m6-4 2 4"/></svg></span>
          <span>{t.matches}</span>
        </button>
        <button className={`nav ${tab === "favorites" ? "active" : ""}`} onClick={() => setTab("favorites")}>
          <span className="nav-icon"><svg viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11S3.2 14 3.2 8.8A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.8 2.4Z"/></svg></span>
          <span>{t.favorites}</span>
        </button>
        <button className={`nav ${tab === "settings" ? "active" : ""}`} onClick={() => setTab("settings")}>
          <span className="nav-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z"/></svg></span>
          <span>{t.settings}</span>
        </button>
      </nav>

      {!isOnline && (
        <div className="offline-overlay">
          <div className="offline-modal" role="dialog" aria-modal="true">
            <div className="offline-symbol"><span>📶</span><div className="offline-cross" /></div>
            <div className="offline-tv">SABRI TV</div>
            <h2 className="offline-title">{t.noInternet}</h2>
            <p className="offline-text">{t.offlineText}</p>
            <button className="offline-retry" onClick={retryConnection}>↻ {t.retryConnection}</button>
            <div className="offline-footer">S A B R I&nbsp; T V</div>
          </div>
        </div>
      )}
    </main>
  );
}
