import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

// Local Vite only. Cloudflare Pages already serves these .html files at the
// extensionless URL, then 308s .html to that pretty path. A _redirects 200
// rewrite to .html fights that 308 and loops.
const prettyPaths = ["/jane-austen-quizzes", "/jane-austen-trivia"];

function prettyHtmlPages(): Plugin {
  const rewrite = (req: { url?: string }) => {
    if (!req.url) return;
    const [path, search] = req.url.split("?");
    if (!prettyPaths.includes(path)) return;
    req.url = `${path}.html${search ? `?${search}` : ""}`;
  };

  return {
    name: "pretty-html-pages",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        rewrite(req);
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        rewrite(req);
        next();
      });
    },
  };
}

export default defineConfig({
  // Absolute paths are more reliable on Cloudflare Pages / custom domains.
  base: "/",
  plugins: [prettyHtmlPages()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        support: resolve(__dirname, "support.html"),
        privacy: resolve(__dirname, "privacy-policy.html"),
        quizzes: resolve(__dirname, "jane-austen-quizzes.html"),
        trivia: resolve(__dirname, "jane-austen-trivia.html"),
        notFound: resolve(__dirname, "404.html"),
      },
    },
  },
});
