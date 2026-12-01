import { publicApi } from "@/lib/api";
type Ad = {
  id: string;
  name: string;
  placement: string;
  imageUrl?: string;
  targetUrl?: string;
  adCode?: string;
};
export async function AdSlot({
  placement,
  className = "",
}: {
  placement: string;
  className?: string;
}) {
  const ads = await publicApi<Ad[]>("/ads/active").catch(() => []);
  const ad = ads.find((item) => item.placement === placement);
  if (!ad) return null;
  if (ad.imageUrl)
    return (
      <a
        className={`ad live-ad ${className}`}
        href={ad.targetUrl || "#"}
        target="_blank"
        rel="sponsored noreferrer"
        aria-label={`विज्ञापन: ${ad.name}`}
      >
        <img src={ad.imageUrl} alt={ad.name} />
      </a>
    );
  return <div className={`ad ${className}`}>{ad.name}</div>;
}
