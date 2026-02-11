import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import type { Team, BoardMember, NewsArticle, SiteConfig, Testimonial } from "./types";

const contentDir = path.join(process.cwd(), "content");

// JSON loaders
export function getSiteConfig(): SiteConfig {
  const raw = fs.readFileSync(path.join(contentDir, "data/site.json"), "utf-8");
  return JSON.parse(raw);
}

export function getTeams(): Team[] {
  const raw = fs.readFileSync(path.join(contentDir, "data/teams.json"), "utf-8");
  return JSON.parse(raw);
}

export function getBoard(): BoardMember[] {
  const raw = fs.readFileSync(path.join(contentDir, "data/board.json"), "utf-8");
  return JSON.parse(raw);
}

export function getNews(): NewsArticle[] {
  const raw = fs.readFileSync(path.join(contentDir, "data/news.json"), "utf-8");
  return JSON.parse(raw);
}

// Markdown loaders
export async function getMarkdownPage(slug: string): Promise<{ content: string; data: Record<string, unknown> }> {
  const filePath = path.join(contentDir, "pages", `${slug}.md`);
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  const result = await remark().use(html).process(content);
  return { content: result.toString(), data };
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const dir = path.join(contentDir, "testimonials");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  const testimonials = await Promise.all(
    files.map(async (file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf-8");
      const { data, content } = matter(raw);
      const result = await remark().use(html).process(content);
      return {
        slug: file.replace(".md", ""),
        title: data.title ?? "",
        author: data.author ?? "",
        role: data.role ?? "",
        team: data.team ?? "",
        content: result.toString(),
      };
    })
  );
  return testimonials;
}
