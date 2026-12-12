
export const metadata = {
  title: "SABRI TV",
  description: "شاهد قنواتك المفضلة مع SABRI TV",

  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },

  applicationName: "SABRI TV",
  appleWebApp: {
    capable: true,
    title: "SABRI TV",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          fontFamily: "Arial, sans-serif",
          background: "#000",
        }}
      >
        {children}
      </body>
    </html>
  );
}
