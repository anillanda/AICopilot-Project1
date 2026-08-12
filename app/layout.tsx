import "./globals.css";

export const metadata = {
  title: "Interview Assistant",
  description: "Focused AI assistance for interview candidates."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}