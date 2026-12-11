
export const metadata = {
  title: "SABRI TV",
  description: "شاهد قنواتك المفضلة مع SABRI TV",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, fontFamily: "Arial, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
