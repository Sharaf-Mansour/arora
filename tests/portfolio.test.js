import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { fetchInventory } from "../data/github";
import { getPortfolio } from "../data/portfolio";
import snapshot from "../data/github.json";
import content from "../data/content.json";

const publicRepo = (name, overrides = {}) => ({
  name, owner: { login: snapshot.owner }, private: false, visibility: "public",
  language: null, fork: false, archived: false, pushed_at: null, stargazers_count: 0, ...overrides,
});
const page = rows => Response.json(rows, { headers: { date: "Thu, 31 Dec 2026 19:00:00 GMT" } });
const first = Array.from({ length: 100 }, (_, i) => publicRepo(`lib-${i}`));

test("reads every page without credentials and exposes only reviewed fields", async () => {
  const pages = [];
  const result = await fetchInventory(snapshot.owner, async (url, options) => {
    const request = new URL(url);
    expect(request.origin).toBe("https://api.github.com");
    expect(request.pathname).toBe(`/users/${snapshot.owner}/repos`);
    expect(request.searchParams.get("type")).toBe("owner");
    expect(new Headers(options.headers).has("authorization")).toBe(false);
    expect(options.next).toBeUndefined();
    expect(options.cache).toBe("no-store");
    pages.push(request.searchParams.get("page"));
    return page(pages.length === 1 ? first : [publicRepo("last", {
      pushed_at: "2026-12-01T08:00:00Z", fork: true, description: "omitted",
    })]);
  });
  expect(pages).toEqual(["1", "2"]);
  expect(result.asOf).toBe("2026-12-31");
  expect(result.repositories).toHaveLength(101);
  expect(result.repositories[0]).toEqual({
    name: "last", pushedAt: "2026-12-01T08:00:00Z", fork: true, language: null, archived: false, stars: 0,
  });
});

test("rejects private, foreign, duplicate and malformed entries", async () => {
  for (const rows of [
    [publicRepo("a", { private: true })],
    [publicRepo("a", { visibility: "internal" })],
    [publicRepo("a", { owner: { login: "other" } })],
    [publicRepo("a"), publicRepo("A")],
    [publicRepo("../other")],
    [publicRepo("a", { stargazers_count: -1 })],
  ]) {
    await expect(fetchInventory(snapshot.owner, () => page(rows))).rejects.toThrow();
  }
});

test("uses the whole dated snapshot if a subsequent page fails", async () => {
  const result = await getPortfolio(url => url.endsWith("page=1") ? page(first) : new Response(null, { status: 403 }));
  expect(result.snapshot).toBe(true);
  expect(result.github).toEqual(snapshot);
  expect(result.projects).toHaveLength(content.projects.length);
  const current = result.chapters.at(-1);
  expect(current.organization).toBe(result.profile.organization);
  expect(current.role).toBe(result.profile.role);
  for (const chapter of result.chapters) {
    expect(existsSync(new URL("../public" + chapter.image, import.meta.url))).toBe(true);
  }
  for (const project of result.projects) {
    expect(project.repositoryUrl).toBe(`${result.profile.github}/${project.repository}`);
    if (project.link?.startsWith("https://github.com/")) {
      expect(snapshot.repositories.some(repo => project.link === `${result.profile.github}/${repo.name}`)).toBe(true);
    }
  }
});

test("a fresh list drops unavailable projects, forks and stale links while labeling public archives", async () => {
  const sample = content.projects.find(p => p.link?.startsWith("https://github.com/"));
  const others = content.projects.filter(p => p !== sample);
  const result = await getPortfolio(() => page([
    publicRepo(sample.repository),
    publicRepo(others[0].repository, { archived: true }),
    publicRepo(others[1].repository, { fork: true }),
  ]));
  expect(result.snapshot).toBe(false);
  expect(result.github.repositories).toHaveLength(3);
  expect(result.projects).toHaveLength(2);
  expect(result.projects.find(p => p.repository === sample.repository).link).toBeUndefined();
  expect(result.projects.find(p => p.repository === others[0].repository).archived).toBe(true);
});

test("star order includes archives, breaks ties by push date and keeps forks off the gallery", async () => {
  const result = await getPortfolio(() => page([
    publicRepo("SimpleAPIArchitecture", { stargazers_count: 3 }),
    publicRepo("ServerMTA2.0", { archived: true, stargazers_count: 6, pushed_at: "2024-05-17T02:15:46Z" }),
    publicRepo("CVBuilder", { stargazers_count: 6, pushed_at: "2025-10-31T09:30:28Z" }),
    publicRepo("FinTrack", { stargazers_count: 15, fork: true }),
  ]));
  expect(result.projects.map(p => [p.repository, p.stars])).toEqual([
    ["CVBuilder", 6], ["ServerMTA2.0", 6], ["SimpleAPIArchitecture", 3],
  ]);
  expect(result.github.repositories).toHaveLength(4);
});
