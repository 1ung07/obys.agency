import { siteData } from '../../data/siteData.js';

const copyLines = [
  'The studio is shaped by people who care',
  'deeply about design and the process behind.',
  'Each project becomes a case study',
  'and a meaningful part of our portfolio,',
  'developed with care and attention.',
];

const FixedInfo = () => (
  <div id="fix">
    <p id="fix-de" className="_sl">
      {copyLines.map((line) => (
        <span className="ln_" key={line}>
          <span className="ln">{line}</span>
        </span>
      ))}
    </p>
    <div id="fx-co">
      <span className="ln_">
        <span className="ln">Contact:</span>
      </span>
      <a id="fix-co-em" href={`mailto:${siteData.site.email}`}>
        <span className="ln_">
          <span className="ln">{siteData.site.email}</span>
        </span>
        <div className="l">
          <div />
        </div>
      </a>
    </div>
  </div>
);

export default FixedInfo;
