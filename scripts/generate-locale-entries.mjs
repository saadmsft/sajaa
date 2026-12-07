import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve(import.meta.dirname, "../dist");
const indexPath = path.join(distDir, "index.html");
const html = fs.readFileSync(indexPath, "utf8");

const arHtml = html
  .replace(
    '<html lang="en" class="dark">',
    '<html lang="ar" dir="rtl" data-default-lang="ar" data-asset-prefix="../" class="dark">'
  )
  .replace(
    /<title>[\s\S]*?<\/title>/,
    "<title>سَجَى — صوتيات عصبية للتركيز والاسترخاء والنوم</title>"
  );

const urHtml = html
  .replace(
    '<html lang="en" class="dark">',
    '<html lang="ur" dir="rtl" data-default-lang="ur" data-asset-prefix="../" class="dark">'
  )
  .replace(
    /<title>[\s\S]*?<\/title>/,
    "<title>سَجَى — توجہ، سکون اور نیند کی سائنسی آڈیو</title>"
  );

fs.mkdirSync(path.join(distDir, "ar"), { recursive: true });
fs.mkdirSync(path.join(distDir, "ur"), { recursive: true });

fs.writeFileSync(path.join(distDir, "ar", "index.html"), arHtml, "utf8");
fs.writeFileSync(path.join(distDir, "ur", "index.html"), urHtml, "utf8");
fs.writeFileSync(path.join(distDir, "404.html"), html, "utf8");
fs.writeFileSync(path.join(distDir, ".nojekyll"), "", "utf8");

console.log("Generated dist/ar/index.html, dist/ur/index.html, dist/404.html, and dist/.nojekyll");
