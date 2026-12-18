// app/blog/[slug]/CustomImage.jsx
'use client';

import React from 'react';

const IMAGE_SIZE_CLASSES = {
  small: 'max-w-[240px]',
  medium: 'max-w-[450px]',
  large: 'max-w-[700px]',
  full: 'w-full',
};

export default function CustomImage({ src, alt, 'data-size': dataSize }) {
  const sizeClass = IMAGE_SIZE_CLASSES[(dataSize || 'full').toLowerCase()] || IMAGE_SIZE_CLASSES.full;

  return (
    <div className="my-6 flex justify-center">
      <img
        src={src}
        alt={alt || 'Article Image'}
        data-size={dataSize || 'full'}
        className={`${sizeClass} h-auto mx-auto object-contain rounded-xl shadow-lg border border-white/10`}
      />
    </div>
  );
}
