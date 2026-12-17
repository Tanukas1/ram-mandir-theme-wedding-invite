import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./invitation.css";

export const metadata: Metadata = {
  title: "Ram Mandir Signature Website",
  description: "Wedding invitation for Akash weds Drashti",
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
  },
  icons: {
    icon: "/assets/images/iLPfmJ7PbaMz4jHqpePRTPDFHFg.png",
  },
  openGraph: {
    type: "website",
    title: "Ram Mandir Signature Website",
    images: ["/assets/images/ywklsrPEpIWHGL14NVxY90PyAyY.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css?family=Inter:300,400,500,600,700,800,900&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
