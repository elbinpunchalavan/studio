"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Image from 'next/image';
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function HomePage() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-banner');

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-2">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-foreground"
          >
            <path
              d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="hsl(var(--primary))"
            />
            <path
              d="M9 21.5C9 19.57 10.57 18 12.5 18C14.43 18 16 19.57 16 21.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12.5 18C12.5 15.17 15.17 12.5 18 12.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12.5 18C12.5 15.17 9.83 12.5 7 12.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <h1 className="text-xl font-bold font-headline">FamilyEcho</h1>
        </div>
        <nav>
          <Button asChild variant="ghost">
            <Link href="/tree">View Tree</Link>
          </Button>
        </nav>
      </header>
      
      {heroImage && (
        <section className="relative w-full h-64 md:h-96">
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            data-ai-hint={heroImage.imageHint}
            fill
            style={{ objectFit: 'cover' }}
            priority
          />
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="text-center text-white p-4">
              <h2 className="text-4xl md:text-6xl font-bold">Trace Your Ancestry</h2>
              <p className="mt-2 md:mt-4 text-lg md:text-xl">Build your family legacy, one branch at a time.</p>
            </div>
          </div>
        </section>
      )}

      <main className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-background">
        <section className="max-w-3xl">
          <h2 className="text-5xl font-bold font-headline tracking-tight">
            Discover Your Roots, One Story at a Time
          </h2>
          <p className="mt-6 text-lg text-muted-foreground">
            FamilyEcho is a modern and intuitive tool to build, visualize, and
            explore your family history. Use our AI-powered assistant to
            generate your tree or build it manually with our easy-to-use
            editor.
          </p>
          <div className="mt-10">
            <Button asChild size="lg">
              <Link href="/tree">
                Get Started for Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="p-4 text-center text-muted-foreground text-sm border-t">
        <p>&copy; {new Date().getFullYear()} FamilyEcho. All rights reserved.</p>
      </footer>
    </div>
  );
}
