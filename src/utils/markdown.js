import frontMatter from "front-matter";

// Vite bundles every post at build time (a browser cannot read the file system).
const files = import.meta.glob("/markdown/blog/*.mdx", {
  query: "?raw",
  import: "default",
  eager: true,
});

const posts = Object.entries(files).map(([path, raw]) => {
  const { attributes, body } = frontMatter(raw);
  return {
    ...attributes,
    slug: path
      .split("/")
      .pop()
      .replace(/\.mdx$/, ""),
    content: body,
  };
});

export function getPostBySlug(slug) {
  return posts.find((post) => post.slug === slug.replace(/\.mdx$/, ""));
}

export function getAllPosts() {
  // newest first
  return [...posts].sort((a, b) => new Date(b.date) - new Date(a.date));
}
