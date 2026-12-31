export const ACCESS_KEY = "g5dC7xx-3k_3BoYMqBz0R2bNcgmjo0Axfz1_2gdHk3Q";
export const SOURCE_NAME = "Unsplash";

const UTM = "?utm_source=my_life_2027&utm_medium=referral";
export const SOURCE_URL = "https://unsplash.com/" + UTM;
const headers = () => ({ Authorization: "Client-ID " + ACCESS_KEY });

export async function searchPhotos(query, page = 1) {
  if (ACCESS_KEY.startsWith("PASTE")) throw new Error("Add your Unsplash Access Key in photosearch.js first.");
  const r = await fetch("https://api.unsplash.com/search/photos?query=" + encodeURIComponent(query) + "&per_page=18&page=" + page,
    { headers: headers() });
  if (!r.ok) throw new Error("Unsplash answered " + r.status);
  const data = await r.json();
  return {
    photos: data.results.map(p => ({
      id: p.id,
      thumb: p.urls.small,
      src: p.urls.regular,
      photographer: p.user.name,
      url: p.user.links.html + UTM,
      download: p.links.download_location,
      alt: p.alt_description
    })),
    hasMore: page < data.total_pages
  };
}

export function trackDownload(photo) {
  if (photo.download) fetch(photo.download, { headers: headers() }).catch(() => {});
}
