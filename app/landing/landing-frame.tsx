import { Geist } from "next/font/google";
import styles from "./landing.module.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export default function LandingFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={`${styles.landing} ${geist.variable}${className ? ` ${className}` : ''}`}>{children}</div>;
}
