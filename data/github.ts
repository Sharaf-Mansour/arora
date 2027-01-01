import { z } from "zod";

export const repositoryName = z.string().regex(/^[\w.-]+$/).refine(name => name !== "." && name !== "..");
const repository = z.object({
  name: repositoryName,
  language: z.string().nullable(),
  fork: z.boolean(),
  archived: z.boolean(),
  stars: z.int().nonnegative(),
  pushedAt: z.iso.datetime().nullable(),
});

export const inventory = z.object({
  owner: z.string().regex(/^[\w-]+$/),
  asOf: z.iso.date(),
  repositories: z.array(repository),
}).refine(({ repositories }) =>
  new Set(repositories.map(repo => repo.name.toLowerCase())).size === repositories.length,
  "Duplicate GitHub repository",
);

export type Inventory = z.infer<typeof inventory>;

// Use the public user endpoint without credentials. Never follow a repository
// URL supplied by a response or expose unreviewed descriptions and homepages.
export async function fetchInventory(owner: string, request = fetch): Promise<Inventory> {
  const pageSchema = z.array(repository.omit({ pushedAt: true, stars: true }).extend({
    owner: z.object({ login: z.literal(owner) }),
    private: z.literal(false),
    visibility: z.literal("public"),
    pushed_at: repository.shape.pushedAt,
    stargazers_count: repository.shape.stars,
  }));
  const repositories: Inventory["repositories"] = [];
  const signal = AbortSignal.timeout(10000);
  let asOf = "";
  // The page already revalidates as a unit. A second, per-request cache can
  // reuse old pages across builds and mix data from different refreshes.
  for (let page = 1; ; page++) {
    const response = await request(
      `https://api.github.com/users/${encodeURIComponent(owner)}/repos?type=owner&sort=full_name&direction=asc&per_page=100&page=${page}`,
      {
        signal,
        cache: "no-store",
        headers: { Accept: "application/vnd.github+json", "User-Agent": "arora-portfolio" },
      },
    );
    if (!response.ok) throw new Error(`GitHub returned ${response.status} on page ${page}`);
    const rows = pageSchema.parse(await response.json());
    const date = new Date(response.headers.get("date") ?? Date.now()).toISOString().slice(0, 10);
    if (!asOf || date < asOf) asOf = date;
    for (const { name, language, fork, archived, pushed_at, stargazers_count } of rows) {
      repositories.push({ name, language, fork, archived, stars: stargazers_count, pushedAt: pushed_at });
    }
    if (rows.length < 100) break;
  }
  repositories.sort((a, b) => b.stars - a.stars ||
    (b.pushedAt ?? "").localeCompare(a.pushedAt ?? "") || a.name.localeCompare(b.name));
  return inventory.parse({ owner, asOf, repositories });
}
