export type Gallery = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  photographer?: string | null;
  publishedAt?: string | null;
  items: {
    id: string;
    caption?: string | null;
    media: {
      url: string;
      deliveryUrl?: string | null;
      title?: string | null;
      altText?: string | null;
      caption?: string | null;
    };
  }[];
};

const dateFormat = new Intl.DateTimeFormat("ne-NP", {
  dateStyle: "long",
  timeZone: "Asia/Kathmandu",
});
const numberFormat = new Intl.NumberFormat("ne-NP");

export function galleryDate(date?: string | null) {
  const time = date ? Date.parse(date) : NaN;
  return Number.isFinite(time) ? dateFormat.format(time) : null;
}

export function galleryPhotoCount(count: number) {
  return numberFormat.format(count) + " तस्बिर";
}
