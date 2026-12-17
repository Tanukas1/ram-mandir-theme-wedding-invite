"use client";

import { useRef, useState } from "react";
import { motion, useAnimationFrame, useMotionValue } from "framer-motion";

interface GalleryItem {
  className: string;
  src: string;
  width: number;
  height: number;
  alt?: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    className: "framer-m7l6la",
    src: "/assets/images/Bqgd6mCInGuKi2DkoylipkjZttQ.webp",
    width: 462,
    height: 662,
    alt: "Couple portrait 1",
  },
  {
    className: "framer-h1uwyh",
    src: "/assets/images/xx4y0hmowXnxGqMdaJGre6xiLNM.webp",
    width: 424,
    height: 606,
    alt: "Couple portrait 2",
  },
  {
    className: "framer-ccksxn",
    src: "/assets/images/vMtYMMpb3RXorGzKKQ7HrjYVc.webp",
    width: 382,
    height: 546,
    alt: "Couple portrait 3",
  },
  {
    className: "framer-u6wnf6",
    src: "/assets/images/sjHDfRZ61KmVp6cmbH6fTVWk8wQ.webp",
    width: 333,
    height: 475,
    alt: "Couple portrait 4",
  },
  {
    className: "framer-2oy5hi",
    src: "/assets/images/X2k4WiGTIyjwCt0kYjvNFw6Ew.webp",
    width: 323,
    height: 462,
    alt: "Couple portrait 5",
  },
];

export default function GalleryTicker() {
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [hovered, setHovered] = useState(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);

  // One cycle width: 5 items of 180px + 5 gaps of 15px = 975px
  const gap = 15;
  const itemWidth = 180;
  const cycleWidth = GALLERY_ITEMS.length * (itemWidth + gap);

  useAnimationFrame((_, delta) => {
    if (isDraggingRef.current) return;
    // velocity 70 px/s, slows down on hover (hoverModifier=100 in Framer slows or keeps)
    const velocity = hovered ? 25 : 70;
    let next = x.get() - (velocity * delta) / 1000;
    if (next <= -cycleWidth) {
      next += cycleWidth;
    } else if (next > 0) {
      next -= cycleWidth;
    }
    x.set(next);
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = x.get();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    let next = dragStartOffsetRef.current + dx;
    while (next <= -cycleWidth) next += cycleWidth;
    while (next > 0) next -= cycleWidth;
    x.set(next);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const repeated = [...GALLERY_ITEMS, ...GALLERY_ITEMS, ...GALLERY_ITEMS];

  return (
    <div
      className="framer-14cdbw5"
      data-framer-name="Images"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        cursor: "grab",
        touchAction: "pan-y",
        userSelect: "none",
      }}
    >
      <motion.div
        ref={trackRef}
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "nowrap",
          alignItems: "center",
          gap: `${gap}px`,
          x,
          willChange: "transform",
        }}
      >
        {repeated.map((item, idx) => (
          <div
            key={idx}
            className={item.className}
            style={{
              flexShrink: 0,
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "inherit",
              }}
              data-framer-background-image-wrapper="true"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt || ""}
                width={item.width}
                height={item.height}
                draggable={false}
                style={{
                  display: "block",
                  width: "100%",
                  height: "100%",
                  borderRadius: "inherit",
                  objectPosition: "center",
                  objectFit: "cover",
                }}
              />
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
