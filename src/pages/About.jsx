import { useGSAP } from '@gsap/react';
import { useMemo } from 'react';
import { initAboutAnimations } from '../animations/about.js';
import { siteData } from '../data/siteData.js';

const getAboutHtml = () => {
  const route = siteData.routes.find((item) => item.path === '/about');
  const html = route?.html?.[0] || '';
  const match = html.match(/^<div class="page_"><div class="page">([\s\S]*)<\/div><\/div>$/);
  return match?.[1] || html;
};

const About = () => {
  const html = useMemo(getAboutHtml, []);

  useGSAP(() => {
    const animations = initAboutAnimations();

    return () => {
      animations?.kill();
    };
  }, []);

  return <div dangerouslySetInnerHTML={{ __html: html }} />;
};

export default About;
