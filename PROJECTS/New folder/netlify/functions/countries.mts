// Calls the REST Countries API on the server, so the API key never reaches the browser.
//   /api/countries               every country
//   /api/countries?region=Asia   countries in one region
//   /api/countries?name=France   full details, by name
//   /api/countries?code=BEL      name only, by three-letter code
const API_URL = "https://api.restcountries.com/countries/v5";
const PAGE_SIZE = 100;
const REGIONS = ["Africa", "America", "Asia", "Europe", "Oceania"];
const CARD_FIELDS = "names.common,flag.url_svg,population,region,capitals";

async function callApi(path: string, params: Record<string, string>) {
	const response = await fetch(`${API_URL}${path}?${new URLSearchParams(params)}`, {
		headers: { Authorization: `Bearer ${process.env.RESTCOUNTRIES_API_KEY}` },
		signal: AbortSignal.timeout(8000),
	});
	if (!response.ok) {
		throw new Error(`REST Countries responded with ${response.status}`);
	}
	return (await response.json()).data;
}

async function listCountries(filter: Record<string, string>) {
	const getPage = (offset: number) =>
		callApi("", {
			...filter,
			limit: String(PAGE_SIZE),
			offset: String(offset),
			response_fields: CARD_FIELDS,
		});

	const first = await getPage(0);
	const offsets: number[] = [];
	for (let offset = PAGE_SIZE; offset < first.meta.total; offset += PAGE_SIZE) {
		offsets.push(offset);
	}
	const rest = await Promise.all(offsets.map(getPage));
	return [first, ...rest].flatMap((page) => page.objects);
}

export default async (req: Request) => {
	const params = new URL(req.url).searchParams;
	const region = params.get("region");
	const name = params.get("name");
	const code = params.get("code");

	if (
		(region !== null && !REGIONS.includes(region)) ||
		(name !== null && (name.trim() === "" || name.length > 100)) ||
		(code !== null && !/^[A-Z]{3}$/.test(code))
	) {
		return Response.json({ error: "Invalid search" }, { status: 400 });
	}

	if (!process.env.RESTCOUNTRIES_API_KEY) {
		console.error("RESTCOUNTRIES_API_KEY is not set");
		return Response.json({ error: "Countries are unavailable" }, { status: 500 });
	}

	try {
		let objects;
		if (name !== null) {
			objects = (await callApi("/names.common", { q: name })).objects;
		} else if (code !== null) {
			objects = (await callApi(`/codes.alpha_3/${code}`, { response_fields: "names.common" })).objects;
		} else {
			objects = await listCountries(region ? { region } : {});
		}
		return Response.json(
			{ data: { objects } },
			{
				headers: {
					"Cache-Control": "public, max-age=0, must-revalidate",
					"Netlify-CDN-Cache-Control": "public, durable, max-age=3600",
					"Netlify-Vary": "query=region|name|code",
				},
			},
		);
	} catch (error) {
		console.error(error);
		return Response.json({ error: "Countries are unavailable" }, { status: 502 });
	}
};

export const config = { path: "/api/countries", method: "GET" };
