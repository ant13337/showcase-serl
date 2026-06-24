
import Link from 'next/link';


export default function Header() {
  return (
    <header className="w-full p-4">
      <nav>
        <ul className="flex justify-center gap-8">
          <li><Link href="/">Home</Link></li>
          <li><Link href="/kiosk">Kiosk</Link></li>
          <li><Link href="/search">Search</Link></li>
        </ul>
      </nav>
    </header>
  );
}
