import { useEffect, useState } from 'react';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext.jsx';
import { LangProvider } from './context/LangContext.jsx';
import SiteChrome from './components/SiteChrome.jsx';
import { useRouter } from './hooks/useRouter.js';
import Header from './sections/Header.jsx';
import Hero from './sections/Hero.jsx';
import TrustBar from './sections/TrustBar.jsx';
import HomeOverview from './sections/HomeOverview.jsx';
import About from './sections/About.jsx';
import Services from './sections/Services.jsx';
import Packages from './sections/Packages.jsx';
import CostCalculator from './sections/CostCalculator.jsx';
import Process from './sections/Process.jsx';
import Gallery from './sections/Gallery.jsx';
import ProjectDetail from './sections/ProjectDetail.jsx';
import Reviews from './sections/Reviews.jsx';
import Enquiry from './sections/Enquiry.jsx';
import AdminPanel from './sections/AdminPanel.jsx';
import Footer from './sections/Footer.jsx';

function AppShell() {
  const { client, gallery: projectStyles } = useSiteContent();
  const [packageId, setPackageId] = useState('premium-plus');
  const [scrolled, setScrolled] = useState(false);
  const { path, navigate } = useRouter();

  const pageTitles = {
    '/': `${client.name} — ${client.area}`,
    '/about': `About — ${client.name}`,
    '/services': `Services — ${client.name}`,
    '/packages': `Packages — ${client.name}`,
    '/calculator': `Cost Calculator — ${client.name}`,
    '/process': `How We Work — ${client.name}`,
    '/gallery': `Project Styles — ${client.name}`,
    '/reviews': `Customer Reviews — ${client.name}`,
    '/contact': `Contact & Enquiry — ${client.name}`,
    '/admin': `Admin Dashboard — ${client.name}`,
  };

  const galleryMatch = path.startsWith('/gallery/')
    ? projectStyles.find((s) => path === `/gallery/${s.id}`)
    : null;
  const currentPath = galleryMatch ? path : (pageTitles[path] ? path : '/');

  useEffect(() => {
    document.title = galleryMatch
      ? `${galleryMatch.title} — ${client.name}`
      : (pageTitles[currentPath] || pageTitles['/']);
  }, [currentPath, galleryMatch, client.name]);

  useEffect(() => {
    const onScroll = () => setScrolled((window.scrollY || 0) > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const choosePackage = (id) => {
    setPackageId(id);
    navigate('/calculator');
  };

  const renderPage = () => {
    if (galleryMatch) return <ProjectDetail styleId={galleryMatch.id} />;
    switch (currentPath) {
      case '/about':
        return <About />;
      case '/services':
        return <Services />;
      case '/packages':
        return <Packages onSelect={choosePackage} />;
      case '/calculator':
        return <CostCalculator packageId={packageId} setPackageId={setPackageId} />;
      case '/process':
        return <Process />;
      case '/gallery':
        return <Gallery />;
      case '/reviews':
        return <Reviews />;
      case '/contact':
        return <Enquiry packageId={packageId} />;
      case '/admin':
        return <AdminPanel />;
      case '/':
      default:
        return (
          <>
            <Hero />
            <TrustBar />
            <HomeOverview />
            <Reviews />
          </>
        );
    }
  };

  const isAdmin = currentPath === '/admin';

  return (
    <>
      <Header currentPath={currentPath} scrolled={scrolled} />
      <main key={currentPath} className="page-view">
        {renderPage()}
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <SiteChrome />}
    </>
  );
}

export default function App() {
  return (
    <LangProvider>
      <SiteContentProvider>
        <AppShell />
      </SiteContentProvider>
    </LangProvider>
  );
}
