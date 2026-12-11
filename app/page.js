
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadChannels() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("channels")
      .select("*");

    if (error) {
      setError("تعذر تحميل القنوات. تحقق من الاتصال بقاعدة البيانات.");
    } else {
      setChannels(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadChannels();
  }, []);

  function openChannel(channel) {
    const streamUrl = channel.url || channel.stream_url || channel.link;

    if (!streamUrl) {
      alert("رابط هذه القناة غير متوفر");
      return;
    }

    const playerUrl =
      "sabri-player://play?url=" +
      encodeURIComponent(streamUrl) +
      "&name=" +
      encodeURIComponent(channel.name || "SABRI TV");

    window.location.href = playerUrl;
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080d18",
      color: "white",
      padding: "20px",
      direction: "rtl"
    }}>
      <header style={{ textAlign: "center", padding: "25px 0" }}>
        <h1 style={{ color: "#16d6a0", fontSize: "32px" }}>
          SABRI TV
        </h1>
        <p style={{ color: "#aaa" }}>
          عالمك لمشاهدة القنوات التلفزيونية
        </p>
      </header>

      <h2 style={{ marginBottom: "20px" }}>القنوات التلفزيونية</h2>

      {loading && <p>جارٍ تحميل القنوات...</p>}

      {error && (
        <div>
          <p style={{ color: "#ff6868" }}>{error}</p>
          <button onClick={loadChannels}>إعادة المحاولة</button>
        </div>
      )}

      {!loading && !error && channels.length === 0 && (
        <p style={{ color: "#aaa" }}>لا توجد قنوات حالياً.</p>
      )}

      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(145px, 1fr))",
        gap: "14px"
      }}>
        {channels.map((channel) => (
          <button
            key={channel.id}
            onClick={() => openChannel(channel)}
            style={{
              background: "#151f30",
              border: "1px solid #26354a",
              borderRadius: "14px",
              padding: "15px 10px",
              color: "white",
              cursor: "pointer",
              minHeight: "150px"
            }}
          >
            {channel.logo ? (
              <img
                src={channel.logo}
                alt={channel.name}
                style={{
                  width: "65px",
                  height: "65px",
                  objectFit: "contain",
                  marginBottom: "10px"
                }}
              />
            ) : (
              <div style={{ fontSize: "35px", marginBottom: "10px" }}>
                📺
              </div>
            )}

            <div style={{ fontWeight: "bold" }}>
              {channel.name}
            </div>

            <div style={{
              color: "#16d6a0",
              fontSize: "12px",
              marginTop: "10px"
            }}>
              مشاهدة القناة
            </div>
          </button>
        ))}
      </section>
    </main>
  );
}
