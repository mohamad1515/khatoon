"use client";

import { useState, type CSSProperties } from "react";

export function ProductGallery({ name, images, tone, symbol }: { name: string; images: string[]; tone: string; symbol: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index];
  return (
    <div className="gallery" style={{ "--tone": tone } as CSSProperties}>
      <div className="gallery-stage">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={current} src={current} alt={name} className="gallery-img" />
        ) : (
          <div className="food-pack food-pack--lg" role="img" aria-label={`تصویر بسته‌بندی ${name}`}>
            <span className="pack-symbol" aria-hidden="true">{symbol}</span>
            <strong>خاتون</strong>
            <small>{name}</small>
          </div>
        )}
      </div>
      {images.length > 1 && (
        <ul className="gallery-thumbs" aria-label="تصاویر محصول">
          {images.map((src, position) => (
            <li key={src}>
              <button type="button" aria-label={`نمایش تصویر ${(position + 1).toLocaleString("fa-IR")}`} aria-current={position === index} onClick={() => setIndex(position)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
