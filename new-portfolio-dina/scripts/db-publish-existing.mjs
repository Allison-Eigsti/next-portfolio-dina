import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import Project from "../src/models/Project.js";

// One-time cutover helper: the legacy admin never wrote `published`, so every
// imported project starts as a draft. Run this once against the imported data.
// Do not run it after launch, or it will republish projects hidden in the admin.
const apply = process.argv.includes("--apply");

async function main() {
  const connection = await connectDB();
  const projects = await Project.find({})
    .select("title slug published")
    .sort({ createdAt: 1 })
    .lean();

  console.log(`Database: ${connection.name}`);
  console.log(`${projects.length} project(s) found.`);

  for (const project of projects) {
    console.log(
      `- ${project.title} (${project.slug}) published=${project.published}`,
    );
  }

  if (!apply) {
    console.log("Dry run. Pass --apply to set published=true for all projects.");
    return;
  }

  const result = await Project.updateMany(
    { published: { $ne: true } },
    { $set: { published: true } },
  );

  console.log(`Published ${result.modifiedCount} project(s).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
