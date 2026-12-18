// lib/CustomImage.jsx
'use client';

import React from 'react';

const IMAGE_SIZE_CLASSES = {
  small: 'max-w-[240px]',
  medium: 'max-w-[450px]',
  large: 'max-w-[700px]',
  full: 'w-full',
};

export default function CustomImage({ src, alt, 'data-size': dataSize, ...props }) {
  const cleanAlt = (alt || 'Article Image').replace(/data-size=["']?[a-zA-Z]+["']?/, '').trim();
  let cleanSrc = src ? src.replace(/\s+data-size=["']?[a-zA-Z]+["']?/, '').trim() : '';
  
  let resolvedSize = dataSize;
  if (!resolvedSize && cleanSrc) {
    const match = cleanSrc.match(/data-size=["']?(small|medium|large|full)["']?/i);
    if (match) {
      resolvedSize = match[1];
      cleanSrc = cleanSrc.replace(/\s*data-size=["']?[a-zA-Z]+["']?/i, '');
    }
  }

  const sizeClass = IMAGE_SIZE_CLASSES[(resolvedSize || 'full').toLowerCase()] || IMAGE_SIZE_CLASSES.full;

  return (
    <div className={`my-6 mx-auto ${sizeClass}`}>
      <img
        src={cleanSrc}
        alt={cleanAlt}
        data-size={resolvedSize || 'full'}
        className="w-full h-auto object-contain rounded-xl shadow-lg border border-white/10"
        {...props}
      />
    </div>
  );
}
