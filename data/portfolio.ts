import { z } from "zod";
import content from "./content.json";

const text = z.string().trim().min(1);
const link = z.url({ protocol: /^https$/ });
const ordered = { title: text, order: z.number().int().positive() };

function byOrder(left: { order: number }, right: { order: number }) {
  return left.order - right.order;
}

const profile = z
  .object({
    title: text,
    alias: text,
    epithet: text,
    statement: text,
    role: text,
    organization: text,
    employerUrl: link,
    venture: text,
    otherRole: text,
    bio: text,
    github: link,
    linkedin: link,
    company: link,
    publicRepos: z.number().int().nonnegative(),
    achievements: z.array(
      z.object({
        value: z.number().nonnegative(),
        suffix: z.string().optional(),
        label: text,
        context: text,
        group: z.enum(["Personal", "Team"]),
        decimals: z.number().int().min(0).max(2).optional(),
      }),
    ),
    philosophy: z.array(text),
    manifesto: z.array(text),
    gamer: text,
    talents: z.array(z.object({ name: text, description: text })),
  })
  .parse(content.profile);

const projects = z
  .array(
    z.object({
      ...ordered,
      slug: text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      domain: text,
      phase: text,
      overview: text,
      problem: text,
      approach: text,
      outcome: text,
      stack: z.array(text),
      link: link.optional(),
      linkTitle: z.string().optional(),
      form: z.enum([
        "beam",
        "shield",
        "wave",
        "citadel",
        "cube",
        "folio",
        "orbit",
        "seal",
        "helix",
      ]),
    }),
  )
  .refine(
    (entries) =>
      new Set(entries.map((entry) => entry.slug)).size === entries.length,
    "Duplicate project slug",
  )
  .parse(content.projects)
  .sort(byOrder);

const projectRef = z.enum(projects.map((project) => project.slug));
const chapters = z
  .array(
    z.object({
      ...ordered,
      organization: text,
      role: text,
      period: z.string().optional(),
      summary: text,
      record: text,
      project: projectRef.optional(),
      image: text.regex(
        /^\/realms\/[a-zA-Z0-9_/-]+\.(?:jpg|jpeg|png|webp|avif)$/,
      ),
    }),
  )
  .parse(content.chapters)
  .sort(byOrder);

const domains = z
  .array(
    z.object({
      ...ordered,
      tools: z.array(text),
      projects: z.array(projectRef),
    }),
  )
  .parse(content.domains)
  .sort(byOrder);

export type Profile = typeof profile;
export type Project = (typeof projects)[number];
export type Chapter = (typeof chapters)[number];
export type Domain = (typeof domains)[number];
export type Portfolio = Awaited<ReturnType<typeof getPortfolio>>;

export async function getProfile() {
  return profile;
}

async function getRepoCount() {
  try {
    const response = await fetch(
      "https://api.github.com/users/Sharaf-Mansour",
      {
        headers: { Accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(2200),
        next: { revalidate: 21600 },
      },
    );
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "public_repos" in data) {
      const count = data.public_repos;
      if (
        typeof count === "number" &&
        Number.isSafeInteger(count) &&
        count >= 0
      )
        return count;
    }
  } catch {
    // The published snapshot remains available offline and during API rate limits.
  }
  return null;
}

export async function getPortfolio() {
  return {
    profile,
    repoCount: await getRepoCount(),
    chapters,
    projects,
    domains,
  };
}
