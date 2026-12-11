import React, { useState, useEffect, Suspense, lazy } from 'react';
import { ReactLenis } from 'lenis/react';
import Header from './components/Header';
import Hero from './components/Hero';
import CredentialBand from './components/CredentialBand';
import About from './components/About';
import Timeline from './components/Timeline';
import OngoingProjects from './components/OngoingProjects';
import CompletedProjects from './components/CompletedProjects';
import ProjectLogos from './components/ProjectLogos';
import WhyNorthstar from './components/WhyNorthstar';
import Testimonials from './components/Testimonials';
import Footer from './components/Footer';
import blogPosts from './data/blogPosts.json';
import { resolveRoute, hashToCleanPath, buildRouteSeoMeta, applySeoMeta } from './utils/seo';

const ComingSoon = lazy(() => import('./components/ComingSoon'));
const ProjectDetail = lazy(() => import('./components/ProjectDetail'));
const Careers = lazy(() => import('./components/Careers'));
const AboutCompany = lazy(() => import('./components/AboutCompany'));
const Leadership = lazy(() => import('./components/Leadership'));
const ContactUs = lazy(() => import('./components/ContactUs'));
const HomeLoanGuide = lazy(() => import('./components/HomeLoanGuide'));
const NriGuide = lazy(() => import('./components/NriGuide'));
const EmiCalculator = lazy(() => import('./components/EmiCalculator'));
const BlogListing = lazy(() => import('./components/BlogListing'));
const BlogPost = lazy(() => import('./components/BlogPost'));
const Awards = lazy(() => import('./components/Awards'));
const Gallery = lazy(() => import('./components/Gallery'));

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-bg text-muted text-sm font-body tracking-wider uppercase">
      Loading...
    </div>
  );
}

export default function App() {
  const [locationState, setLocationState] = useState(() => ({
    pathname: window.location.pathname,
    hash: window.location.hash,
  }));

  useEffect(() => {
    // Upgrade legacy #hash URLs on initial load to clean path URLs
    const upgraded = hashToCleanPath(window.location.hash);
    if (upgraded) {
      window.history.replaceState({}, '', upgraded);
      setLocationState({ pathname: upgraded.split('?')[0], hash: '' });
    }

    const syncLocation = () => {
      const nextUpgraded = hashToCleanPath(window.location.hash);
      if (nextUpgraded) {
        window.history.replaceState({}, '', nextUpgraded);
        setLocationState({ pathname: nextUpgraded.split('?')[0], hash: '' });
      } else {
        setLocationState({
          pathname: window.location.pathname,
          hash: window.location.hash,
        });
      }
    };

    const handleClick = (e) => {
      const anchor = e.target.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href) return;
      if (anchor.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      // Convert legacy #page links into clean path navigation
      if (href.startsWith('#')) {
        const cleanPath = hashToCleanPath(href);
        if (cleanPath) {
          e.preventDefault();
          window.history.pushState({}, '', cleanPath);
          setLocationState({ pathname: cleanPath.split('?')[0], hash: '' });
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
          return;
        }

        // In-page anchor (e.g. #ongoing-projects, #top) clicked from a subpage -> return to home
        const currentRoute = resolveRoute(window.location.pathname, window.location.hash);
        if (currentRoute.view !== 'home') {
          const anchorId = href.slice(1);
          const targetOnPage = anchorId && document.getElementById(anchorId);
          if (!targetOnPage) {
            e.preventDefault();
            window.history.pushState({}, '', `/${href}`);
            setLocationState({ pathname: '/', hash: href });
            setTimeout(() => {
              if (!anchorId || anchorId === 'top') {
                window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
              } else {
                document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth' });
              }
            }, 80);
          }
        }
        return;
      }

      // Handle internal path links (<a href="/project/allura">)
      if (href.startsWith('/') && !href.startsWith('//') && !href.endsWith('.pdf')) {
        e.preventDefault();
        window.history.pushState({}, '', href);
        setLocationState({ pathname: href.split('?')[0].split('#')[0], hash: '' });
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    };

    window.addEventListener('popstate', syncLocation);
    window.addEventListener('hashchange', syncLocation);
    document.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('popstate', syncLocation);
      window.removeEventListener('hashchange', syncLocation);
      document.removeEventListener('click', handleClick);
    };
  }, []);

  const route = resolveRoute(locationState.pathname, locationState.hash);

  useEffect(() => {
    if (route.view !== 'home' || !locationState.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }

    const matchedBlog =
      route.view === 'blog-post'
        ? blogPosts.find((b) => b.slug === route.slug) || null
        : null;
    applySeoMeta(buildRouteSeoMeta(route, matchedBlog));
  }, [route.view, route.id, route.slug, route.canonicalPath, locationState.hash]);

  if (route.view !== 'home') {
    const isGallery = route.view === 'gallery';
    let pageContent = null;

    switch (route.view) {
      case 'project':
        pageContent = <ProjectDetail projectId={route.id} />;
        break;
      case 'about-company':
        pageContent = <AboutCompany />;
        break;
      case 'leadership':
        pageContent = <Leadership />;
        break;
      case 'awards':
        pageContent = <Awards />;
        break;
      case 'careers':
        pageContent = <Careers />;
        break;
      case 'contact':
        pageContent = <ContactUs type={route.type || 'general'} />;
        break;
      case 'home-loan-guide':
        pageContent = <HomeLoanGuide />;
        break;
      case 'nri-guide':
        pageContent = <NriGuide />;
        break;
      case 'emi-calculator':
        pageContent = <EmiCalculator />;
        break;
      case 'blog-post':
        pageContent = <BlogPost slug={route.slug} />;
        break;
      case 'blogs':
        pageContent = <BlogListing />;
        break;
      case 'gallery':
        pageContent = <Gallery />;
        break;
      case 'coming-soon':
        pageContent = <ComingSoon />;
        break;
      default:
        pageContent = null;
    }

    return (
      <div
        className={`${
          isGallery ? 'bg-[#141414] text-white' : 'bg-bg text-ink'
        } font-body text-base leading-relaxed flex flex-col min-h-screen`}
      >
        <Header />
        <Suspense fallback={<PageFallback />}>{pageContent}</Suspense>
        <Footer />
      </div>
    );
  }

  const lenisOptions = {
    lerp: 0.07,
    smoothWheel: true,
    wheelMultiplier: 1.1,
  };

  return (
    <ReactLenis root options={lenisOptions}>
      <div className="bg-bg text-ink font-body text-base leading-relaxed overflow-x-hidden">
        <Header />
        <Hero />
        <CredentialBand />
        <About />
        <OngoingProjects />
        <CompletedProjects />
        <Timeline />
        <ProjectLogos />
        <WhyNorthstar />
        <Testimonials />
        <Footer />
      </div>
    </ReactLenis>
  );
}
