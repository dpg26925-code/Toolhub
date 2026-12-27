import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { CATEGORIES, TOOLS } from "@/lib/tools-data";
import { hasCustomToolContent } from "@/lib/tool-content";
import { SITE_URL } from "@/lib/site";
import { listStaticBlogSlugs } from "@/generated/blog-index";

const BASE_URL = SITE_URL;
const SITE_LASTMOD = "2026-12-27";

const PRIORITY_TOOL_SLUGS = new Set([
  "driving-distance-calculator",
  "youtube-money-calculator",
  "coupon-code-generator",
  "image-compressor",
  "chemistry-balancer",
  "13th-month-pay-calculator",
  "bir-withholding-tax-calculator",
  "sss-contribution-calculator",
  "pag-ibig-contribution-calculator",
  "philhealth-calculator",
  "overtime-calculator-philippines",
  "holiday-pay-calculator-ph",
  "binary-options-money-management-calculator",
  "leave-conversion-calculator-ph",
  "bir-vat-calculator-ph",
  "tiktok-live-diamonds-calculator",
  "sec-registration-fee-calculator-ph",
]);

interface Entry { path: string; changefreq: string; priority: string; lastmod?: string }

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const blogEntries: Entry[] = listStaticBlogSlugs().map((p) => ({
          path: `/blog/${p.slug}`,
          changefreq: "monthly",
          priority: "0.7",
          lastmod: p.updated_at ? new Date(p.updated_at).toISOString().slice(0, 10) : SITE_LASTMOD,
        }));
        const entries: Entry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0", lastmod: SITE_LASTMOD },
          { path: "/tools", changefreq: "weekly", priority: "0.9", lastmod: SITE_LASTMOD },
          { path: "/pricing", changefreq: "monthly", priority: "0.8", lastmod: SITE_LASTMOD },
          { path: "/about", changefreq: "monthly", priority: "0.6", lastmod: SITE_LASTMOD },
          { path: "/contact", changefreq: "monthly", priority: "0.6", lastmod: SITE_LASTMOD },
          { path: "/disclaimer", changefreq: "yearly", priority: "0.4", lastmod: SITE_LASTMOD },
          { path: "/faq", changefreq: "monthly", priority: "0.5", lastmod: SITE_LASTMOD },
          { path: "/blog", changefreq: "weekly", priority: "0.8", lastmod: SITE_LASTMOD },
          { path: "/terms", changefreq: "yearly", priority: "0.3", lastmod: SITE_LASTMOD },
          { path: "/privacy", changefreq: "yearly", priority: "0.3", lastmod: SITE_LASTMOD },
          ...CATEGORIES.map((c) => ({ path: `/categories/${c.slug}`, changefreq: "weekly", priority: "0.7", lastmod: SITE_LASTMOD })),
          ...TOOLS.filter((t) => hasCustomToolContent(t.slug)).map((t) => ({
            path: `/tools/${t.slug}`,
            changefreq: "weekly",
            priority: PRIORITY_TOOL_SLUGS.has(t.slug) ? "0.9" : "0.7",
            lastmod: SITE_LASTMOD,
          })),
          ...blogEntries,
        ];
        const urls = entries.map((e) => {
          const lastmod = e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : "";
          return `  <url>\n    <loc>${BASE_URL}${e.path}</loc>${lastmod}\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`;
        });
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } });
      },
    },
  },
});