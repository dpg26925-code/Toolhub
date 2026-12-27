import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site-layout";
import { ToolCard } from "@/components/tool-card";
import { getCategory, toolsInCategory, CATEGORIES } from "@/lib/tools-data";
import type { Tool } from "@/lib/tools-data";
import { abs } from "@/lib/site";
import { CategoryIcon, CategoryDot } from "@/components/category-icon";
import { FxProCategoryBanner } from "@/components/partner/FxProCategoryBanner";

export const Route = createFileRoute("/categories/$slug")({
  loader: ({ params }) => {
    const category = getCategory(params.slug);
    if (!category) throw notFound();
    return { category, tools: toolsInCategory(params.slug) };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Category not found — Nexatools" }, { name: "robots", content: "noindex" }] };
    const { category, tools } = loaderData;
    const title = `${category.name} Tools — ${tools.length} Free Online ${category.name} Utilities | Nexatools`;
    const metaDesc = `${category.description} ${tools.length} free, browser-based ${category.name.toLowerCase()} tools — no sign-up, no uploads to the cloud.`.slice(0, 160);
    const url = abs(`/categories/${params.slug}`);
    return {
      meta: [
        { title },
        { name: "description", content: metaDesc },
        { property: "og:title", content: title },
        { property: "og:description", content: metaDesc },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: metaDesc },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `${category.name} Tools`,
            description: category.description,
            url,
            isPartOf: { "@type": "WebSite", name: "Nexatools", url: abs("/") },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: tools.length,
              itemListElement: tools.map((t, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: abs(`/tools/${t.slug}`),
                name: t.name,
              })),
            },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
              { "@type": "ListItem", position: 2, name: "Tools", item: abs("/tools") },
              { "@type": "ListItem", position: 3, name: (category.name || category.slug).trim(), item: url },
            ],
          }),
        },
      ],
    };
  },
  component: CategoryPage,
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Category not found</h1>
        <p className="mt-2 text-muted-foreground">Try browsing all tools instead.</p>
        <Link to="/tools" className="mt-6 inline-block text-primary hover:underline">All tools →</Link>
      </div>
    </SiteLayout>
  ),
  errorComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
      </div>
    </SiteLayout>
  ),
});

function CategoryPage() {
  const { category, tools } = Route.useLoaderData();
  const isTraderCategory = category.slug === "trader";
  const others = CATEGORIES.filter((c) => c.slug !== category.slug).slice(0, 8);
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-8">
          <Link to="/tools" className="text-sm text-muted-foreground hover:text-primary">← All tools</Link>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl">
            <CategoryIcon slug={category.slug} size={44} />
            <span>{category.name} tools</span>
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{category.description}</p>
        </div>

        {isTraderCategory && <FxProCategoryBanner />}

        {tools.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No tools in this category yet. Check back soon.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((t: Tool) => (<ToolCard key={t.slug} tool={t} />))}
          </div>
        )}

        {others.length > 0 && (
          <section aria-labelledby="other-categories" className="mt-16 border-t pt-10">
            <h2 id="other-categories" className="text-xl font-bold tracking-tight">Explore other categories</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {others.map((c) => (
                <li key={c.slug}>
                  <Link
                    to="/categories/$slug"
                    params={{ slug: c.slug }}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-foreground transition hover:border-primary/40 hover:text-primary"
                  >
                    <CategoryDot slug={c.slug} size={18} />
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              Or see the full <Link to="/tools" className="text-primary hover:underline">tools directory</Link>.
            </p>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}
