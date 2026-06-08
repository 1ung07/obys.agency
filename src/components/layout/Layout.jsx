import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { createHeaderReveal } from '../../animations/header.js';
import { isWorkRoute, runWorkPageTransition } from '../../animations/pageTransition.js';
import { runPreloaderIntro } from '../../animations/preloader.js';
import FixedInfo from './FixedInfo.jsx';
import Header from './Header.jsx';
import Logo from './Logo.jsx';
import Preloader from './Preloader.jsx';

gsap.registerPlugin(useGSAP);

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const showFixedInfo = location.pathname === '/' || location.pathname === '/about';

  useGSAP(() => {
    const isHome = window.location.pathname === '/';
    const headerReveal = isHome ? null : createHeaderReveal({ paused: true });
    const timeline = runPreloaderIntro({
      onComplete: () => headerReveal?.play(),
    });

    return () => {
      timeline?.kill();
      headerReveal?.kill();
    };
  }, []);

  useEffect(() => {
    const onClick = async (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = event.target.closest?.('a[href]');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const nextUrl = new URL(anchor.href, window.location.href);
      if (nextUrl.origin !== window.location.origin) return;
      if ((!isWorkRoute(nextUrl.pathname) && !isWorkRoute(location.pathname)) || nextUrl.pathname === location.pathname) return;

      event.preventDefault();
      event.stopPropagation();

      await runWorkPageTransition({
        from: location.pathname,
        to: nextUrl.pathname,
      });

      navigate(`${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [location.pathname, navigate]);

  return (
    <>
      <canvas id="gl" />
      <main>
        <div className="page_">
          <div className="page">
            <Outlet />
          </div>
        </div>
      </main>
      {showFixedInfo && <FixedInfo />}
      <Header />
      <Logo />
      <Preloader />
    </>
  );
};

export default Layout;
