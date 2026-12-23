/**
 * sitemap.xml generado en el build: páginas públicas + cada caso de la colección.
 * Fuera a propósito: /estilo (noindex), /dashboard (privado) y /api.
 */
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
	const base = site ?? new URL("https://orpira.es");
	const cases = (await getCollection("cases")).sort((a, b) => a.data.order - b.data.order);

	const abs = (path: string) => new URL(path, base).toString();
	// Google solo tiene en cuenta <lastmod>: ni prioridad ni frecuencia.
	const latest = cases.map((c) => c.data.updated).sort().at(-1);

	const pages: { path: string; updated?: string; image?: string }[] = [
		{ path: "/", updated: latest, image: "/og/portada.jpg" },
		...cases.map((c) => ({ path: `/casos/${c.id}`, updated: c.data.updated, image: `/og/${c.id}.jpg` })),
		{ path: "/privacidad" },
	];

	const urls = pages
		.map((p) =>
			[
				"  <url>",
				`    <loc>${abs(p.path)}</loc>`,
				p.updated && `    <lastmod>${p.updated}</lastmod>`,
				p.image && `    <image:image><image:loc>${abs(p.image)}</image:loc></image:image>`,
				"  </url>",
			]
				.filter(Boolean)
				.join("\n"),
		)
		.join("\n");

	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;

	return new Response(xml, {
		headers: { "Content-Type": "application/xml; charset=utf-8" },
	});
};
