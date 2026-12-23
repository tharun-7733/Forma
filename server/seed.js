import { client, collections } from "./db.js";
import { seed } from "./samples.js";
try {
  await seed(await collections());
  console.log("Six example projects available.");
} finally {
  await client.close();
}
