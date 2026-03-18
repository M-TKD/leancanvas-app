import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ConceptFlow | AIと一緒にビジネスコンセプトを設計",
  description:
    "リーンキャンバス・ペルソナ設計・カスタマージャーニーをAIと対話しながら構築するアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}
