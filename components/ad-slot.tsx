import { publicApi } from "@/lib/api";
type Ad = {
  id: string;
  name: string;
  placement: string;
  imageUrl?: string;
  targetUrl?: string;
};
function httpUrl(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch {}
}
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
  const image = httpUrl(ad.imageUrl);
  const target = httpUrl(ad.targetUrl);
  if (!image) return null;
  return (
    <div aria-label="विज्ञापन">
      <small>विज्ञापन</small>
      {target ? (
        <a className={`ad live-ad ${className}`} href={target} target="_blank" rel="sponsored noopener noreferrer">
          <img src={image} alt={ad.name} />
        </a>
      ) : (
        <div className={`ad live-ad ${className}`}><img src={image} alt={ad.name} /></div>
      )}
    </div>
  );
}
