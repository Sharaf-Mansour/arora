import { writeFile } from "node:fs/promises";
import { fetchCompanyProfile } from "../data/procare";

async function refresh() {
  const { github, activity } = await fetchCompanyProfile();
  const { counts, ...range } = activity;
  const json = JSON.stringify({ github, activity: { ...range, counts } }, null, 2);
  await writeFile(new URL("../data/procare.json", import.meta.url), json + "\n");
  console.log(`${github.owner} · ${github.repositories.length} public repos · ${activity.total} contributions · ${activity.start} to ${activity.end}`);
}

refresh().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
