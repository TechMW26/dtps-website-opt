'use client';

import { useEffect, useState } from 'react';

interface PageHero {
  _id: string;
  page?: string;
  title: string;
  subtitle: string;
  description: string;
  buttonText?: string;
  buttonLink?: string;
  desktopImage?: string;
  mobileImage?: string;
  image?: string;
  isActive: boolean;
}

interface DynamicPageHeroProps {
  page: string;
  fallback?: {
    title: string;
    subtitle: string;
    description: string;
    buttonText?: string;
    buttonLink?: string;
    desktopImage?: string;
    mobileImage?: string;
    image?: string;
  };
}

export default function DynamicPageHero({ page, fallback }: DynamicPageHeroProps) {
  const [hero, setHero] = useState<PageHero | null>(null);

  useEffect(() => {
    const fetchHero = async () => {
      try {
        const res = await fetch(`/api/site-banners?type=hero-banner&page=${page}&active=true`, {
          cache: 'no-store'
        });
        if (!res.ok) {
          setHero(null);
          return;
        }
        const data = await res.json();
        const banners = data.banners || [];
        setHero(banners.length > 0 ? banners[0] : null);
      } catch {
        setHero(null);
      }
    };

    fetchHero();
  }, [page]);

  const currentHero = hero?.desktopImage || hero?.image ? hero : fallback;
  const desktopImage = currentHero?.desktopImage || currentHero?.image || '';
  if (!currentHero || !desktopImage) {
    return null;
  }

  return (
    <section className="dynamic-page-hero relative overflow-hidden" aria-label={currentHero.title}>
      <picture>
        <source media="(max-width: 767px)" srcSet={currentHero.mobileImage || desktopImage} />
        <img
          src={desktopImage}
          alt={currentHero.title}
          className="block h-auto w-full"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          onError={() => setHero(null)}
        />
      </picture>
    </section>
  );
}
