import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TK 鼻饰口播重写表",
  description: "观看 28 款最终视频并填写新版英文口播与字幕。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
