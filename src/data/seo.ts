/**
 * Datos estructurados (JSON-LD) de schema.org.
 * Portada: WebSite + ProfilePage + Person + ItemList. Casos: Article + VideoObject + BreadcrumbList.
 * Solo datos públicos y verificables; sin teléfono ni email.
 */
export const SITE_URL = "https://orpira.es";

const personId = `${SITE_URL}/#persona`;
const websiteId = `${SITE_URL}/#web`;

const sameAs = [
	"https://www.linkedin.com/in/orlando-pineda-raad-273402257",
	"https://github.com/Orpira",
];

export const person = {
	"@type": "Person",
	"@id": personId,
	name: "Orlando Pineda Raad",
	alternateName: ["OrPiRa", "Orlando Pineda"],
	url: SITE_URL,
	image: `${SITE_URL}/og/portada.jpg`,
	jobTitle: "Desarrollador de producto Full Stack",
	description:
		"Apps web, PWA y Android, tiempo real, 3D e IA aplicada, de la idea al despliegue.",
	address: {
		"@type": "PostalAddress",
		addressLocality: "Bilbao",
		addressRegion: "Bizkaia",
		addressCountry: "ES",
	},
	knowsAbout: [
		"Desarrollo web Full Stack",
		"Herramientas internas a medida",
		"Integración de IA en procesos",
		"React",
		"Astro",
		"Next.js",
		"Node.js",
		"PostgreSQL",
		"Supabase",
	],
	sameAs,
};

export const homeJsonLd = (cases: { slug: string; title: string }[]) => ({
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "WebSite",
			"@id": websiteId,
			url: SITE_URL,
			name: "OrPiRa",
			inLanguage: "es-ES",
			publisher: { "@id": personId },
		},
		{
			"@type": "ProfilePage",
			"@id": `${SITE_URL}/#perfil`,
			url: SITE_URL,
			inLanguage: "es-ES",
			isPartOf: { "@id": websiteId },
			mainEntity: { "@id": personId },
		},
		person,
		{
			"@type": "ItemList",
			name: "Proyectos de OrPiRa",
			itemListElement: cases.map((c, i) => ({
				"@type": "ListItem",
				position: i + 1,
				name: c.title,
				url: `${SITE_URL}/casos/${c.slug}`,
			})),
		},
	],
});

interface CaseLd {
	slug: string;
	title: string;
	description: string;
	headline: string;
	tags: string[];
	platform: string;
	demoUrl?: string;
	published: string;
	updated: string;
	video?: { src: string; poster: string; duration: string; uploaded: string; description: string };
}

/** "1:19" → "PT1M19S" (formato de duración de schema.org). */
const isoDuration = (mmss: string) => {
	const [m, s] = mmss.split(":").map(Number);
	return `PT${m}M${s}S`;
};

export const caseJsonLd = (c: CaseLd) => {
	const url = `${SITE_URL}/casos/${c.slug}`;
	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Article",
				"@id": `${url}#articulo`,
				headline: `${c.title}: ${c.headline}`.slice(0, 110),
				description: c.description,
				url,
				mainEntityOfPage: url,
				image: `${SITE_URL}/og/${c.slug}.jpg`,
				inLanguage: "es-ES",
				author: { "@type": "Person", "@id": personId, name: "Orlando Pineda Raad", url: SITE_URL },
				publisher: { "@type": "Person", "@id": personId, name: "Orlando Pineda Raad" },
				datePublished: c.published,
				dateModified: c.updated,
				keywords: c.tags.join(", "),
				about: {
					"@type": "SoftwareApplication",
					name: c.title,
					applicationCategory: "WebApplication",
					operatingSystem: c.platform,
					...(c.demoUrl ? { url: c.demoUrl } : {}),
				},
			},
			...(c.video
				? [
						{
							"@type": "VideoObject",
							"@id": `${url}#video`,
							name: `Demostración de ${c.title}`,
							description: c.video.description,
							thumbnailUrl: `${SITE_URL}${c.video.poster}`,
							contentUrl: `${SITE_URL}${c.video.src}`,
							uploadDate: `${c.video.uploaded}T00:00:00+01:00`,
							duration: isoDuration(c.video.duration),
							inLanguage: "es-ES",
						},
					]
				: []),
			{
				"@type": "BreadcrumbList",
				itemListElement: [
					{ "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
					{ "@type": "ListItem", position: 2, name: "Proyectos", item: `${SITE_URL}/#casos` },
					{ "@type": "ListItem", position: 3, name: c.title, item: url },
				],
			},
		],
	};
};
