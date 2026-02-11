export interface Player {
  number: number;
  name: string;
}

export interface ScheduleEntry {
  event: string;
  startDate: string;
  endDate: string;
  location: string;
}

export interface Team {
  id: string;
  name: string;
  ageGroup: string;
  coach: string;
  players: Player[];
  schedule: ScheduleEntry[];
}

export interface BoardMember {
  name: string;
  role: string;
}

export interface NewsArticle {
  title: string;
  source: string;
  date: string;
  url: string;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  mission: string;
  social: {
    facebook: string;
    instagram: string;
    twitter: string;
  };
  stats: {
    teams: number;
    families: string;
    founded: number;
  };
}

export interface Testimonial {
  slug: string;
  title: string;
  author: string;
  role: string;
  team: string;
  content: string;
}
