import type { Metadata, Viewport } from "next";
import { Cinzel, Geist_Mono, Spectral, Work_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { NoShakeUndo } from "@/components/no-shake-undo";
import { PALETTE_SCRIPT } from "@/lib/palette";

// body text
const workSans = Work_Sans({
    variable: "--font-work-sans",
    subsets: ["latin"],
});

// headings: a sharp serif that sits well under the Cinzel name
const spectral = Spectral({
    variable: "--font-spectral",
    subsets: ["latin"],
    weight: ["600", "700"],
});

// Roman capitals for the Fortis name
const cinzel = Cinzel({
    variable: "--font-cinzel",
    subsets: ["latin"],
    weight: ["700"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    // full URLs for the share image and other absolute links
    metadataBase: new URL("https://www.thefortisapp.com"),
    title: "Fortis",
    description: "Plan your training, log every set, lift with your crew.",
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    viewportFit: "cover",
    interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang='en'
            suppressHydrationWarning
            className={`${workSans.variable} ${spectral.variable} ${geistMono.variable} ${cinzel.variable} h-full antialiased`}>
            <head>
                <script dangerouslySetInnerHTML={{ __html: PALETTE_SCRIPT }} />
            </head>
            <body className='flex min-h-full flex-col bg-bg font-sans text-text'>
                <ThemeProvider>{children}</ThemeProvider>
                <NoShakeUndo />
            </body>
        </html>
    );
}
