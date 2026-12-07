import { createAiApp } from "./app.js";
import { env } from "./config/environment.js";
import { ingestKnowledgeBase } from "./rag/ingest.js";

const stats = ingestKnowledgeBase({ persist: true });
console.log(
  `[RAG] Indexed ${stats.articleCount} Knowledge Library guides (${stats.chunkCount} chunks)`
);

const app = createAiApp();
app.listen(env.port, () => {
  console.log(`[MediVoice AI Engine] Listening on http://localhost:${env.port}`);
});
