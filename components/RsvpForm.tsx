"use client";

import { useEffect, useRef, useState } from "react";

interface RsvpFormProps {
  headerText?: string;
  headerAlignment?: "left" | "center" | "right";
  whatsappNumber?: string;
  eventOptions?: string[];
  allowMultipleEvents?: boolean;
  messageTemplate?: string;
  namePlaceholder?: string;
  eventPlaceholder?: string;
  peoplePlaceholder?: string;
  buttonText?: string;
  cardBackgroundColor?: string;
  textColor?: string;
  inputBackgroundColor?: string;
  inputBorderColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  borderRadius?: number;
  headerFont?: React.CSSProperties;
  fieldFont?: React.CSSProperties;
  buttonFont?: React.CSSProperties;
  style?: React.CSSProperties;
}

export default function RsvpForm({
  headerText = "Please confirm your presence",
  headerAlignment = "center",
  whatsappNumber = "917398213399",
  eventOptions = ["Mehendi", "Sangeet", "Wedding Ceremony", "Reception"],
  allowMultipleEvents = true,
  messageTemplate = "Hi! I'd like to RSVP.\nName: {name}\nEvent(s): {events}\nNumber of People: {people}",
  namePlaceholder = "Full Name",
  eventPlaceholder = "Select Event",
  peoplePlaceholder = "No. of People",
  buttonText = "Send via WhatsApp",
  cardBackgroundColor = "rgb(255, 255, 255)",
  textColor = "rgb(110, 55, 4)",
  inputBackgroundColor = "rgb(255, 255, 255)",
  inputBorderColor = "rgb(224, 224, 224)",
  buttonColor = "rgb(24, 186, 84)",
  buttonTextColor = "rgb(255, 255, 255)",
  borderRadius = 20,
  headerFont = {
    fontFamily: '"Minion Pro Semibold", "Minion Pro Semibold Placeholder", sans-serif',
    fontSize: "17px",
    fontStyle: "normal",
    fontWeight: 600,
    letterSpacing: "0em",
    lineHeight: "1em",
    textAlign: "center",
  },
  fieldFont = {
    fontFamily: '"Minion Pro Regular", "Minion Pro Regular Placeholder", sans-serif',
    fontSize: "14px",
    fontStyle: "normal",
    fontWeight: 400,
    letterSpacing: "0em",
    lineHeight: "1em",
  },
  buttonFont = {
    fontFamily: '"Minion Pro Regular", "Minion Pro Regular Placeholder", sans-serif',
    fontSize: "17px",
    fontStyle: "normal",
    fontWeight: 400,
    letterSpacing: "0em",
    lineHeight: "1em",
  },
  style,
}: RsvpFormProps) {
  const [name, setName] = useState("");
  const [people, setPeople] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const options = (eventOptions || []).filter(Boolean);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  const toggleEvent = (opt: string) => {
    if (allowMultipleEvents) {
      setSelectedEvents((prev) =>
        prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]
      );
    } else {
      setSelectedEvents([opt]);
      setDropdownOpen(false);
    }
  };

  const isValid =
    name.trim().length > 0 &&
    selectedEvents.length > 0 &&
    people.trim().length > 0;

  const message = (messageTemplate || "")
    .replace(/\{name\}/g, name.trim())
    .replace(/\{events\}/g, selectedEvents.join(", "))
    .replace(/\{people\}/g, people.trim());

  const cleanNumber = (whatsappNumber || "").replace(/[^\d]/g, "");
  const whatsappUrl = cleanNumber
    ? `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`
    : "#";

  const eventLabel =
    selectedEvents.length > 0
      ? `${selectedEvents.length} Selected`
      : eventPlaceholder;

  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    borderRadius: Math.min(borderRadius, 12),
    border: `1px solid ${inputBorderColor}`,
    background: inputBackgroundColor,
    color: textColor,
    fontSize: 14,
    fontFamily: "inherit",
    ...fieldFont,
    outline: "none",
  };

  return (
    <div
      style={{
        width: style?.width || "100%",
        height: style?.height || "auto",
        boxSizing: "border-box",
        padding: 20,
        borderRadius,
        background: cardBackgroundColor,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        fontFamily:
          "'Gotham', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        ...style,
      }}
    >
      {headerText && (
        <div
          style={{
            fontSize: 17,
            fontWeight: 700,
            ...headerFont,
            color: textColor,
            textAlign: headerAlignment,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {headerText}
        </div>
      )}

      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={namePlaceholder}
        aria-label={namePlaceholder}
        style={inputStyle}
      />

      <div style={{ display: "flex", gap: 10 }}>
        <div ref={dropdownRef} style={{ position: "relative", flex: 1, minWidth: 0 }}>
          <button
            type="button"
            onClick={() => setDropdownOpen((o) => !o)}
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
            style={{
              ...inputStyle,
              textAlign: "left",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
              color: selectedEvents.length > 0 ? textColor : "rgba(0,0,0,0.4)",
            }}
          >
            <span
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {eventLabel}
            </span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              style={{
                flexShrink: 0,
                marginLeft: 6,
                transform: dropdownOpen ? "rotate(180deg)" : "none",
                transition: "transform 0.15s ease",
              }}
            >
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {dropdownOpen && (
            <div
              role="listbox"
              style={{
                position: "absolute",
                top: "calc(100% + 6px)",
                left: 0,
                right: 0,
                background: inputBackgroundColor,
                border: `1px solid ${inputBorderColor}`,
                borderRadius: Math.min(borderRadius, 12),
                boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                zIndex: 1000,
                maxHeight: 220,
                overflowY: "auto",
              }}
            >
              {options.length === 0 && (
                <div
                  style={{
                    padding: "10px 12px",
                    fontSize: 13,
                    color: "rgba(0,0,0,0.4)",
                  }}
                >
                  No events configured
                </div>
              )}
              {options.map((opt) => {
                const checked = selectedEvents.includes(opt);
                return (
                  <div
                    key={opt}
                    role="option"
                    aria-selected={checked}
                    onClick={() => toggleEvent(opt)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "10px 12px",
                      fontSize: 14,
                      ...fieldFont,
                      color: textColor,
                      cursor: "pointer",
                    }}
                  >
                    {allowMultipleEvents && (
                      <span
                        style={{
                          width: 16,
                          height: 16,
                          flexShrink: 0,
                          borderRadius: 4,
                          border: `1.5px solid ${
                            checked ? buttonColor : inputBorderColor
                          }`,
                          background: checked ? buttonColor : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {checked && (
                          <svg
                            width="10"
                            height="10"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M5 13l4 4L19 7"
                              stroke="#ffffff"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                    )}
                    {opt}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <select
            value={people}
            onChange={(e) => setPeople(e.target.value)}
            aria-label={peoplePlaceholder}
            style={{
              ...inputStyle,
              color: people ? textColor : "rgba(0,0,0,0.4)",
              cursor: "pointer",
            }}
          >
            <option value="" disabled>
              {peoplePlaceholder}
            </option>
            {Array.from({ length: 50 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n} style={{ color: textColor }}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <a
        href={isValid ? whatsappUrl : undefined}
        target="_blank"
        rel="noopener noreferrer"
        aria-disabled={!isValid}
        onClick={(e) => {
          if (!isValid) e.preventDefault();
        }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          width: "100%",
          boxSizing: "border-box",
          padding: "14px 16px",
          borderRadius: Math.min(borderRadius, 14),
          background: buttonColor,
          color: buttonTextColor,
          fontSize: 15,
          fontWeight: 700,
          ...buttonFont,
          textDecoration: "none",
          cursor: isValid ? "pointer" : "not-allowed",
          opacity: isValid ? 1 : 0.5,
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M17.6 6.32A7.85 7.85 0 0012.05 4a7.94 7.94 0 00-6.9 11.9L4 20l4.2-1.1a7.9 7.9 0 003.85 1h.01a7.94 7.94 0 005.54-13.58zM12.05 18.4a6.6 6.6 0 01-3.36-.92l-.24-.14-2.5.65.67-2.43-.16-.25a6.6 6.6 0 1112.24-3.5 6.55 6.55 0 01-6.65 6.6zm3.6-4.93c-.2-.1-1.17-.58-1.35-.64-.18-.07-.32-.1-.45.1-.13.2-.5.64-.62.77-.11.13-.23.14-.43.05-.2-.1-.83-.31-1.58-.98a5.9 5.9 0 01-1.1-1.36c-.11-.2-.01-.3.09-.4.09-.09.2-.23.3-.35.1-.11.13-.2.2-.33.07-.13.03-.25-.02-.35-.05-.1-.45-1.08-.61-1.48-.16-.39-.33-.33-.45-.34h-.38c-.13 0-.35.05-.53.25-.18.2-.7.68-.7 1.66 0 .98.71 1.93.81 2.06.1.13 1.4 2.14 3.4 3 .47.2.84.33 1.13.42.47.15.9.13 1.24.08.38-.06 1.17-.48 1.33-.94.17-.46.17-.86.12-.94-.05-.09-.18-.14-.38-.24z"
            fill="currentColor"
          />
        </svg>
        {buttonText}
      </a>
    </div>
  );
}
