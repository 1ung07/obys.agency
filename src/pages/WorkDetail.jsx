import { useGSAP } from '@gsap/react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { initWorkDetailReveal } from '../animations/work.js';
import { createWorkGalleryScene } from '../animations/workThree.js';
import { works } from '../data/siteData.js';

const linkLabels = {
  'black-sheep': 'Coming Soon..',
  'salience-labs': 'Case Study',
};

const WorkLink = ({ work }) => {
  const label = linkLabels[work.slug] || 'Live Website';

  if (work.liveUrl) {
    return (
      <div className="wo-link ln_">
        <a
          className="ln"
          href={work.liveUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          {label}
        </a>
        <div className="l">
          <div />
        </div>
      </div>
    );
  }

  if (work.slug === 'black-sheep') {
    return (
      <div className="wo-link ln_ _empty">
        <span className="ln" style={{ color: '#C9C9C9' }}>
          {label}
        </span>
      </div>
    );
  }

  return null;
};

const WorkDetail = () => {
  const { slug } = useParams();
  const work = works.find((item) => item.slug === slug);

  useGSAP(() => {
    if (!work) return undefined;

    document.getElementById('header-title')?.classList.add('is-shrink');
    document.getElementById('logo')?.classList.remove('is-spread');

    const galleryScene = createWorkGalleryScene(work);
    const reveal = initWorkDetailReveal({ galleryScene });
    const onRouteTransitionOut = (event) => {
      if (!event.detail?.from?.startsWith('/work/')) return;
      galleryScene?.hide?.({ duration: 0.7 });
    };

    document.addEventListener('obys:route-transition-out', onRouteTransitionOut);

    return () => {
      document.removeEventListener('obys:route-transition-out', onRouteTransitionOut);
      reveal?.kill();
      galleryScene?.destroy();
    };
  }, [work?.slug]);

  if (!work) return <Navigate replace to="/" />;

  const galleryImages = work.images || [];

  return (
    <section id="wo">
      <Link id="wo-back" to="/" className="mo-ln">
        <span className="ln_">
          <span className="ln">Back</span>
          <div className="l">
            <div />
          </div>
        </span>
      </Link>
      <div id="wo-info">
        <h1 className="wo-ti mo-ln">
          <span className="ln_">
            <span className="ln">{work.title}</span>
          </span>
        </h1>
        <div className="wo-meta mo-ln">
          <h2 className="wo-meta-g _sl">
            <span className="ln_">
              <span className="ln">{work.category}</span>
            </span>
          </h2>
          <h2 className="wo-meta-g _sl">
            <span className="ln_">
              <span className="ln">{work.services}</span>
            </span>
          </h2>
          <WorkLink work={work} />
        </div>
      </div>
      <div id="wo-ga">
        {galleryImages.map((image, index) => (
          <figure className="wo-ga-r" key={`${image.filename}-${index}`}>
            <img
              alt=""
              crossOrigin="anonymous"
              loading={index === 0 ? 'eager' : 'lazy'}
              src={image.src}
            />
          </figure>
        ))}
      </div>
    </section>
  );
};

export default WorkDetail;
