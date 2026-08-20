interface BlogImageProps {
  src: string;
  alt: string;
  width?: string;
}

export function BlogImage({ src, alt, width = '100%' }: BlogImageProps) {
  return <img className="blog-image" src={src} alt={alt} style={{ width }} />;
}

export function BlogImages({ images }: { images: { src: string; alt: string }[] }) {
  return (
    <div className="blog-images-row">
      {images.map((img) => (
        <img key={img.src} className="blog-image" src={img.src} alt={img.alt} />
      ))}
    </div>
  );
}

export function BlogEmoji({
  src,
  alt,
  size = 'medium',
}: {
  src: string;
  alt: string;
  size?: 'small' | 'medium' | 'large';
}) {
  const px = size === 'small' ? 20 : size === 'large' ? 40 : 28;
  return <img className="blog-emoji" src={src} alt={alt} width={px} height={px} />;
}
