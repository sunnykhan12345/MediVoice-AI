import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { vectorStore } from "./vectorStore.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const KNOWLEDGE_DIR = path.resolve(__dirname, "../../knowledge");
export const INDEX_FILE = path.resolve(__dirname, "../../data/vector-index.json");

function parseMarkdownGuide(raw, fallbackId) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  const meta = {
    id: fallbackId,
    title: fallbackId,
    category: "General Health",
    readTime: "3 min read",
    reviewedBy: "MediVoice Clinical Editorial Board",
  };
  let body = raw;

  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const sep = line.indexOf(":");
      if (sep > 0) {
        const key = line.slice(0, sep).trim();
        const val = line.slice(sep + 1).trim();
        if (key && val) meta[key] = val;
      }
    }
    body = match[2].trim();
  }

  const sections = body.split(/\r?\n(?=##\s+)/).map((part) => part.trim()).filter(Boolean);
  const chunks = sections.map((sectionText, idx) => {
    const firstLine = sectionText.split(/\r?\n/)[0].replace(/^#+\s*/, "").trim();
    return {
      chunkId: `${meta.id}#${idx}`,
      articleId: meta.id,
      title: meta.title,
      category: meta.category,
      reviewedBy: meta.reviewedBy,
      section: firstLine || meta.title,
      content: sectionText,
    };
  });

  return {
    article: {
      ...meta,
      summary: body.replace(/^#.*\r?\n+/, "").slice(0, 220).trim(),
      content: body,
    },
    chunks,
  };
}

export function ingestKnowledgeBase({ persist = true } = {}) {
  const files = fs
    .readdirSync(KNOWLEDGE_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();

  const articles = [];
  const allChunks = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(KNOWLEDGE_DIR, file), "utf8");
    const { article, chunks } = parseMarkdownGuide(raw, file.replace(/\.md$/, ""));
    articles.push(article);
    allChunks.push(...chunks);
  }

  vectorStore.buildFromChunks(articles, allChunks);
  if (persist) {
    vectorStore.saveToFile(INDEX_FILE);
  }

  return {
    articleCount: articles.length,
    chunkCount: allChunks.length,
    indexFile: INDEX_FILE,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const stats = ingestKnowledgeBase({ persist: true });
  console.log(
    `[RAG Ingest] Indexed ${stats.articleCount} guides (${stats.chunkCount} chunks) -> ${stats.indexFile}`
  );
}
