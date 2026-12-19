import type { Metadata } from "next";
import { IBM_Plex_Mono, Schibsted_Grotesk } from "next/font/google";
import { resume } from "@/data/resume";
import { skyBootScript } from "@/lib/sky";
import "./globals.css";

const sans = Schibsted_Grotesk({ variable: "--font-sans-face", subsets: ["latin"], weight: ["400", "500", "700", "800", "900"] });
const mono = IBM_Plex_Mono({ variable: "--font-mono-face", subsets: ["latin"], weight: ["500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://yavarnaphanesh.github.io"),
  title: `${resume.name}, ${resume.role}`,
  description: resume.summary,
  openGraph: {
    title: `${resume.name}, ${resume.role}`,
    description: resume.headline,
    images: [resume.photos.portrait],
  },
};

// Sets data-sky ("day" | "night") and data-sky-mode ("auto" | "manual") on <html> before
// first paint, so night visitors never see the day palette flash. Rules live in lib/sky.ts.
const skyScript = skyBootScript(resume.timezone);

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skyScript }} />
      </head>
      <body suppressHydrationWarning className={`${sans.variable} ${mono.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
