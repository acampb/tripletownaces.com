import type { ComponentType } from "react";
import { FacebookIcon, InstagramIcon, TwitterIcon } from "@/components/icons";

export interface SocialLink {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
}

export const socialLinks: SocialLink[] = [
  { label: "Facebook", href: "https://facebook.com/tripletownacesbaseball", icon: FacebookIcon },
  { label: "Instagram", href: "https://instagram.com/bethehighace/", icon: InstagramIcon },
  { label: "Twitter", href: "https://twitter.com/tripletownaces", icon: TwitterIcon },
];

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/history" },
  { label: "Teams", href: "/teams" },
  { label: "Aces in Action", href: "/aces-in-action" },
];

export const aboutChildren = [
  { label: "History", href: "/about/history" },
  { label: "Board", href: "/about/board" },
  { label: "High Ace", href: "/about/high-ace" },
  { label: "In the News", href: "/about/news" },
];
