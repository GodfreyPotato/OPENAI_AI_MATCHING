
const OpenAI = require('openai')
const dotenv = require('dotenv')
dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ===============================
// 1️⃣ Create Embedding Function
// ===============================
async function createEmbedding(text) {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });

  return response.data[0].embedding;
}

// ===============================
// 2️⃣ Cosine Similarity
// ===============================
function cosineSimilarity(vecA, vecB) {
  const dotProduct = vecA.reduce((sum, value, i) => sum + value * vecB[i], 0);

  const magnitudeA = Math.sqrt(vecA.reduce((sum, value) => sum + value * value, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, value) => sum + value * value, 0));

  return dotProduct / (magnitudeA * magnitudeB);
}

// ===============================
// 3️⃣ Sample Resumes
// ===============================
const resumeTexts = [
  `John Doe - Backend Engineer
   4 years experience building REST APIs using Node.js and Express.
   Strong knowledge of authentication, JWT, MongoDB, and microservices.`,

  `Sarah Smith - Frontend Developer
   3 years experience building responsive web applications using React.
   Skilled in JavaScript, CSS, UI/UX, and modern frontend frameworks.`,

  `Michael Lee - Database Engineer
   5 years experience managing PostgreSQL databases.
   Expert in SQL optimization, indexing, schema design, and performance tuning.`,

  `David Kim - Network Engineer
   6 years experience in network infrastructure.
   Skilled in routing, switching, firewalls, TCP/IP, and Cisco networking.`
];

// ===============================
// 4️⃣ Sample Job Postings
// ===============================
const jobTexts = [
  `Backend Developer needed.
   Must have experience with Express.js, Node.js, REST APIs, and backend architecture.`,

  `Frontend Engineer required.
   Looking for strong React developer with experience in UI development and JavaScript.`,

  `Database Engineer position.
   Must have strong PostgreSQL knowledge, SQL optimization, and database performance tuning.`,

  `Network Engineer role.
   Experience with routing, switching, firewalls, and enterprise networking required.`
];

// ===============================
// 5️⃣ Embed All Text
// ===============================
async function embedAll(textArray) {
  const results = [];

  for (let text of textArray) {
    const embedding = await createEmbedding(text);
    results.push({ text, embedding });
  }

  return results;
}

// ===============================
// 6️⃣ Match Jobs to Resumes
// ===============================
async function matchJobsToResumes() {
  console.log("Generating embeddings...\n");

  const embeddedResumes = await embedAll(resumeTexts);
  const embeddedJobs = await embedAll(jobTexts);

  for (let job of embeddedJobs) {
    console.log("=================================");
    console.log("JOB:");
    console.log(job.text.trim());
    console.log("\nTop Candidates:");

    const scores = embeddedResumes.map(resume => ({
      resume: resume.text.split("\n")[0],
      score: cosineSimilarity(job.embedding, resume.embedding)
    }));

    scores.sort((a, b) => b.score - a.score);

    scores.forEach(candidate => {
      console.log(
        `${candidate.resume} → Score: ${candidate.score.toFixed(4)}`
      );
    });

    console.log("\n");
  }
}

matchJobsToResumes();