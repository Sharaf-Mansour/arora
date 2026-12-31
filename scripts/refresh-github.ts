import { writeFile } from "node:fs/promises";
import content from "../data/content.json";
import { fetchInventory } from "../data/github";

async function refresh() {
  const owner = new URL(content.profile.github).pathname.split("/")[1];
  const snapshot = await fetchInventory(owner);
  const originals = snapshot.repositories.filter(repo => !repo.fork);
  for (const project of content.projects) {
    if (!originals.some(repo => repo.name === project.repository && !repo.archived)) {
      throw new Error(`Review ${project.repository} before updating the snapshot`);
    }
    if (project.link?.startsWith(content.profile.github + "/") &&
        !snapshot.repositories.some(repo => project.link === `${content.profile.github}/${repo.name}`)) {
      throw new Error(`Review the related repository for ${project.repository}`);
    }
  }

  // One repository per line keeps the generated snapshot easy to review.
  const rows = snapshot.repositories.map(repo => JSON.stringify(repo)).join(",\n    ");
  await writeFile(new URL("../data/github.json", import.meta.url),
    `{\n  "owner": ${JSON.stringify(owner)},\n  "asOf": "${snapshot.asOf}",\n  "repositories": [\n    ${rows}\n  ]\n}\n`);
  console.log(`${snapshot.asOf} · ${snapshot.repositories.length} public repositories · ${originals.length} non-forks`);
}

refresh().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
