import fs from "node:fs";
import path from "node:path";

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
  "your", "you", "can", "have", "has", "not", "but", "when", "what", "into",
  "about", "over", "more", "than", "also", "may", "any", "all", "its",
]);

export function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}

function buildTermVector(tokens, idfMap) {
  const counts = new Map();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) || 0) + 1);
  }
  const vec = {};
  let normSq = 0;
  for (const [term, count] of counts.entries()) {
    const tf = 1 + Math.log(count);
    const idf = idfMap.get(term) || 1;
    const weight = tf * idf;
    vec[term] = weight;
    normSq += weight * weight;
  }
  return { vec, norm: Math.sqrt(normSq) || 1 };
}

function cosineSimilarity(a, b) {
  let dot = 0;
  for (const [term, weight] of Object.entries(a.vec)) {
    if (b.vec[term]) {
      dot += weight * b.vec[term];
    }
  }
  return dot / ((a.norm || 1) * (b.norm || 1));
}

export class KnowledgeVectorStore {
  constructor() {
    this.articles = [];
    this.chunks = [];
    this.idf = new Map();
  }

  loadFromIndex(indexData) {
    this.articles = indexData.articles || [];
    this.chunks = indexData.chunks || [];
    this.idf = new Map(Object.entries(indexData.idf || {}));
  }

  buildFromChunks(articles, rawChunks) {
    this.articles = articles;
    const docFreq = new Map();
    const tokenizedChunks = rawChunks.map((chunk) => {
      const tokens = tokenize(`${chunk.title} ${chunk.category} ${chunk.content}`);
      for (const uniqueTerm of new Set(tokens)) {
        docFreq.set(uniqueTerm, (docFreq.get(uniqueTerm) || 0) + 1);
      }
      return { ...chunk, tokens };
    });

    const totalDocs = Math.max(tokenizedChunks.length, 1);
    this.idf = new Map();
    for (const [term, df] of docFreq.entries()) {
      this.idf.set(term, Math.log(1 + totalDocs / df));
    }

    this.chunks = tokenizedChunks.map(({ tokens, ...rest }) => ({
      ...rest,
      ...buildTermVector(tokens, this.idf),
    }));
  }

  saveToFile(filePath) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(
      filePath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          articleCount: this.articles.length,
          chunkCount: this.chunks.length,
          idf: Object.fromEntries(this.idf),
          articles: this.articles,
          chunks: this.chunks,
        },
        null,
        2
      ),
      "utf8"
    );
  }

  search(query, topK = 3) {
    if (!this.chunks.length) return [];
    const tokens = tokenize(query);
    if (!tokens.length) {
      return this.chunks.slice(0, topK).map((c) => ({
        articleId: c.articleId,
        title: c.title,
        category: c.category,
        reviewedBy: c.reviewedBy,
        section: c.section,
        content: c.content,
        score: 0.1,
      }));
    }

    const queryVec = buildTermVector(tokens, this.idf);
    return this.chunks
      .map((chunk) => ({
        articleId: chunk.articleId,
        title: chunk.title,
        category: chunk.category,
        reviewedBy: chunk.reviewedBy,
        section: chunk.section,
        content: chunk.content,
        score: Number(cosineSimilarity(queryVec, chunk).toFixed(4)),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  listArticles() {
    return this.articles;
  }
}

export const vectorStore = new KnowledgeVectorStore();
