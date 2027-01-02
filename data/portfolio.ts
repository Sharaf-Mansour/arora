import { z } from "zod";
import content from "./content.json";
import snapshot from "./github.json";
import { fetchInventory, inventory, repositoryName } from "./github";
import { steam } from "./steam";
import { library, totalMinutes } from "./gaming";
import { channelStats } from "./youtube";
import channelSnapshot from "./youtube.json";

const text = z.string().trim().min(1);
const link = z.url({ protocol: /^https$/ });
const ordered = { title: text, order: z.number().int().positive() };

function byOrder(left: { order: number }, right: { order: number }) {
  return left.order - right.order;
}

const fallback = inventory.parse(snapshot);
const resource = z.object({ label: text, href: link, description: text.optional() });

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
    github: z.literal(`https://github.com/${fallback.owner}`),
    linkedin: link,
    youtube: z.object({
      url: z.string().regex(/^https:\/\/www\.youtube\.com\/@[\w.-]+$/),
      channelId: z.string().regex(/^UC[\w-]{22}$/),
      featured: z.array(z.object({
        id: z.string().regex(/^[\w-]{11}$/),
        category: text,
        title: text,
        duration: z.string().regex(/^\d+:[0-5]\d$/),
      })).nonempty().refine(items => new Set(items.map(item => item.id)).size === items.length),
    }),
    company: link,
    partner: text,
    partnerUrl: link,
    achievements: z.array(
      z.object({
        value: z.number().nonnegative(),
        suffix: z.string().optional(),
        label: text,
        context: text,
        source: link,
        group: z.enum(["Personal", "Team"]),
        decimals: z.number().int().min(0).max(2).optional(),
      }),
    ),
    philosophy: text,
    gamerSource: link,
    manifesto: z.array(text),
    gamer: text,
    talents: z.array(z.object({ name: text, description: text })),
  })
  .transform(p => ({
    ...p,
    steam: { ...steam, totalMinutes, libraryAsOf: library.asOf },
    youtube: { ...p.youtube, ...channelStats.parse(channelSnapshot) },
    leadership: `${p.role} at ${p.organization}. Founder and owner of ${p.venture}. ${p.otherRole} at ${p.partner}.`,
  }))
  .parse(content.profile);

const projects = z
  .array(
    z.object({
      ...ordered,
      slug: text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      repository: repositoryName.refine(name =>
        fallback.repositories.some(repo => repo.name === name && !repo.fork),
        "Featured projects need a public non-fork in the GitHub snapshot",
      ),
      domain: text,
      topic: text,
      description: text,
      example: z.object({ heading: text, body: text }),
      phase: text,
      overview: text,
      problem: text,
      approach: text,
      outcome: text,
      stack: z.array(text),
      link: link.optional(),
      linkTitle: text.optional(),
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
  .refine(
    entries => new Set(entries.map(entry => entry.repository)).size === entries.length,
    "Duplicate featured repository",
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
      companyActivity: z.boolean().optional(),
      summary: text,
      record: text,
      project: projectRef.optional(),
      links: z.array(resource),
      recordLinks: z.array(resource).optional(),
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
export type Study = Portfolio["projects"][number];
export type Project = Omit<Study, "example" | "topic" | "description">;
export type Chapter = (typeof chapters)[number];
export type Domain = (typeof domains)[number];
export type Portfolio = Awaited<ReturnType<typeof getPortfolio>>;

export function projectParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function getProfile() {
  return profile;
}

export async function getPortfolio(request = fetch) {
  const current = await fetchInventory(fallback.owner, request).catch(() => null);
  const github = current ?? fallback;
  const studies = new Map(projects.map(project => [project.repository, project]));
  const originals = github.repositories.filter(repo => !repo.fork);
  const visible = originals.flatMap(repo => {
    const project = studies.get(repo.name);
    if (!project) return [];
    const repositoryUrl = `${profile.github}/${project.repository}`;
    const related = project.link?.startsWith(profile.github + "/");
    const link = related && !github.repositories.some(repo => project.link === `${profile.github}/${repo.name}`)
      ? undefined : project.link;
    return [{ ...project, path: `/projects/${project.slug}`, repositoryUrl, link, stars: repo.stars, archived: repo.archived }];
  });
  return {
    profile,
    github,
    snapshot: current === null,
    chapters,
    projects: visible,
    domains,
  };
}
