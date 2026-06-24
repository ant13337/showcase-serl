
import React from 'react';

import Slideshow from '../components/slideshow';
import Header from '../components/header';
import Footer from '../components/footer';

export default async function Kiosk() {
  return (
    <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      
      {/* Header placeholder links */}
      <Header />

      {/* Main Content */}
      <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
        {/* Render cards from JSON data */}
        <div className="grid gap-8">
          <Slideshow/>
        </div>
      </main>

      <Footer />
    </div>
  );
}
