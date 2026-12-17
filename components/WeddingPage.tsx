"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import InvitationLayout, {
  type BreakpointKey,
  useBreakpoint,
} from "./InvitationLayout";
import OpeningCover from "./OpeningCover";
import SmoothScroll from "./SmoothScroll";
import FlockingBirds from "./FlockingBirds";
import HangingBell from "./HangingBell";
import WebGLFlag from "./WebGLFlag";
import ScrollFillText from "./ScrollFillText";
import GalleryTicker from "./GalleryTicker";
import LocationShowcase from "./LocationShowcase";
import RsvpForm from "./RsvpForm";
import CountdownTimer from "./CountdownTimer";
import MusicButton from "./MusicButton";

interface EventItem {
  cardClass: string;
  dataClass: string;
  titleClass: string;
  detailsClass: string;
  dateClass: string;
  venueClass: string;
  timeClass: string;
  name: string;
  title: string;
  date: string;
  venue: string;
  time: string;
  fromLeft: boolean;
  delay: number;
}

const EVENTS: EventItem[] = [
  {
    cardClass: "framer-1mgxbj8",
    dataClass: "framer-3sx2lp",
    titleClass: "framer-jeng2p",
    detailsClass: "framer-15taxs9",
    dateClass: "framer-1r7rgu5",
    venueClass: "framer-16cdduq",
    timeClass: "framer-1o2ttrc",
    name: "Event 1",
    title: "Ring Ceremony",
    date: "29th Aug 2026, Friday",
    venue: "Pune, Maharashtra",
    time: "6 Pm Onwards",
    fromLeft: true,
    delay: 0,
  },
  {
    cardClass: "framer-12ylq6h",
    dataClass: "framer-30c07i",
    titleClass: "framer-kmncsp",
    detailsClass: "framer-1k0ivoq",
    dateClass: "framer-kq1ud1",
    venueClass: "framer-99e1nh",
    timeClass: "framer-wr91l1",
    name: "Event 2",
    title: "Haldi & Mehendi",
    date: "29th Aug 2026, Friday",
    venue: "Pune, Maharashtra",
    time: "6 Pm Onwards",
    fromLeft: false,
    delay: 0.1,
  },
  {
    cardClass: "framer-rh6hog",
    dataClass: "framer-1gm13n4",
    titleClass: "framer-vmc1j3",
    detailsClass: "framer-1t738e0",
    dateClass: "framer-5g6nz0",
    venueClass: "framer-1xmeq8",
    timeClass: "framer-esds5q",
    name: "Event 3",
    title: " Mayra",
    date: "29th Aug 2026, Friday",
    venue: "Pune, Maharashtra",
    time: "6 Pm Onwards",
    fromLeft: true,
    delay: 0,
  },
  {
    cardClass: "framer-1mht2qj",
    dataClass: "framer-13b6nby",
    titleClass: "framer-uuldx",
    detailsClass: "framer-wlrc99",
    dateClass: "framer-h5gj8y",
    venueClass: "framer-14681tu",
    timeClass: "framer-fotod9",
    name: "Event 4",
    title: "Sangeet Night",
    date: "29th Aug 2026, Friday",
    venue: "Pune, Maharashtra",
    time: "6 Pm Onwards",
    fromLeft: false,
    delay: 0.1,
  },
  {
    cardClass: "framer-1d364ys",
    dataClass: "framer-12a4ka3",
    titleClass: "framer-1judz18",
    detailsClass: "framer-o70w53",
    dateClass: "framer-35wu46",
    venueClass: "framer-1f5jm2k",
    timeClass: "framer-89yf8n",
    name: "Event 5",
    title: "Wedding",
    date: "29th Aug 2026, Friday",
    venue: "Pune, Maharashtra",
    time: "6 Pm Onwards",
    fromLeft: true,
    delay: 0,
  },
  {
    cardClass: "framer-12w30e6",
    dataClass: "framer-1acyba0",
    titleClass: "framer-hmuvt6",
    detailsClass: "framer-17qzr6c",
    dateClass: "framer-p4otpk",
    venueClass: "framer-1i1rrgo",
    timeClass: "framer-1dapwiv",
    name: "Event 6",
    title: "Reception",
    date: "29th Aug 2026, Friday",
    venue: "Pune, Maharashtra",
    time: "6 Pm Onwards",
    fromLeft: false,
    delay: 0.1,
  },
];

function BackgroundImageLayer({
  src,
  alt = "",
  fit = "fill",
  positionX = "center",
  positionY = "center",
  width,
  height,
}: {
  src: string;
  alt?: string;
  fit?: "fill" | "fit";
  positionX?: string;
  positionY?: string;
  width?: number;
  height?: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        borderRadius: "inherit",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      }}
      data-framer-background-image-wrapper="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        decoding="async"
        src={src}
        alt={alt}
        width={width}
        height={height}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          borderRadius: "inherit",
          objectPosition: `${positionX} ${positionY}`,
          objectFit: fit === "fit" ? "contain" : "cover",
        }}
      />
    </div>
  );
}

function getBellProximity(bp: BreakpointKey): number {
  switch (bp) {
    case "laptop1515":
      return 200.826;
    case "tablet834":
      return 110.553;
    case "tablet960":
      return 127.256;
    case "laptop1280":
      return 169.674;
    case "desktop1920":
      return 254.512;
    case "tablet768":
      return 101.805;
    default:
      return 57;
  }
}

function getCountdownScale(bp: BreakpointKey): number {
  switch (bp) {
    case "laptop1515":
      return 1.761628;
    case "tablet834":
      return 0.969767;
    case "tablet960":
      return 1.116279;
    case "laptop1280":
      return 1.488372;
    case "desktop1920":
      return 2.232558;
    case "tablet768":
      return 0.893023;
    default:
      return 0.5;
  }
}

function getStoryFontSize(bp: BreakpointKey): string {
  switch (bp) {
    case "laptop1515":
      return "45.802px";
    case "tablet834":
      return "25.214px";
    case "tablet960":
      return "29.023px";
    case "laptop1280":
      return "38.698px";
    case "desktop1920":
      return "58.047px";
    case "tablet768":
      return "23.219px";
    default:
      return "15px";
  }
}

function getHeroNameStyle(
  bp: BreakpointKey,
  role: "couple" | "weds"
): React.CSSProperties {
  if (role === "couple") {
    const mult =
      bp === "laptop1515"
        ? 3.48
        : bp === "laptop1280"
        ? 3.38
        : bp === "desktop1920"
        ? 2.68
        : null;
    if (mult !== null) {
      return {
        fontFamily: '"Gelgira Regular", "Gelgira Regular Placeholder", sans-serif',
        fontFeatureSettings: "'blwf' on, 'cv03' on, 'cv04' on, 'cv09' on, 'cv11' on",
        fontSize: `calc(var(--framer-root-font-size, 1rem) * ${mult})`,
        lineHeight: "1em",
        textAlign: "center",
        color: "rgba(171, 86, 38, 0.72)",
      };
    }
    return {
      ["--framer-text-alignment" as string]: "center",
      ["--framer-text-color" as string]: "rgba(171, 86, 38, 0.72)",
    };
  }
  const mult =
    bp === "laptop1515"
      ? 1.8
      : bp === "laptop1280"
      ? 1.7
      : bp === "desktop1920"
      ? 1.5
      : null;
  if (mult !== null) {
    return {
      fontFamily: '"Omeliana Regular", "Omeliana Regular Placeholder", sans-serif',
      fontFeatureSettings: "'blwf' on, 'cv03' on, 'cv04' on, 'cv09' on, 'cv11' on",
      fontSize: `calc(var(--framer-root-font-size, 1rem) * ${mult})`,
      lineHeight: "1em",
      textAlign: "center",
      color: "rgba(171, 86, 38, 0.72)",
    };
  }
  return {
    ["--framer-text-alignment" as string]: "center",
    ["--framer-text-color" as string]: "rgba(171, 86, 38, 0.72)",
  };
}

function WeddingContent({ opened }: { opened: boolean }) {
  const bp = useBreakpoint();
  const isMobile = bp === "mobile";
  const heroBannerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroBannerRef,
    offset: ["start start", "end start"],
  });

  const groomParallaxOpacity = useTransform(heroScrollProgress, [0, 1], [1, 0.3]);
  const groomParallaxRotate = useTransform(heroScrollProgress, [0, 1], [0, 36]);
  const groomParallaxScale = useTransform(heroScrollProgress, [0, 1], [1, 0.5]);

  const wedsParallaxRotate = useTransform(heroScrollProgress, [0, 1], [0, -36]);
  const brideParallaxRotate = useTransform(heroScrollProgress, [0, 1], [0, -36]);

  const bellProximity = getBellProximity(bp);
  const bellFrameSrc =
    bp === "tablet960" ||
    bp === "laptop1280" ||
    bp === "laptop1515" ||
    bp === "desktop1920"
      ? "/assets/images/XEME29GdiyV3RDHfslzLVTpFP1g.webp"
      : "/assets/images/Y6Fdke7ERBoQcnHXW1RLN1E.webp";

  const usesSmallBellFrame =
    bp === "mobile" || bp === "tablet768" || bp === "tablet834";

  const venueBgSrc = isMobile
    ? "/assets/images/9IbYD79ygwHmLzHqe4gH2Dxdbw.png"
    : "/assets/images/are7oBx1tbG76Oy5UqSq8sFoJ4.png";

  const coupleHeroIsCustom =
    bp === "laptop1280" || bp === "laptop1515" || bp === "desktop1920";

  return (
    <>
      <div className="framer-nbv0wb-container" data-framer-name="Smooth Scroll">
        <SmoothScroll intensity={60} />
      </div>

      <div className="framer-1iq8sm8" data-framer-name="Sub Group">
        {/* SECTION 1 - DETAILS & EVENT */}
        <div className="framer-oppv4" data-framer-name="Section 1 - Details & Event">
          <div className="framer-10uck4n" data-framer-name="Details">
            <div
              className="framer-10dkabq"
              data-framer-name="Ignore Invitation Banner Wrapper"
              id="2nd-hero-banner"
            />
            <div
              ref={heroBannerRef}
              className="framer-69rbq6"
              data-framer-name="Ignore Opening Hero Banner"
              id="hero-banner"
            />

            <div className="framer-1some5y" data-framer-name="Main 1 - Details">
              {/* Couple Name Hero */}
              <div
                className="framer-1cq5orb"
                data-framer-name="Couple Name"
                style={
                  bp === "tablet960"
                    ? undefined
                    : { transform: "translateX(-50%)" }
                }
              >
                <motion.div
                  style={{
                    width: "100%",
                    opacity: groomParallaxOpacity,
                    rotate: groomParallaxRotate,
                    scale: groomParallaxScale,
                  }}
                >
                  <motion.div
                    className="framer-14biql6"
                    data-framer-name="Groom"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 1, rotate: 40, scale: 1, x: 0, y: 862 }}
                    animate={
                      opened
                        ? { opacity: 1, rotate: 0, scale: 1, x: 0, y: 0 }
                        : { opacity: 1, rotate: 40, scale: 1, x: 0, y: 862 }
                    }
                    transition={{
                      type: "spring",
                      bounce: 0.2,
                      delay: 1,
                      duration: 6.5,
                    }}
                  >
                    <p
                      className={
                        coupleHeroIsCustom
                          ? "framer-text"
                          : "framer-text framer-styles-preset-n5blep"
                      }
                      dir="auto"
                      style={getHeroNameStyle(bp, "couple")}
                    >
                      Akash
                    </p>
                  </motion.div>
                </motion.div>

                <motion.div
                  style={{
                    width: "100%",
                    opacity: groomParallaxOpacity,
                    rotate: wedsParallaxRotate,
                    scale: groomParallaxScale,
                  }}
                >
                  <motion.div
                    className="framer-tdbcdy"
                    data-framer-name="Joining Text"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 1, rotate: 33, scale: 1, x: 0, y: 785 }}
                    animate={
                      opened
                        ? { opacity: 1, rotate: 0, scale: 1, x: 0, y: 0 }
                        : { opacity: 1, rotate: 33, scale: 1, x: 0, y: 785 }
                    }
                    transition={{
                      type: "spring",
                      bounce: 0.2,
                      delay: 1,
                      duration: 6.7,
                    }}
                  >
                    <p
                      className={
                        coupleHeroIsCustom
                          ? "framer-text"
                          : "framer-text framer-styles-preset-1litx5m"
                      }
                      dir="auto"
                      style={getHeroNameStyle(bp, "weds")}
                    >
                      weds
                    </p>
                  </motion.div>
                </motion.div>

                <motion.div
                  style={{
                    width: "100%",
                    opacity: groomParallaxOpacity,
                    rotate: brideParallaxRotate,
                    scale: groomParallaxScale,
                  }}
                >
                  <motion.div
                    className="framer-1why72u"
                    data-framer-name="Bride"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 1, rotate: -40, scale: 1, x: 0, y: 864 }}
                    animate={
                      opened
                        ? { opacity: 1, rotate: 0, scale: 1, x: 0, y: 0 }
                        : { opacity: 1, rotate: -40, scale: 1, x: 0, y: 864 }
                    }
                    transition={{
                      type: "spring",
                      bounce: 0.2,
                      delay: 1,
                      duration: 6.5,
                    }}
                  >
                    <p
                      className={
                        coupleHeroIsCustom
                          ? "framer-text"
                          : "framer-text framer-styles-preset-n5blep"
                      }
                      dir="auto"
                      style={getHeroNameStyle(bp, "couple")}
                    >
                      Drashti
                    </p>
                  </motion.div>
                </motion.div>
              </div>

              {/* Invitation Details (Ganesh Invocation, Shloka, Blessings, Family, Couple) */}
              <div
                className="framer-b5ilo7"
                data-framer-name="Invitation Details"
                style={
                  bp === "laptop1515"
                    ? { transform: "translateX(-50%)" }
                    : undefined
                }
              >
                <div className="framer-lk4nzw" data-framer-name="God Details">
                  <motion.div
                    className="framer-tvoea8"
                    data-framer-name="Ganesha Naamh"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.05,
                      duration: 0.65,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-1qi1aam"
                      dir="auto"
                      style={{
                        ["--framer-text-color" as string]: "rgb(169, 88, 32)",
                      }}
                    >
                      ॥ श्री गणेशाय नमः ॥
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-nfezzs"
                    data-framer-name="God Photo"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.05,
                      duration: 0.65,
                    }}
                  >
                    <BackgroundImageLayer
                      src="/assets/images/5FVM3OmFePuLZFoKyYpESSXgaE.webp"
                      width={94}
                      height={130}
                    />
                  </motion.div>

                  <motion.div
                    className="framer-1476qxo"
                    data-framer-name="Vakratunda Shlok"
                    data-framer-component-type="RichTextContainer"
                    style={{ justifyContent: "center" }}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.05,
                      duration: 0.65,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-7p3u5p"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                        ["--framer-text-color" as string]: "rgb(169, 89, 31)",
                      }}
                    >
                      वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।
                    </p>
                    <p
                      className="framer-text framer-styles-preset-7p3u5p"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                        ["--framer-text-color" as string]: "rgb(169, 89, 31)",
                      }}
                    >
                      निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥
                    </p>
                  </motion.div>
                </div>

                <div className="framer-1pnnlsg" data-framer-name="Family Details">
                  <motion.div
                    className="framer-6hpkt3"
                    data-framer-name="Heavenly Heading"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.15,
                      duration: 0.65,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-10mxmtu"
                      dir="auto"
                      style={{
                        ["--framer-text-color" as string]: "rgb(95, 37, 15)",
                      }}
                    >
                      With The Heavenly Blessings From
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-pg2z4b"
                    data-framer-name="Heavenly Names"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.15,
                      duration: 0.65,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-4n8m8y"
                      dir="auto"
                      style={{
                        ["--framer-text-color" as string]: "rgb(170, 88, 29)",
                      }}
                    >
                      Late Shri. Rajmani Pathak &amp; Smt. Ambika Pathak{" "}
                    </p>
                    <p
                      className="framer-text framer-styles-preset-4n8m8y"
                      dir="auto"
                      style={{
                        ["--framer-text-color" as string]: "rgb(170, 88, 29)",
                      }}
                    >
                      S/o. Shri. Rajmani Pathak &amp; Smt. Ambika Pathak{" "}
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-103cppg"
                    data-framer-name="Invitation Text Para"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.2,
                      duration: 0.65,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-5s15bx"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                      }}
                    >
                      <span
                        className="framer-text"
                        style={{
                          ["--framer-text-color" as string]: "rgb(95, 37, 15)",
                        }}
                      >
                        With immense joy and happiness,
                      </span>
                      <br />
                      <span
                        className="framer-text"
                        style={{
                          ["--framer-text-color" as string]: "rgb(95, 37, 15)",
                        }}
                      >
                        the Pathak Family invites you and your family to celebrate the wedding of their beloved son
                      </span>
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-rfx7wx"
                    data-framer-name="Groom Name "
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.25,
                      duration: 0.65,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-bu91le"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                        ["--framer-text-color" as string]: "rgb(181, 85, 29)",
                      }}
                    >
                      Akash
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-1vlzohk"
                    data-framer-name="Groom Parents Name"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.25,
                      duration: 0.65,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-b3i2gt"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                        ["--framer-text-color" as string]: "rgb(143, 65, 20)",
                      }}
                    >
                      G/S/o. Shri. Rajmani Pathak &amp; Smt. Ambika Pathak S/o. Shri. Rajmani Pathak &amp; Smt. Ambika Pathak{" "}
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-1avrqtg"
                    data-framer-name="Joining Word"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.3,
                      duration: 0.65,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-1fa7nt4"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                        ["--framer-text-color" as string]: "rgb(201, 115, 64)",
                      }}
                    >
                      <mark
                        className="framer-text"
                        style={{
                          ["--framer-text-background-padding" as string]: "0px",
                        }}
                      >
                        with
                      </mark>
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-r3d297"
                    data-framer-name="Bride Name"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.35,
                      duration: 0.65,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-bu91le"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                        ["--framer-text-color" as string]: "rgb(181, 85, 29)",
                      }}
                    >
                      Drashti
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-1idk0j5"
                    data-framer-name="Bride Parents"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: "spring",
                      bounce: 0.12,
                      delay: 0.45,
                      duration: 0.65,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-b3i2gt"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                        ["--framer-text-color" as string]: "rgb(143, 65, 20)",
                      }}
                    >
                      G/S/o. Shri. Rajmani Pathak &amp; Smt. Ambika Pathak
                    </p>
                    <p
                      className="framer-text framer-styles-preset-b3i2gt"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                        ["--framer-text-color" as string]: "rgb(143, 65, 20)",
                      }}
                    >
                      S/o. Shri. Rajmani Pathak &amp; Smt. Ambika Pathak
                    </p>
                  </motion.div>
                </div>
              </div>

              {/* Sky, Cloud, Sun, Bird & Bell */}
              <div
                className="framer-6sbd24"
                data-framer-name="Sky, Clound, Sun, Bird & Bell"
              >
                <div className="framer-1kruji8" data-framer-name="Sky">
                  <BackgroundImageLayer
                    src="/assets/images/ELVgHUKqtqAl9gf1nwbYhSeTg.webp"
                    width={1200}
                    height={968}
                  />
                </div>

                <motion.div
                  className="framer-bh3gt1"
                  data-framer-name="Sun"
                  style={{
                    width: "auto",
                    aspectRatio: "1.1799410029498525",
                    transform: "translateX(-50%)",
                  }}
                  initial={{ opacity: 1, scale: 1, x: "-50%", y: 688 }}
                  animate={
                    opened
                      ? { opacity: 1, scale: 1.5, x: "-50%", y: 0 }
                      : { opacity: 1, scale: 1, x: "-50%", y: 688 }
                  }
                  transition={{
                    type: "spring",
                    bounce: 0.2,
                    delay: 1.1,
                    duration: 2.7,
                  }}
                >
                  <BackgroundImageLayer
                    src="/assets/images/CAJYZSTyHrLw4D8Gxv3UGjFaMg.webp"
                    fit="fit"
                    width={400}
                    height={339}
                  />
                </motion.div>

                <motion.div
                  className="framer-ftei8m"
                  data-framer-name="Mountain"
                  style={
                    bp === "laptop1280" || bp === "laptop1515"
                      ? { left: "50%" }
                      : undefined
                  }
                  initial={{
                    opacity: 1,
                    y: 688,
                    x: bp === "laptop1280" || bp === "laptop1515" ? "-50%" : 0,
                  }}
                  animate={
                    opened
                      ? {
                          opacity: 1,
                          y: 0,
                          x: bp === "laptop1280" || bp === "laptop1515" ? "-50%" : 0,
                        }
                      : {
                          opacity: 1,
                          y: 688,
                          x: bp === "laptop1280" || bp === "laptop1515" ? "-50%" : 0,
                        }
                  }
                  transition={{
                    type: "spring",
                    bounce: 0,
                    delay: 0.3,
                    duration: 2,
                  }}
                >
                  <BackgroundImageLayer
                    src="/assets/images/HqjJi7nGgVS7OCvQQhSxu4ZHtp8.webp"
                    width={1259}
                    height={1247}
                  />
                </motion.div>

                <motion.div
                  className="framer-a2m8sz"
                  data-framer-name="Cloud"
                  initial={{ opacity: 1, y: 864 }}
                  animate={opened ? { opacity: 1, y: 0 } : { opacity: 1, y: 864 }}
                  transition={{
                    type: "spring",
                    bounce: 0.2,
                    delay: 0.4,
                    duration: 3.5,
                  }}
                >
                  <BackgroundImageLayer
                    src="/assets/images/qTlCAkdnbuZVEx4RAWSlgsGHX0.webp"
                    width={1200}
                    height={968}
                  />
                </motion.div>

                <div className="framer-8dvpl5-container" data-framer-name="Birds">
                  <FlockingBirds
                    bgColor="rgba(0, 0, 0, 0)"
                    birdColor="rgb(36, 0, 0)"
                    birdCount={20}
                    birdSize={1}
                    cohesion={1.2}
                    maxSpeed={3}
                    wireframe={false}
                  />
                </div>

                <motion.div
                  className="framer-zsctsh"
                  data-framer-name="Bell Frame"
                  initial={
                    usesSmallBellFrame || bp === "tablet960"
                      ? { opacity: 1, scale: 2.3 }
                      : { opacity: 1, scale: 1 }
                  }
                  animate={
                    opened
                      ? { opacity: 1, scale: 1 }
                      : usesSmallBellFrame || bp === "tablet960"
                      ? { opacity: 1, scale: 2.3 }
                      : { opacity: 1, scale: 1 }
                  }
                  transition={{
                    type: "spring",
                    bounce: 0,
                    delay: 0.1,
                    duration: 2.5,
                  }}
                >
                  <BackgroundImageLayer
                    src={bellFrameSrc}
                    fit="fit"
                    width={bellFrameSrc.includes("XEME29") ? 1515 : 1600}
                    height={bellFrameSrc.includes("XEME29") ? 478 : 838}
                  />
                </motion.div>

                {/* 4 Hanging Interactive Bells */}
                <motion.div
                  className="framer-wj3a5g-container"
                  data-framer-name="Bell 1"
                  initial={{ opacity: 0.001 }}
                  animate={opened ? { opacity: 1 } : { opacity: 0.001 }}
                  transition={{ type: "spring", bounce: 0, delay: 0.7, duration: 2 }}
                >
                  <HangingBell
                    image="/assets/images/IbytQqqRrapGMzTHP2x8mqvSDgA.webp"
                    proximityRadius={bellProximity}
                    mass={1.5}
                    volume={0.6}
                  />
                </motion.div>

                <motion.div
                  className="framer-srzywx-container"
                  data-framer-name="Bell 2"
                  initial={{ opacity: 0.001 }}
                  animate={opened ? { opacity: 1 } : { opacity: 0.001 }}
                  transition={{ type: "spring", bounce: 0, delay: 0.7, duration: 2 }}
                >
                  <HangingBell
                    image="/assets/images/IbytQqqRrapGMzTHP2x8mqvSDgA.webp"
                    proximityRadius={bellProximity}
                    mass={1.5}
                    volume={0.6}
                  />
                </motion.div>

                <motion.div
                  className="framer-yzr1nr-container"
                  data-framer-name="Bell 3"
                  initial={{ opacity: 0.001 }}
                  animate={opened ? { opacity: 1 } : { opacity: 0.001 }}
                  transition={{ type: "spring", bounce: 0, delay: 0.7, duration: 2 }}
                >
                  <HangingBell
                    image="/assets/images/9mGbdQrz7F3caMjWkMSJDVKxYg.webp"
                    proximityRadius={bellProximity}
                    mass={1.5}
                    volume={0.6}
                  />
                </motion.div>

                <motion.div
                  className="framer-11ic7vm-container"
                  data-framer-name="Bell 4"
                  initial={{ opacity: 0.001 }}
                  animate={opened ? { opacity: 1 } : { opacity: 0.001 }}
                  transition={{ type: "spring", bounce: 0, delay: 0.7, duration: 2 }}
                >
                  <HangingBell
                    image="/assets/images/9mGbdQrz7F3caMjWkMSJDVKxYg.webp"
                    proximityRadius={bellProximity}
                    mass={2}
                    volume={0.75}
                  />
                </motion.div>
              </div>

              {/* Temple Background + WebGL2 Flag + Flag Rod */}
              <div className="framer-s16om1" data-framer-name="Temple Background">
                <motion.div
                  className="framer-2viv3n"
                  data-framer-name="Temple"
                  initial={{ opacity: 1, y: 375 }}
                  animate={opened ? { opacity: 1, y: 0 } : { opacity: 1, y: 375 }}
                  transition={{ type: "spring", bounce: 0, delay: 0.1, duration: 2 }}
                >
                  <BackgroundImageLayer
                    src="/assets/images/VAPiNRpZS70jx7TG6S1mnc6YM.webp"
                    fit="fit"
                    width={1440}
                    height={5187}
                  />
                </motion.div>

                <motion.div
                  className="framer-knmlxf-container"
                  data-framer-name="Flag"
                  initial={{ opacity: 0.2, scale: 0.7, x: "-50%", y: 608 }}
                  animate={
                    opened
                      ? { opacity: 1, scale: 0.7, x: "-50%", y: 0 }
                      : { opacity: 0.2, scale: 0.7, x: "-50%", y: 608 }
                  }
                  transition={{ type: "spring", bounce: 0, delay: 0.7, duration: 2.6 }}
                >
                  <WebGLFlag
                    imageSrc="/assets/images/ea6WAeUsN6PJaauIQhAYB0hyDQ.webp"
                    mode="Waving"
                    shape="Rectangular"
                    windStrength={2}
                    speed={3}
                    weaveIntensity={1}
                    sheen={1}
                    brightness={1.21}
                    shading={0.51}
                    style={{ width: "100%" }}
                  />
                </motion.div>

                <motion.div
                  className="framer-74qhz8"
                  data-framer-name="Flag Rod"
                  initial={{ opacity: 0.2, y: 608 }}
                  animate={opened ? { opacity: 1, y: 0 } : { opacity: 0.2, y: 608 }}
                  transition={{ type: "spring", bounce: 0, delay: 0.7, duration: 2.6 }}
                >
                  <BackgroundImageLayer
                    src="/assets/images/plRMuObVZgXFVWzrOuY2xNVRHHs.webp"
                    fit="fit"
                    width={116}
                    height={607}
                  />
                </motion.div>
              </div>
            </div>
          </div>

          <div className="framer-66dw6c" data-framer-name="Adjust Peacock Spacer" />

          {/* TIMELINE / EVENTS */}
          <div className="framer-5e9imj" data-framer-name="Timeline">
            <div className="framer-116zkhp" data-framer-name="Peacock Background">
              <div
                className="framer-gqwgsv"
                data-framer-name="Peacock Background"
                style={{
                  height: "auto",
                  aspectRatio: "0.20064724919093851",
                }}
              >
                <BackgroundImageLayer
                  src="/assets/images/RERsf0FzAyHP3XzTjLuKTTrvtU8.webp"
                  fit="fit"
                  width={868}
                  height={4326}
                />
              </div>

              <div
                className="framer-1qp53tr"
                data-framer-name="Peacock Pillar Background"
                style={{
                  height: "auto",
                  aspectRatio: "0.916793893129771",
                }}
              >
                <BackgroundImageLayer
                  src="/assets/images/6TXoawcenoOWcnQlzINrKDWObE.webp"
                  width={1201}
                  height={1310}
                />
              </div>
            </div>

            <div className="framer-9asjqh" data-framer-name="Event - Main Group">
              <div className="framer-vsfarb" data-framer-name="Event Heading">
                <motion.div
                  className="framer-1v3pcet"
                  data-framer-name="Timeline Heading"
                  data-framer-component-type="RichTextContainer"
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: "spring", bounce: 0.1, delay: 0, duration: 1.2 }}
                >
                  <p
                    className="framer-text framer-styles-preset-1i3mh60"
                    dir="auto"
                    style={{
                      ["--framer-text-alignment" as string]: "center",
                      ["--framer-text-color" as string]: "rgb(95, 37, 15)",
                    }}
                  >
                    A Journey of Celebration
                  </p>
                </motion.div>

                <motion.div
                  className="framer-v6zp8x"
                  data-framer-name="Timeline Subtext"
                  data-framer-component-type="RichTextContainer"
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: "spring", bounce: 0.1, delay: 0.18, duration: 1.2 }}
                >
                  <p
                    className="framer-text framer-styles-preset-1eksiec"
                    dir="auto"
                    style={{
                      ["--framer-text-alignment" as string]: "center",
                      ["--framer-text-color" as string]: "rgb(95, 37, 15)",
                    }}
                  >
                    Mark Your Calendars, We Can’t Wait to Celebrate
                  </p>
                </motion.div>
              </div>

              <div className="framer-ei6f43" data-framer-name="Event">
                <div className="framer-1qyvpyd" data-framer-name="All Events">
                  {EVENTS.map((ev) => {
                    const desktopDelay =
                      !isMobile && (ev.name === "Event 2" || ev.name === "Event 3" || ev.name === "Event 5" || ev.name === "Event 6")
                        ? ev.name === "Event 2" || ev.name === "Event 5"
                          ? 0.3
                          : ev.name === "Event 3" || ev.name === "Event 6"
                          ? 0.6
                          : ev.delay
                        : ev.delay;

                    const initialState = ev.fromLeft
                      ? { opacity: 0, rotate: -10, x: -60, y: 50 }
                      : { opacity: 0, rotate: 10, x: 60, y: 50 };

                    return (
                      <motion.div
                        key={ev.name}
                        className={ev.cardClass}
                        data-framer-name={ev.name}
                        initial={initialState}
                        whileInView={{ opacity: 1, rotate: 0, x: 0, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          type: "spring",
                          bounce: 0.1,
                          delay: desktopDelay,
                          duration: 1.2,
                        }}
                      >
                        <BackgroundImageLayer
                          src="/assets/images/TUkRvFIUDwblbb4eewkBlJzZwJw.png"
                          width={1515}
                          height={2342}
                        />
                        <div
                          className={ev.dataClass}
                          data-framer-name={`${ev.name.replace("Event ", "E")} Data`}
                        >
                          <div
                            className={ev.titleClass}
                            data-framer-name={`${ev.name} — Title`}
                            data-framer-component-type="RichTextContainer"
                          >
                            <p
                              className="framer-text framer-styles-preset-oy4ngw"
                              dir="auto"
                              style={{
                                ["--framer-text-alignment" as string]: "center",
                                ["--framer-text-color" as string]: "rgb(171, 86, 38)",
                              }}
                            >
                              {ev.title}
                            </p>
                          </div>

                          <div
                            className={ev.detailsClass}
                            data-framer-name={`${ev.name} — Details`}
                          >
                            <div
                              className={ev.dateClass}
                              data-framer-name={`${ev.name} — Date`}
                              data-framer-component-type="RichTextContainer"
                            >
                              <p
                                className="framer-text framer-styles-preset-7jfpoc"
                                dir="auto"
                                style={{
                                  ["--framer-text-alignment" as string]: "center",
                                  ["--framer-text-color" as string]: "rgb(95, 37, 15)",
                                }}
                              >
                                {ev.date}
                              </p>
                            </div>
                            <div
                              className={ev.venueClass}
                              data-framer-name={`${ev.name} — Venue`}
                              data-framer-component-type="RichTextContainer"
                            >
                              <p
                                className="framer-text framer-styles-preset-bt12sr"
                                dir="auto"
                                style={{
                                  ["--framer-text-alignment" as string]: "center",
                                  ["--framer-text-color" as string]: "rgb(95, 37, 15)",
                                }}
                              >
                                {ev.venue}
                              </p>
                            </div>
                            <div
                              className={ev.timeClass}
                              data-framer-name={`${ev.name} — Time`}
                              data-framer-component-type="RichTextContainer"
                            >
                              <p
                                className="framer-text framer-styles-preset-bt12sr"
                                dir="auto"
                                style={{
                                  ["--framer-text-alignment" as string]: "center",
                                  ["--framer-text-color" as string]: "rgb(95, 37, 15)",
                                }}
                              >
                                {ev.time}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Pillar Ornaments */}
                <div className="framer-17vcesz" data-framer-name="Pillar Arrangements">
                  <div
                    className="framer-zpi7kv"
                    data-framer-name="Left Pillar Ornaments"
                  >
                    <div className="framer-1qvi394" data-framer-name="Pillar Ornament L1">
                      <BackgroundImageLayer
                        src="/assets/images/dU6QWYOyKfqMfHH3mCT84Z3dAJE.webp"
                        width={142}
                        height={205}
                      />
                    </div>
                    <div className="framer-ojxas1" data-framer-name="Pillar Ornament L2">
                      <BackgroundImageLayer
                        src="/assets/images/dU6QWYOyKfqMfHH3mCT84Z3dAJE.webp"
                        width={142}
                        height={205}
                      />
                    </div>
                    <div className="framer-11r64hu" data-framer-name="Pillar Ornament L3">
                      <BackgroundImageLayer
                        src="/assets/images/lsI4FJ0BeiT9e8FhL5WYmPRlnyY.webp"
                        width={143}
                        height={206}
                      />
                    </div>
                  </div>

                  <div
                    className="framer-rx7g3t"
                    data-framer-name="Right Pillar Ornaments"
                  >
                    <div className="framer-1da0mcb" data-framer-name="Pillar Ornament R3">
                      <BackgroundImageLayer
                        src="/assets/images/gt4WrIeOxcZz1kQLQ9ovWBkpc.webp"
                        width={140}
                        height={202}
                      />
                    </div>
                    <div className="framer-y8jafl" data-framer-name="Pillar Ornament R2">
                      <BackgroundImageLayer
                        src="/assets/images/gt4WrIeOxcZz1kQLQ9ovWBkpc.webp"
                        width={140}
                        height={202}
                      />
                    </div>
                    <div className="framer-170r2s6" data-framer-name="Pillar Ornament R1">
                      <BackgroundImageLayer
                        src="/assets/images/gt4WrIeOxcZz1kQLQ9ovWBkpc.webp"
                        width={140}
                        height={202}
                      />
                    </div>
                  </div>
                </div>

                {/* Mobile-only Timeline Ornaments */}
                {isMobile && (
                  <div
                    className="framer-7yey8j hidden-1uxn136 hidden-1k4bjpe hidden-17q5dex hidden-ojg2z8 hidden-zs7f83 hidden-1asujr1"
                    data-framer-name="Timeline Ornaments — Group"
                  >
                    <div
                      className="framer-16bv8vg"
                      data-framer-name="Timeline Ornament 1"
                    >
                      <BackgroundImageLayer
                        src="/assets/images/ciPCtoLf1PEnCNBnsx6boOBPU.webp"
                        width={280}
                        height={280}
                      />
                    </div>
                    <div
                      className="framer-8lez95"
                      data-framer-name="Timeline Ornament 2"
                    >
                      <BackgroundImageLayer
                        src="/assets/images/ciPCtoLf1PEnCNBnsx6boOBPU.webp"
                        width={280}
                        height={280}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="framer-mm68gp" data-framer-name="Lotus Icon - Event">
                <BackgroundImageLayer
                  src="/assets/images/pyLtbhSLIRf4NHAy72amY2aW58.webp"
                  width={330}
                  height={130}
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2 - MEET & PHOTO */}
        <div className="framer-glz57q" data-framer-name="Section 2 - Meet & Photo">
          <div className="framer-drg6z6" data-framer-name="Main Group - Meet">
            <div
              className="framer-lmok6m"
              data-framer-name="Mandap Background"
              style={{
                height: "auto",
                aspectRatio: "0.26696329254727474",
              }}
            >
              <BackgroundImageLayer
                src="/assets/images/CXndWLPXOgg6uXLmUF900AC6VA.webp"
                positionY="top"
                width={1440}
                height={5394}
              />
            </div>

            <div className="framer-19v79f1" data-framer-name="Meet Heading">
              <motion.div
                className="framer-a9bbpj"
                data-framer-name="Meet Couple Heading"
                data-framer-component-type="RichTextContainer"
                initial={{ opacity: 0, scale: 1.35, y: 110 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, amount: 0 }}
                transition={{ type: "spring", bounce: 0.14, delay: 0, duration: 1 }}
              >
                <p
                  className="framer-text framer-styles-preset-pae92a"
                  dir="auto"
                  style={{
                    ["--framer-text-alignment" as string]: "center",
                    ["--framer-text-color" as string]: "rgb(95, 37, 15)",
                  }}
                >
                  Meet the
                  <br />
                  BRIDE &amp; GROOM
                </p>
              </motion.div>
            </div>

            <div className="framer-vaqkws" data-framer-name="Meet Story Group">
              <div className="framer-ba4lok" data-framer-name="Frame Background ">
                <BackgroundImageLayer
                  src="/assets/images/nGPy0RPGbGwAd8w8op4XKveKWM.webp"
                  width={674}
                  height={830}
                />
                <motion.div
                  className="framer-35kv26-container"
                  data-framer-name="Meet Story Text"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    type: "tween",
                    ease: [0.16, 1, 0.3, 1],
                    delay: 0,
                    duration: 1.2,
                  }}
                >
                  <ScrollFillText
                    text="Our hearts are full and our smiles wide, we can hardly believe our dreamy eyed teen selves made it here! We’re ready to make memories that last a lifetime, and they’ll be incomplete without you by our side. Come celebrate our love, share our joy, eat . till you can’t move and help us make this day a beautiful, laughter-filled blur we’ll never forget!"
                    startColor="rgba(95, 37, 15, 0.22)"
                    fillColor="rgb(95, 37, 15)"
                    font={{
                      fontFamily: isMobile
                        ? '"Minion Pro Regular", "Minion Pro Regular Placeholder", sans-serif'
                        : '"Gotham Book", "Minion Pro Regular", sans-serif',
                      fontSize: getStoryFontSize(bp),
                      fontStyle: "normal",
                      fontWeight: 400,
                      letterSpacing: "0em",
                      lineHeight: "1.2em",
                      textAlign: "center",
                    }}
                    triggerStart="top 85%"
                    triggerEnd="bottom 30%"
                    scrubAnimation={true}
                  />
                </motion.div>
              </div>
            </div>

            {/* Scroll Photos / Gallery Ticker */}
            <div className="framer-1itqkus" data-framer-name="Scroll Photos ">
              <motion.div
                className="framer-1bje7qz"
                data-framer-name="Images wrap"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 250,
                  damping: 70,
                  mass: 1,
                  delay: 0.2,
                }}
              >
                <div
                  className="framer-1c14dff"
                  style={{ transform: "rotate(180deg)" }}
                >
                  <BackgroundImageLayer
                    src="/assets/images/RNlpugn7P3pGC6PCD02o3SRlvMk.webp"
                    width={1440}
                    height={140}
                  />
                </div>
                <div className="framer-1yzay5h">
                  <BackgroundImageLayer
                    src="/assets/images/RNlpugn7P3pGC6PCD02o3SRlvMk.webp"
                    width={1440}
                    height={140}
                  />
                </div>
                <GalleryTicker />
              </motion.div>

              {/* Couple Photo & Arch Venue Background */}
              <div
                className="framer-1e4x3f7"
                data-framer-name="Couple Photo & Venue Background"
              >
                <div
                  className="framer-qoqk1s"
                  data-framer-name="Main - Couple Photo"
                >
                  <BackgroundImageLayer
                    src="/assets/images/cuJqbfW35i2RRVw2Q3Vaix9WO8I.webp"
                    positionX="50%"
                    positionY="50%"
                    width={862}
                    height={575}
                  />
                </div>
                <div className="framer-cre7tw" data-framer-name="Background Images">
                  <div
                    className="framer-131zhn"
                    data-framer-name="Venue Background — Photo Frame & Arch"
                    style={{
                      height: "auto",
                      aspectRatio: "1.4594594594594594",
                    }}
                  >
                    <BackgroundImageLayer
                      src={venueBgSrc}
                      positionY="top"
                      width={864}
                      height={592}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3 - LOCATION, RSVP & COUNTDOWN */}
        <div className="framer-3mb4fh" data-framer-name="Section 3 - Location & Countdown">
          <div className="framer-1mfw08q" data-framer-name="Main Group - Location">
            <div className="framer-hweo4i" data-framer-name="Sub Group Location">
              <div
                className="framer-1cbaf2y"
                data-framer-name="Content Group Location"
              >
                {/* Map */}
                <div className="framer-1qmroij" data-framer-name="Map">
                  <motion.div
                    className="framer-4q8m6c"
                    data-framer-name="Map Heading"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, scale: 0.94, y: 56 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0 }}
                    transition={{
                      type: "tween",
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0,
                      duration: 1.4,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-1bxktr5"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                        ["--framer-text-color" as string]: "rgb(95, 37, 15)",
                      }}
                    >
                      Looking forward to see you
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-1yuwav3-container"
                    data-framer-name="Map Details"
                    initial={{ opacity: 0, scale: 0.94, y: 56 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0 }}
                    transition={{
                      type: "tween",
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0.15,
                      duration: 1.4,
                    }}
                  >
                    <LocationShowcase
                      style={
                        bp === "desktop1920"
                          ? { height: "100%", width: "100%" }
                          : { width: "100%" }
                      }
                    />
                  </motion.div>
                </div>

                {/* RSVP */}
                <div className="framer-d56a27" data-framer-name="RSVP">
                  <div
                    className="framer-q5h9yi"
                    data-framer-name="Top Design Image"
                    style={{ transform: "rotate(180deg)" }}
                  >
                    <BackgroundImageLayer
                      src="/assets/images/7Jr9KCHDFL5pwPFZFeisN44Yzi4.webp"
                      width={684}
                      height={112}
                    />
                  </div>

                  <motion.div
                    className="framer-1jvdfys-container"
                    data-framer-name="RSVP Form"
                    style={
                      bp === "desktop1920" ? { scale: 1.5 } : undefined
                    }
                    initial={{ opacity: 0, scale: 0.94, y: 56 }}
                    whileInView={{
                      opacity: 1,
                      scale: bp === "desktop1920" ? 1.5 : 1,
                      y: 0,
                    }}
                    viewport={{ once: true, amount: 0 }}
                    transition={{
                      type: "tween",
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0.3,
                      duration: 1.4,
                    }}
                  >
                    <RsvpForm whatsappNumber="917398213399" />
                  </motion.div>

                  <div
                    className="framer-1o61imk"
                    data-framer-name="Bottom Design Image"
                  >
                    <BackgroundImageLayer
                      src="/assets/images/7Jr9KCHDFL5pwPFZFeisN44Yzi4.webp"
                      width={684}
                      height={112}
                    />
                  </div>
                </div>

                {/* Elephant Footer & Live Countdown */}
                <div className="framer-hqvq9s" data-framer-name="Elephant Photo">
                  <BackgroundImageLayer
                    src="/assets/images/A8wZo3T1skxgl2PmEFeRcc5ujY.webp"
                    positionX="50%"
                    positionY="100%"
                    width={1440}
                    height={1783}
                  />

                  <motion.div
                    className="framer-dz8m7j"
                    data-framer-name="Heading"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, scale: 0.94, y: 56 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0 }}
                    transition={{
                      type: "tween",
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0,
                      duration: 1.4,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-1s0duve"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                      }}
                    >
                      <span
                        className="framer-text"
                        style={{
                          ["--framer-text-color" as string]: "rgb(110, 55, 4)",
                        }}
                      >
                        The Countdown
                      </span>
                      <br />
                      <span
                        className="framer-text"
                        style={{
                          ["--framer-text-color" as string]: "rgb(110, 55, 4)",
                        }}
                      >
                        to forever begins
                      </span>
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-csh4it"
                    data-framer-name="Sub Text"
                    data-framer-component-type="RichTextContainer"
                    initial={{ opacity: 0, scale: 0.94, y: 56 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0 }}
                    transition={{
                      type: "tween",
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0.15,
                      duration: 1.4,
                    }}
                  >
                    <p
                      className="framer-text framer-styles-preset-ro8efp"
                      dir="auto"
                      style={{
                        ["--framer-text-alignment" as string]: "center",
                      }}
                    >
                      <span
                        className="framer-text"
                        style={{
                          ["--framer-text-color" as string]: "rgb(110, 55, 4)",
                        }}
                      >
                        Our families are excited that you are able to
                      </span>
                      <br />
                      <span
                        className="framer-text"
                        style={{
                          ["--framer-text-color" as string]: "rgb(110, 55, 4)",
                        }}
                      >
                        join us in celebrating what we hope will be one{" "}
                      </span>
                      <br />
                      <span
                        className="framer-text"
                        style={{
                          ["--framer-text-color" as string]: "rgb(110, 55, 4)",
                        }}
                      >
                        of the happiest days of our lives
                      </span>
                    </p>
                  </motion.div>

                  <motion.div
                    className="framer-1yogjqm"
                    data-framer-name="Countdown Divider"
                    initial={{ opacity: 0, scale: 0.94, y: 56 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true, amount: 0 }}
                    transition={{
                      type: "tween",
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0.3,
                      duration: 1.4,
                    }}
                  >
                    <BackgroundImageLayer
                      src="/assets/images/T7c0PLf2sfUhiq0SlGf4frlVQMA.webp"
                      width={428}
                      height={24}
                    />
                  </motion.div>

                  <motion.div
                    className="framer-up4vgj-container"
                    data-framer-name="Countdown Timer"
                    style={{ scale: getCountdownScale(bp) }}
                    initial={{ opacity: 0, scale: 0.94, y: 56 }}
                    whileInView={{
                      opacity: 1,
                      scale: getCountdownScale(bp),
                      y: 0,
                    }}
                    viewport={{ once: true, amount: 0 }}
                    transition={{
                      type: "tween",
                      ease: [0.16, 1, 0.3, 1],
                      delay: 0.45,
                      duration: 1.4,
                    }}
                  >
                    <CountdownTimer
                      targetDate="2027-06-10T00:00:00.000Z"
                      fontFamily="Inter"
                      fontSize={41}
                      fontWeight={700}
                      gap={39}
                      labelColor="rgb(136, 136, 136)"
                      tint="rgb(221, 164, 93)"
                      showFrame={false}
                      showSeparators={false}
                      frameColor="rgb(217, 165, 102)"
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function WeddingPage() {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <OpeningCover onOpened={() => setOpened(true)} />
      <div
        className="framer-U9Z1L framer-0rlqF framer-fxoii framer-xnTHP framer-s4Rqj framer-dw6Xq framer-6Dso8 framer-jP6A9 framer-Qjo1p framer-Fpdof framer-dXxT5 framer-s2Vhs framer-ymfjt framer-IXyL6 framer-9nOK6 framer-kNn4F framer-jnNZw framer-ho5hi framer-7uv5p framer-4IPPr framer-72rtr7"
        style={{ minHeight: "100vh", width: "100%" }}
      >
        <InvitationLayout>
          <WeddingContent opened={opened} />
        </InvitationLayout>

        {/* Fixed Floating Music Toggle Button */}
        <div
          className="framer-6n2z9m-container"
          data-framer-name="Music Button"
        >
          <MusicButton
            audioFile="/assets/audio/bg-music.mp3"
            autoplay={true}
            loop={true}
            volume={0.6}
            background="rgb(193, 124, 77)"
            borderColor="rgba(255, 255, 255, 0.6)"
            iconColor="rgb(255, 255, 255)"
          />
        </div>
      </div>
    </>
  );
}
