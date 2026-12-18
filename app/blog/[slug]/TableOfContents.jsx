// app/blog/[slug]/TableOfContents.jsx
'use client';

import React, { useEffect, useState } from 'react';

export default function TableOfContents() {
  const [headings, setHeadings] = useState([]);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    // Find all h2 and h3 elements inside the article content
    const articleElements = document.querySelectorAll('article h2, article h3');
    const items = Array.from(articleElements).map((el) => {
      if (!el.id) {
        el.id = el.textContent
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-');
      }
      return {
        id: el.id,
        text: el.textContent,
        level: el.tagName === 'H3' ? 3 : 2,
      };
    });

    setHeadings(items);

    if (items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-80px 0% -60% 0%' }
    );

    articleElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  if (headings.length === 0) {
    return null;
  }

  return (
    <nav id="TOC" role="doc-toc" aria-labelledby="toc-title" className="toc-active my-8 p-6 rounded-2xl bg-white/5 border border-white/10 shadow-lg">
      <h2 id="toc-title" className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-4">
        Table of Contents
      </h2>
      <ul className="space-y-2 text-sm">
        {headings.map((heading) => (
          <li
            key={heading.id}
            className={`${heading.level === 3 ? 'ml-4' : ''} transition-colors`}
          >
            <a
              href={`#${heading.id}`}
              onClick={(e) => {
                e.preventDefault();
                const target = document.getElementById(heading.id);
                if (target) {
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  window.history.pushState(null, '', `#${heading.id}`);
                  setActiveId(heading.id);
                }
              }}
              className={`block py-1 transition-colors ${
                activeId === heading.id
                  ? 'text-amber-400 font-semibold'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
