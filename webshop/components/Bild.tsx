/** Shopifys bildserver skalar om, så next/image behövs inte. */
export default function Bild({ url, alt, bredd = 600 }: { url: string; alt: string; bredd?: number }) {
  const src = (b: number) => `${url}${url.includes("?") ? "&" : "?"}width=${b}`;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src(bredd)} srcSet={`${src(bredd)} 1x, ${src(bredd * 2)} 2x`} alt={alt} loading="lazy" />;
}
