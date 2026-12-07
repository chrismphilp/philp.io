import Link from 'next/link';
import { articleCollections } from '../../utils/seo';

const pages = [{ pathname: '/', title: 'Home' }, ...Object.values(articleCollections)];

const Navigation = () => (
  <nav
    aria-label="Main navigation"
    className="text-primary tracking-wider text-sm font-light flex flex-wrap justify-center gap-x-6 gap-y-2"
  >
    {pages.map(({ pathname, title }) => (
      <Link
        key={pathname}
        href={pathname}
        className="py-1 hover:text-accent-highlight underline-effect"
      >
        {pathname === articleCollections.photography.pathname ? 'Photos' : title}
      </Link>
    ))}
  </nav>
);

export default Navigation;
