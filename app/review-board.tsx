"use client";

import { useEffect, useMemo, useState } from "react";
import { products } from "./products";

type Draft = { script: string; note: string; done: boolean };
type DraftMap = Record<string, Draft>;

const STORAGE_KEY = "tk-voiceover-review-20260814-v1";
const emptyDraft = (): Draft => ({ script: "", note: "", done: false });

export function ReviewBoard() {
  const [drafts, setDrafts] = useState<DraftMap>({});
  const [reviewer, setReviewer] = useState("");
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      setDrafts(saved.drafts || {});
      setReviewer(saved.reviewer || "");
    } catch {
      setDrafts({});
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ reviewer, drafts }));
  }, [drafts, reviewer, ready]);

  const visible = useMemo(
    () => products.filter((product) => product.sku.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );
  const completed = products.filter((product) => drafts[product.sku]?.done).length;

  const update = (sku: string, patch: Partial<Draft>) => {
    setDrafts((current) => ({
      ...current,
      [sku]: { ...(current[sku] || emptyDraft()), ...patch },
    }));
  };

  const exportData = () => {
    const payload = {
      title: "TK 鼻饰新版口播字幕填写结果",
      reviewer: reviewer.trim(),
      exported_at: new Date().toISOString(),
      completed_count: completed,
      total_count: products.length,
      products: products.map((product) => ({
        sku: product.sku,
        template: product.template,
        current_script: product.currentScript,
        revised_script: drafts[product.sku]?.script.trim() || "",
        note: drafts[product.sku]?.note.trim() || "",
        complete: Boolean(drafts[product.sku]?.done),
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `TK口播字幕填写_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main>
      <header className="hero">
        <div className="eyebrow">VOICEOVER EDIT DESK · 28 FINAL CUTS</div>
        <h1>看视频，重写一句<br /><em>真正想让用户听见的话</em></h1>
        <p className="intro">逐款播放最终版视频，在右侧填写新版英文口播/字幕。内容会自动保存在当前浏览器；全部填写后请下载结果文件并发回。</p>
        <div className="toolbar">
          <label className="field compact"><span>填写人</span><input value={reviewer} onChange={(event) => setReviewer(event.target.value)} placeholder="请输入姓名" /></label>
          <label className="field compact search"><span>查找产品</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="输入 BS 编码" /></label>
          <button className="export" onClick={exportData}>下载填写结果</button>
        </div>
        <div className="progress" aria-label={`已完成 ${completed} / ${products.length}`}>
          <div className="progress-copy"><strong>{completed}</strong><span>/ {products.length} 已完成</span></div>
          <div className="progress-track"><i style={{ width: `${(completed / products.length) * 100}%` }} /></div>
          <span className="saved">● 自动保存中</span>
        </div>
      </header>

      <section className="guide">
        <b>填写规则</b>
        <span>口播要与画面内容一致</span><span>英文自然、像真人推荐</span><span>控制在原视频时长内</span><span>填完勾选“本款完成”</span>
      </section>

      <section className="cards">
        {visible.map((product, index) => {
          const draft = drafts[product.sku] || emptyDraft();
          return (
            <article className={`card ${draft.done ? "is-done" : ""}`} key={product.sku}>
              <div className="card-head">
                <div><span className="number">{String(index + 1).padStart(2, "0")}</span><h2>{product.sku}</h2></div>
                <span className={`template t-${product.template}`}>结构 {product.template}</span>
              </div>
              <div className="card-grid">
                <div className="video-wrap">
                  <video controls preload="metadata" playsInline src={`/videos/${product.sku}.mp4`} />
                  <span>FINAL CUT</span>
                </div>
                <div className="editor">
                  <div className="current"><span>当前口播 / 字幕</span><p>{product.currentScript}</p></div>
                  <label className="field script"><span>新版英文口播 / 字幕 <b>必填</b></span><textarea value={draft.script} onChange={(event) => update(product.sku, { script: event.target.value })} placeholder="请在这里填写完整英文文案……" /></label>
                  <label className="field"><span>修改说明 <small>选填</small></span><input value={draft.note} onChange={(event) => update(product.sku, { note: event.target.value })} placeholder="例如：开头更直接、强调佩戴效果" /></label>
                  <label className="done"><input type="checkbox" checked={draft.done} onChange={(event) => update(product.sku, { done: event.target.checked })} /><span>本款填写完成</span></label>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <footer><b>填完别忘了下载结果文件</b><span>换浏览器或换设备不会同步，请在当前设备完成并导出。</span></footer>
    </main>
  );
}
