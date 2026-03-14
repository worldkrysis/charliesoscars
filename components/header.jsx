import Link from 'next/link';

const navItems = [
    { linkText: 'Ballot', href: '/' },
    { linkText: 'Admin', href: '/admin' }
];

export function Header() {
    return (
        <nav className="flex flex-wrap items-center gap-4 pt-6 pb-12 sm:pt-12 md:pb-24">
            <Link href="/" className="text-xl font-bold tracking-tight no-underline hover:opacity-80">
                The Charlies
            </Link>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 ml-auto">
                {navItems.map((item, index) => (
                    <li key={index}>
                        <Link href={item.href} className="inline-flex px-1.5 py-1 sm:px-3 sm:py-2">
                            {item.linkText}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
