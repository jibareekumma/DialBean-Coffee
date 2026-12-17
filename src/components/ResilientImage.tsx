import { useState } from "react";
import type { ReactElement } from "react";
import { Icon } from "./Icon";

interface ResilientImageProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export const ResilientImage = function ({
  src,
  alt,
  fallbackTitle,
  className = "",
}: ResilientImageProps): ReactElement {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`photo-fallback ${className}`} role="img" aria-label={alt}>
        <Icon name="beans" size={28} />
        <span>{fallbackTitle}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => setFailed(true)}
    />
  );
};
