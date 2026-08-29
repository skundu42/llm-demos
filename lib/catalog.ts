export const DEMO_CATALOG = [
  { number: "01", slug: "token-loop", title: "Token generation loop", description: "Follow a response one token and one model pass at a time.", href: "/token-loop", family: "Generation" },
  { number: "02", slug: "temperature", title: "Temperature", description: "Reshape a probability distribution from focused to exploratory.", href: "/temperature", family: "Generation" },
  { number: "03", slug: "embeddings", title: "Embedding space", description: "Explore semantic neighborhoods and vector arithmetic.", href: "/embeddings", family: "Representation" },
  { number: "04", slug: "attention", title: "Attention map", description: "Compare how different heads connect tokens.", href: "/attention", family: "Architecture" },
  { number: "05", slug: "tokenizer", title: "Tokenizer playground", description: "Split text into model-readable pieces, IDs, and bytes.", href: "/demos/tokenizer", family: "Input" },
  { number: "06", slug: "sampling", title: "Top-k & top-p", description: "Watch candidate filtering change the next-token pool.", href: "/demos/sampling", family: "Generation" },
  { number: "07", slug: "kv-cache", title: "KV cache", description: "See cached attention state reduce repeated computation.", href: "/demos/kv-cache", family: "Inference" },
  { number: "08", slug: "transformer", title: "Transformer block", description: "Step a token through attention, normalization, and the MLP.", href: "/demos/transformer", family: "Architecture" },
  { number: "09", slug: "rag", title: "RAG pipeline", description: "Retrieve evidence, build context, and ground an answer.", href: "/demos/rag", family: "Systems" },
  { number: "10", slug: "moe", title: "Expert routing", description: "Route each token through a sparse mixture of experts.", href: "/demos/moe", family: "Architecture" },
  { number: "11", slug: "quantization", title: "Quantization", description: "Trade numerical precision for memory and speed.", href: "/demos/quantization", family: "Optimization" },
  { number: "12", slug: "fine-tuning", title: "Fine-tuning", description: "Watch loss fall as task behavior changes over epochs.", href: "/demos/fine-tuning", family: "Training" },
] as const;

export const ADVANCED_SLUGS = DEMO_CATALOG.slice(4).map(({ slug }) => slug);

export const DEMO_GUIDES: Record<string, { what: string; interaction: string; takeaway: string }> = {
  "Temperature": {
    what: "The bars are possible next tokens. Temperature rescales their logits before softmax, changing how peaked the distribution becomes.",
    interaction: "Switch between Focused and Creative, then sample repeatedly. Watch rare words gain probability and appear more often.",
    takeaway: "Temperature changes randomness, not the model’s knowledge. Low values are consistent; high values are varied but riskier.",
  },
  "Embedding space": {
    what: "Each point represents a word vector. Nearby points have been placed together because their meanings or usage patterns are similar.",
    interaction: "Select words to redraw nearest-neighbor links. Follow the dashed vector path for king − prince + princess.",
    takeaway: "Embeddings encode relationships as direction and distance, allowing semantic search and vector arithmetic.",
  },
  "Attention map": {
    what: "Every cell measures how strongly one query token reads from a key token. Dark cells carry more information into the next representation.",
    interaction: "Choose a query token and switch between syntax, local, and long-range heads to compare connection patterns.",
    takeaway: "Different attention heads can specialize in different relationships while processing the same sentence.",
  },
  "Tokenizer playground": {
    what: "The colored pieces are the discrete units the model receives. IDs index vocabulary entries; bytes show their underlying encoding.",
    interaction: "Edit the sentence and click individual pieces. Notice how punctuation and leading spaces can become separate or attached tokens.",
    takeaway: "Models process tokens rather than words. Token boundaries affect context length, cost, and how text is learned.",
  },
  "Top-k & top-p sampling": {
    what: "The chart starts with next-token probabilities, removes candidates outside the chosen limits, then renormalizes the survivors.",
    interaction: "Lower top-k or top-p and sample again. Crossed-out rows cannot be selected, even when they originally had some probability.",
    takeaway: "Sampling filters control the candidate pool; temperature controls the shape of probabilities within that pool.",
  },
  "KV cache": {
    what: "Each filled square is a cached key/value state for an earlier token. The newest token reads those states and appends one new slot.",
    interaction: "Increase sequence length and toggle the cache. Compare attention-work counts and the percentage of repeated work avoided.",
    takeaway: "KV caching makes generation faster by spending memory to avoid recomputing earlier token projections.",
  },
  "Transformer block": {
    what: "The five blocks are the operations that update one token’s residual-stream vector inside a transformer layer.",
    interaction: "Advance through embedding, attention, normalization, and the MLP. Watch the vector values change after each operation.",
    takeaway: "A transformer repeatedly mixes context and transforms features while residual connections preserve useful information.",
  },
  "RAG pipeline": {
    what: "The three lanes separate the user query, retrieved documents, and generated answer. Similarity scores rank possible evidence.",
    interaction: "Choose a question, retrieve documents, then generate. Only the highest-scoring documents enter the model context.",
    takeaway: "RAG does not retrain the model; it supplies relevant external evidence at answer time to improve grounding.",
  },
  "Expert routing": {
    what: "The router scores eight specialized feed-forward experts, but only the two highlighted experts process the selected token.",
    interaction: "Route tokens such as calculate, translate, and beautiful. Watch the active experts and router percentages change.",
    takeaway: "Mixture-of-Experts models increase capacity without activating every parameter for every token.",
  },
  "Quantization": {
    what: "The matrices compare original floating-point weights with values rounded onto a smaller set of representable levels.",
    interaction: "Switch between FP16, INT8, and INT4. Compare model memory, compression, and root-mean-square error.",
    takeaway: "Lower precision saves memory and can improve speed, but aggressive rounding can reduce model quality.",
  },
  "Fine-tuning": {
    what: "The curve is task loss over training epochs. The bars show probability shifting from generic output toward the target format.",
    interaction: "Jump between epochs 0, 5, and 10. Compare loss, examples seen, and the changing response preference.",
    takeaway: "Fine-tuning updates model weights so desired behavior becomes more probable, while too much training can overfit.",
  },
};
