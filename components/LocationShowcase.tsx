"use client";

import { useEffect, useRef, useState } from "react";
import type L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface LocationItem {
  id?: string;
  buttonLabel: string;
  coordinates: string;
  overlayLabel?: string;
  addressHeader: string;
  addressSubtext: string;
  zoom?: number;
}

interface LocationShowcaseProps {
  locations?: LocationItem[];
  mapHeight?: number;
  borderRadius?: number;
  accentColor?: string;
  overlayBackground?: string;
  overlayTextColor?: string;
  panelBackground?: string;
  panelTextColor?: string;
  buttonActiveBackground?: string;
  buttonActiveTextColor?: string;
  buttonInactiveBackground?: string;
  buttonInactiveTextColor?: string;
  buttonBorderColor?: string;
  headerFont?: React.CSSProperties;
  addressFont?: React.CSSProperties;
  buttonFont?: React.CSSProperties;
  labelFont?: React.CSSProperties;
  style?: React.CSSProperties;
}

const DEFAULT_LOCATIONS: LocationItem[] = [
  {
    id: "kB9sQ_Os7",
    buttonLabel: "Location 1",
    coordinates: "19.2183, 72.9781",
    overlayLabel: "Nearby Location",
    addressHeader: "Venue Name",
    addressSubtext:
      "M10\ngeomatrix\nsilver crest kamote \n9819200906 M10\ngeomatrix\nsilver crest kamote \n9819200906",
    zoom: 14,
  },
  {
    id: "MzutNyPxf",
    buttonLabel: "Location 2",
    coordinates: "19.0760, 72.8777",
    overlayLabel: "Nearby Location",
    addressHeader: "Venue Name",
    addressSubtext: "Full street address, city, state, ZIP",
    zoom: 14,
  },
  {
    id: "yjoH8qoH5",
    buttonLabel: "Location",
    coordinates: "19.2183, 72.9781",
    overlayLabel: "Nearby Location",
    addressHeader: "Venue Name",
    addressSubtext: "Full street address",
    zoom: 14,
  },
  {
    id: "jdxGRgwCI",
    buttonLabel: "Location",
    coordinates: "19.2183, 72.9781",
    overlayLabel: "Nearby Location",
    addressHeader: "Venue Name",
    addressSubtext: "Full street address",
    zoom: 14,
  },
];

function parseCoords(str?: string): [number, number] | null {
  const parts = (str || "").split(",").map((s) => s.trim());
  if (parts.length !== 2) return null;
  const lat = parseFloat(parts[0]);
  const lng = parseFloat(parts[1]);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return [lat, lng];
}

function createPinIcon(leaflet: typeof L, color: string) {
  return leaflet.divIcon({
    className: "location-showcase-pin",
    html: `<svg width="30" height="40" viewBox="0 0 30 40" xmlns="http://www.w3.org/2000/svg">
      <path d="M15 0C6.716 0 0 6.716 0 15c0 10.5 15 25 15 25s15-14.5 15-25C30 6.716 23.284 0 15 0z" fill="${color}"/>
      <circle cx="15" cy="15" r="5.5" fill="#ffffff"/>
    </svg>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -40],
  });
}

export default function LocationShowcase({
  locations = DEFAULT_LOCATIONS,
  mapHeight = 320,
  borderRadius = 16,
  accentColor = "rgb(234, 67, 53)",
  overlayBackground = "rgba(0, 0, 0, 0.55)",
  overlayTextColor = "rgb(255, 255, 255)",
  panelBackground = "rgb(232, 192, 137)",
  panelTextColor = "rgb(110, 55, 4)",
  buttonActiveBackground = "rgb(179, 116, 67)",
  buttonActiveTextColor = "rgb(255, 255, 255)",
  buttonInactiveBackground = "rgb(255, 255, 255)",
  buttonInactiveTextColor = "rgb(110, 55, 4)",
  buttonBorderColor = "rgb(208, 208, 208)",
  headerFont = {
    fontFamily: '"Minion Pro Semibold", "Minion Pro Semibold Placeholder", sans-serif',
    fontSize: "19px",
    fontStyle: "normal",
    fontWeight: 600,
    letterSpacing: "0em",
    lineHeight: "1.3em",
  },
  addressFont = {
    fontFamily: '"Minion Pro Medium", "Minion Pro Medium Placeholder", sans-serif',
    fontSize: "15px",
    fontStyle: "normal",
    fontWeight: 500,
    letterSpacing: "0em",
    lineHeight: "1.4em",
  },
  buttonFont = {
    fontFamily: '"Minion Pro Bold", "Minion Pro Bold Placeholder", sans-serif',
    fontSize: "15px",
    fontStyle: "normal",
    fontWeight: 700,
    letterSpacing: "0em",
    lineHeight: "1em",
  },
  labelFont = {
    fontFamily: '"Inter", "Inter Placeholder", sans-serif',
    fontSize: "13px",
    fontStyle: "normal",
    fontWeight: 400,
    letterSpacing: "0em",
    lineHeight: "1.3em",
  },
  style,
}: LocationShowcaseProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [isWide, setIsWide] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const leafletRef = useRef<typeof L | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const userInteractedRef = useRef(false);

  const safeIdx = Math.min(selectedIdx, Math.max(locations.length - 1, 0));
  const current = locations[safeIdx];

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (typeof w === "number") setIsWide(w >= 768);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const mapContainer = mapElRef.current;
    if (!mapContainer) return;
    let cancelled = false;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;

    const waitUntilNear = () =>
      new Promise<void>((resolve) => {
        if (typeof IntersectionObserver === "undefined") {
          resolve();
          return;
        }
        io = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              io?.disconnect();
              io = null;
              resolve();
            }
          },
          { rootMargin: "400px" }
        );
        io.observe(mapContainer);
      });

    waitUntilNear()
      .then(() => import("leaflet"))
      .then((mod) => {
        if (cancelled || !mapElRef.current || mapRef.current) return;
        const leaflet = mod.default || (mod as unknown as typeof L);
        leafletRef.current = leaflet;

        const coords = parseCoords(current?.coordinates) || [20.5937, 78.9629];
        const map = leaflet
          .map(mapElRef.current, {
            zoomControl: true,
            attributionControl: false,
            scrollWheelZoom: false,
            dragging: false,
            touchZoom: false,
            doubleClickZoom: false,
            boxZoom: false,
            keyboard: false,
          })
          .setView(coords, current?.zoom || 14);

        mapRef.current = map;
        leaflet
          .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
          })
          .addTo(map);

        markerRef.current = leaflet
          .marker(coords, { icon: createPinIcon(leaflet, accentColor) })
          .addTo(map);

        const enableMap = () => {
          map.dragging.enable();
          map.scrollWheelZoom.enable();
          map.touchZoom.enable();
          map.doubleClickZoom.enable();
          map.boxZoom.enable();
          map.keyboard.enable();
          map.off("click", enableMap);
          userInteractedRef.current = true;
          setInteractive(true);
        };
        map.on("click", enableMap);

        if (mapElRef.current && typeof ResizeObserver !== "undefined") {
          ro = new ResizeObserver(() => {
            if (mapRef.current && !userInteractedRef.current) {
              mapRef.current.invalidateSize();
              const c = parseCoords(current?.coordinates) || [20.5937, 78.9629];
              mapRef.current.setView(c, current?.zoom || 14);
            }
          });
          ro.observe(mapElRef.current);
        }
      });

    return () => {
      cancelled = true;
      io?.disconnect();
      ro?.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current || !current) return;
    const coords = parseCoords(current.coordinates);
    if (coords) {
      mapRef.current.setView(coords, current.zoom || 14);
      if (markerRef.current) {
        markerRef.current.setLatLng(coords);
        if (leafletRef.current) {
          markerRef.current.setIcon(createPinIcon(leafletRef.current, accentColor));
        }
      }
    }
  }, [safeIdx, current, accentColor]);

  const handleRecenter = () => {
    if (!mapRef.current || !current) return;
    const coords = parseCoords(current.coordinates);
    if (coords) mapRef.current.setView(coords, current.zoom || 14);
  };

  const handleCopy = () => {
    if (!current) return;
    const full = [current.addressHeader, current.addressSubtext]
      .filter(Boolean)
      .join(" — ");
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(full).then(() => {
        setCopied(true);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
      });
    }
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const mapsHref = current
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        current.coordinates || ""
      )}`
    : "#";

  const overlayBadge = current?.overlayLabel ? (
    <div
      style={{
        position: "absolute",
        top: 12,
        right: 12,
        maxWidth: "45%",
        padding: "8px 14px",
        borderRadius: 8,
        background: overlayBackground,
        color: overlayTextColor,
        fontSize: 13,
        fontWeight: 600,
        textAlign: "center",
        lineHeight: 1.3,
        ...labelFont,
        pointerEvents: "none",
        zIndex: 500,
      }}
    >
      {current.overlayLabel}
    </div>
  ) : null;

  const googleMapsLink = (
    <a
      href={mapsHref}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        position: "absolute",
        bottom: 12,
        right: 12,
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "8px 12px",
        borderRadius: 8,
        background: overlayBackground,
        color: overlayTextColor,
        fontSize: 13,
        fontWeight: 600,
        ...labelFont,
        textDecoration: "none",
        zIndex: 500,
      }}
    >
      Open in Google Maps
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M7 17L17 7M17 7H8M17 7V16"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );

  const tapPrompt = !interactive ? (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)",
        padding: "8px 14px",
        borderRadius: 20,
        background: "rgba(0, 0, 0, 0.6)",
        color: "#ffffff",
        fontSize: 12,
        fontWeight: 600,
        ...labelFont,
        whiteSpace: "nowrap",
        pointerEvents: "none",
        zIndex: 500,
        transition: "opacity 0.2s ease-out",
      }}
    >
      Tap to interact with map
    </div>
  ) : null;

  const recenterButton = (
    <button
      type="button"
      onClick={handleRecenter}
      aria-label="Recenter map on location"
      title="Recenter"
      style={{
        position: "absolute",
        bottom: 12,
        left: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 34,
        height: 34,
        borderRadius: 8,
        border: "none",
        background: overlayBackground,
        color: overlayTextColor,
        cursor: "pointer",
        zIndex: 500,
      }}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 3v3m0 12v3m9-9h-3M6 12H3m15 0a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );

  const mapNode = (
    <div
      ref={mapElRef}
      style={{ width: "100%", height: "100%" }}
      aria-label={`Map showing ${current?.buttonLabel || "location"}`}
      role="region"
    />
  );

  const addressContent = current ? (
    <>
      <div style={{ fontSize: 18, fontWeight: 700, ...headerFont, marginBottom: 6 }}>
        {current.addressHeader}
      </div>
      <div
        style={{
          fontSize: 14,
          ...addressFont,
          opacity: 0.8,
          whiteSpace: "pre-line",
        }}
      >
        {current.addressSubtext}
      </div>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy address to clipboard"
        style={{
          position: "absolute",
          bottom: 16,
          right: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 32,
          height: 32,
          borderRadius: 8,
          border: "none",
          background: "rgba(255,255,255,0.12)",
          color: panelTextColor,
          cursor: "pointer",
        }}
      >
        {copied ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <rect
              x="9"
              y="9"
              width="11"
              height="11"
              rx="2"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M5 15V5a2 2 0 0 1 2-2h10"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        )}
      </button>
    </>
  ) : null;

  const panelBaseStyle: React.CSSProperties = {
    position: "relative",
    width: "100%",
    padding: "20px 56px 20px 24px",
    borderRadius,
    background: panelBackground,
    color: panelTextColor,
    textAlign: "left",
    boxSizing: "border-box",
  };

  if (isWide) {
    return (
      <div
        ref={rootRef}
        style={{
          width: style?.width || "100%",
          height: style?.height || "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "stretch",
          gap: 24,
          fontFamily:
            "'Gotham', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          ...style,
        }}
      >
        <div
          style={{
            position: "relative",
            flex: "1 1 50%",
            minHeight: mapHeight,
            borderRadius,
            overflow: "hidden",
          }}
        >
          {mapNode}
          {tapPrompt}
          {overlayBadge}
          {googleMapsLink}
          {recenterButton}
        </div>
        <div
          style={{
            flex: "1 1 50%",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            justifyContent: "flex-start",
          }}
        >
          {current && (
            <div style={{ ...panelBaseStyle, flex: 1 }}>{addressContent}</div>
          )}
          {locations.length > 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {locations.map((loc, idx) => {
                const active = idx === safeIdx;
                return (
                  <button
                    key={loc.id || idx}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    style={{
                      width: "100%",
                      padding: "14px 16px",
                      borderRadius,
                      border: `1px solid ${
                        active ? buttonActiveBackground : buttonBorderColor
                      }`,
                      background: active
                        ? buttonActiveBackground
                        : buttonInactiveBackground,
                      color: active
                        ? buttonActiveTextColor
                        : buttonInactiveTextColor,
                      fontSize: 14,
                      fontWeight: 600,
                      ...buttonFont,
                      cursor: "pointer",
                      transition: "background 0.15s ease, color 0.15s ease",
                      boxSizing: "border-box",
                    }}
                  >
                    {loc.buttonLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      style={{
        width: style?.width || "100%",
        height: style?.height || "100%",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        fontFamily:
          "'Gotham', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: mapHeight,
          borderRadius,
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        {mapNode}
        {tapPrompt}
        {overlayBadge}
        {googleMapsLink}
        {recenterButton}
      </div>
      {current && (
        <div style={{ ...panelBaseStyle, flexShrink: 0 }}>{addressContent}</div>
      )}
      {locations.length > 1 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 12,
          }}
        >
          {locations.map((loc, idx) => {
            const active = idx === safeIdx;
            const spanFull =
              locations.length % 2 === 1 && idx === locations.length - 1;
            return (
              <button
                key={loc.id || idx}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                style={{
                  gridColumn: spanFull ? "1 / -1" : undefined,
                  padding: "14px 16px",
                  borderRadius,
                  border: `1px solid ${
                    active ? buttonActiveBackground : buttonBorderColor
                  }`,
                  background: active
                    ? buttonActiveBackground
                    : buttonInactiveBackground,
                  color: active
                    ? buttonActiveTextColor
                    : buttonInactiveTextColor,
                  fontSize: 14,
                  fontWeight: 600,
                  ...buttonFont,
                  cursor: "pointer",
                  transition: "background 0.15s ease, color 0.15s ease",
                }}
              >
                {loc.buttonLabel}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
