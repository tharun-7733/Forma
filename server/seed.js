import { client, collections } from "./db.js";
const samples = [
  [
    "Sonora",
    "An audio workspace for trimming recordings and sharing clips with your team.",
    "React,TypeScript,Web Audio",
    "Productivity",
    "wave",
    "Maya Chen",
  ],
  [
    "Branchly",
    "Track pull requests and review times across all your GitHub repositories.",
    "Next.js,Node.js,MongoDB",
    "Developer tools",
    "mint",
    "Arjun Rao",
  ],
  [
    "Orbit",
    "Explore the solar system in an interactive 3D playground built for the web.",
    "Three.js,React,WebGL",
    "Design",
    "orbit",
    "Leo Silva",
  ],
  [
    "Solstice",
    "Turn a short brief into a color palette with accessible text pairings.",
    "Python,React,FastAPI",
    "AI",
    "sun",
    "Zoe Park",
  ],
  [
    "Gridkit",
    "A modular library of accessible building blocks for design systems.",
    "Vue,TypeScript,CSS",
    "Design",
    "tiles",
    "Nina Rossi",
  ],
  [
    "Relay",
    "A visual editor for connecting APIs and testing automated workflows.",
    "Node.js,Express,React",
    "Developer tools",
    "flow",
    "Sam Rivera",
  ],
];
try {
  const { users, projects } = await collections();
  for (const [
    i,
    [title, description, tags, category, cover, name],
  ] of samples.entries()) {
    const owner = "sample-" + i;
    await users.updateOne(
      { _id: owner },
      {
        $setOnInsert: {
          name,
          email: owner + "@example.invalid",
          bio: "Sample developer profile for " + title + ".",
        },
      },
      { upsert: true },
    );
    await projects.updateOne(
      { _id: owner },
      {
        $setOnInsert: {
          title,
          description,
          tags: tags.split(","),
          category,
          cover,
          url: "",
          owner,
          created: new Date(Date.now() - i * 3600000),
          votes: samples
            .map((_, j) => "sample-" + j)
            .filter((id, j) => id !== owner && j % 3 !== i % 3),
          comments: [
            {
              _id: owner,
              user: "sample-" + ((i + 1) % 6),
              text: [
                "Can I export clips as WAV files?",
                "Can the dashboard group reviews by team?",
                "I would love a fullscreen mode.",
                "Can I save palettes as CSS variables?",
                "Does this support keyboard navigation?",
                "Can I share a workflow with my team?",
              ][i],
              created: new Date(),
            },
          ],
        },
      },
      { upsert: true },
    );
  }
  console.log("Six example projects available.");
} finally {
  await client.close();
}
