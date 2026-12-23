import "./globals.css";
export const metadata = { title: "Petit Mot • Learn French" };
export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
