import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite trả file .txt không kèm charset nên trình duyệt hiện sai dấu tiếng Việt.
const serveLlmsTxt = ({ middlewares }) => {
  middlewares.use("/llms.txt", (req, res) => {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end(readFileSync("public/llms.txt"));
  });
};
const llmsTxtUtf8 = { name: "llms-txt-utf8", configureServer: serveLlmsTxt, configurePreviewServer: serveLlmsTxt };

export default defineConfig({
  plugins: [react(), llmsTxtUtf8],
  server: { port: 5175, strictPort: true },
  preview: { port: 4175, strictPort: true },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.js"],
  },
});
