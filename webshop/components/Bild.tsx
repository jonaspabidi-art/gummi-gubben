type Props = { url: string; alt?: string; bredd?: number; klass?: string; direkt?: boolean };

/** Shopifys bildserver skalar om, så next/image behövs inte. */
export default function Bild({ url, alt = "", bredd = 500, klass, direkt }: Props) {
  const src = (b: number) => `${url}${url.includes("?") ? "&" : "?"}width=${b}`;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={klass} src={src(bredd)} srcSet={`${src(bredd)} 1x, ${src(bredd * 2)} 2x`} alt={alt} loading={direkt ? "eager" : "lazy"} />;
}
