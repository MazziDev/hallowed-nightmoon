import axios from "axios";

const NASA_BASE = "https://images-api.nasa.gov";

export interface NasaAsset {
  title: string;
  description?: string;
  href: string;
}

export async function searchNasaAsset(query: string): Promise<NasaAsset | null> {
  try {
    const url = `${NASA_BASE}/search?q=${encodeURIComponent(query)}&media_type=image`;
    const response = await axios.get(url, { timeout: 5000 });
    const item = response.data?.collection?.items?.[0];
    if (!item) return null;
    const metadata = item.data?.[0];
    const imageHref = item.links?.[0]?.href;
    if (!metadata || !imageHref) return null;

    return {
      title: metadata.title ?? query,
      description: metadata.description,
      href: imageHref,
    };
  } catch (error) {
    console.error("NASA asset fetch failed", error);
    return null;
  }
}
