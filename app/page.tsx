import type { Metadata } from "next";
import { ReviewBoard } from "./review-board";

export const metadata: Metadata = {
  title: "TK 鼻饰口播重写表",
  description: "逐款观看最终视频并填写新版英文口播与字幕。",
};

export default function Home() {
  return <ReviewBoard />;
}
