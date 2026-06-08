import { useGSAP } from '@gsap/react';
import { Link } from 'react-router-dom';
import { initHomeWorkModes } from '../animations/home.js';
import { works } from '../data/siteData.js';

const workSizes = [
  { aspectRatio: 1, width: '13.2rem', margin: '0rem' },
  { aspectRatio: 0.8, width: '17.5rem', margin: '2.1899999999999995rem' },
  { aspectRatio: 1, width: '18.4rem', margin: '0rem' },
  { aspectRatio: 0.67, width: '13.2rem', margin: '3.3000000000000007rem' },
  { aspectRatio: 1.5, width: '19.6rem', margin: '-3.2699999999999996rem' },
];

const gridPositions = [
  [1, 2, 1, 2, 1, 1, 1, 1],
  [1, 4, 1, 4, 1, 3, 1, 3],
  [1, 7, 1, 7, 1, 5, 2, 2],
  [1, 8, 1, 8, 2, 2, 2, 4],
  [1, 11, 2, 1, 2, 4, 3, 1],
  [1, 12, 2, 3, 2, 6, 3, 4],
  [2, 1, 2, 5, 3, 1, 4, 2],
  [2, 2, 2, 6, 3, 4, 4, 3],
  [2, 5, 3, 2, 3, 5, 5, 1],
  [2, 6, 3, 3, 4, 2, 5, 3],
  [2, 9, 3, 6, 4, 3, 6, 2],
  [2, 10, 3, 8, 4, 6, 6, 4],
  [2, 11, 4, 1, 5, 1, 7, 1],
  [2, 12, 4, 4, 5, 3, 7, 4],
  [3, 1, 4, 5, 5, 5, 8, 2],
  [3, 3, 4, 7, 6, 2, 8, 3],
  [3, 4, 5, 2, 6, 4, 9, 1],
  [3, 5, 5, 4, 6, 6, 9, 3],
  [3, 8, 5, 7, 7, 1, 10, 2],
  [3, 9, 5, 8, 7, 4, 10, 4],
  [3, 10, 6, 1, 7, 5, 11, 1],
  [3, 12, 6, 3, 8, 2, 11, 4],
  [4, 1, 6, 5, 8, 3, 12, 2],
  [4, 2, 6, 6, 8, 6, 12, 3],
  [4, 3, 7, 2, 9, 1, 13, 1],
  [4, 6, 7, 3, 9, 3, 13, 3],
  [4, 9, 7, 6, 9, 5, 14, 2],
  [4, 11, 7, 8, 10, 2, 14, 4],
  [4, 12, 8, 1, 10, 4, 15, 1],
  [5, 2, 8, 4, 10, 6, 15, 4],
  [5, 4, 8, 5, 11, 1, 16, 2],
  [5, 7, 8, 7, 11, 4, 16, 3],
  [5, 8, 9, 2, 11, 5, 17, 1],
  [5, 11, 9, 4, 12, 2, 17, 3],
  [5, 12, 9, 7, 12, 3, 18, 2],
  [6, 1, 9, 8, 12, 6, 18, 4],
  [6, 2, 10, 1, 13, 1, 19, 1],
  [6, 5, 10, 3, 13, 3, 19, 4],
];

const emptyCellSpec = `
l:1,1,01|1,3,03|1,5,05|1,6,06|1,9,09|1,10,10|2,3,15|2,4,16|2,7,19|2,8,20|3,2,26|3,6,30|3,7,31|3,11,35|4,4,40|4,5,41|4,7,43|4,8,44|4,10,46|5,1,49|5,3,51|5,5,53|5,6,54|5,9,57|5,10,58|6,3,63|6,4,64|6,7,67|6,8,68
m:1,1,01|1,3,03|1,5,05|1,6,06|2,2,10|2,4,12|2,7,15|2,8,16|3,1,17|3,4,20|3,5,21|3,7,23|4,2,26|4,3,27|4,6,30|4,8,32|5,1,33|5,3,35|5,5,37|5,6,38|6,2,42|6,4,44|6,7,47|6,8,48|7,1,49|7,4,52|7,5,53|7,7,55|8,2,58|8,3,59|8,6,62|8,8,64|9,1,65|9,3,67|9,5,69|9,6,70|10,2,74|10,4,76|10,7,79|10,8,80
s:1,2,02|1,4,04|1,6,06|2,1,07|2,3,09|2,5,11|3,2,14|3,3,15|3,6,18|4,1,19|4,4,22|4,5,23|5,2,26|5,4,28|5,6,30|6,1,31|6,3,33|6,5,35|7,2,38|7,3,39|7,6,42|8,1,43|8,4,46|8,5,47|9,2,50|9,4,52|9,6,54|10,1,55|10,3,57|10,5,59|11,2,62|11,3,63|11,6,66|12,1,67|12,4,70|12,5,71|13,2,74|13,4,76|13,6,78
xs:1,2,02|1,4,04|2,1,05|2,3,07|3,2,10|3,3,11|4,1,13|4,4,16|5,2,18|5,4,20|6,1,21|6,3,23|7,2,26|7,3,27|8,1,29|8,4,32|9,2,34|9,4,36|10,1,37|10,3,39|11,2,42|11,3,43|12,1,45|12,4,48|13,2,50|13,4,52|14,1,53|14,3,55|15,2,58|15,3,59|16,1,61|16,4,64|17,2,66|17,4,68|18,1,69|18,3,71|19,2,74|19,3,75
`;

const emptyCells = emptyCellSpec
  .trim()
  .split('\n')
  .flatMap((line) => {
    const [size, cells] = line.split(':');
    return cells.split('|').map((cell) => {
      const [row, column, label] = cell.split(',');
      return { size, row, column, label };
    });
  });

const numberedWorks = works.map((work, index) => ({
  ...work,
  number: String(index + 1).padStart(2, '0'),
}));

const loopingWorks = [...numberedWorks, ...numberedWorks];

const getWorkSize = (index) => workSizes[index % workSizes.length];

const getGridNumber = ([row, column]) =>
  String((row - 1) * 12 + column).padStart(2, '0');

const renderTitleLink = (work, key) => (
  <Link to={work.path} key={key}>
    <span className="ln_">
      <span className="ln">{work.title}</span>
    </span>
  </Link>
);

const renderVerticalWorkLink = (work, index) => {
  const size = getWorkSize(index);

  return (
    <Link
      aria-label={work.title}
      className="r"
      key={`vertical-link-${index}`}
      style={{ aspectRatio: size.aspectRatio, width: size.width }}
      to={work.path}
    />
  );
};

const renderHorizontalWorkLink = (work, index) => {
  const size = getWorkSize(index);

  return (
    <Link
      aria-label={work.title}
      className="r"
      key={`horizontal-link-${index}`}
      style={{
        aspectRatio: size.aspectRatio,
        marginLeft: size.margin,
        marginRight: size.margin,
        width: size.width,
      }}
      to={work.path}
    />
  );
};

const VerticalWorks = () => (
  <div id="ho-wo-0" className="ho-wo-s_">
    <div className="ho-wo-s">
      <div>{loopingWorks.map(renderVerticalWorkLink)}</div>
    </div>
    <div id="ho-wo-0-ti">
      <div>
        {loopingWorks.map((work, index) =>
          renderTitleLink(work, `vertical-title-${index}`),
        )}
      </div>
    </div>
    <div id="ho-wo-0-me_">
      <div id="ho-wo-0-me">
        {loopingWorks.map((work, index) => (
          <div className="" key={`vertical-meta-${index}`}>
            <span>
              <span>{work.category}</span>
            </span>
            <span>
              <span>{work.services}</span>
            </span>
            <span>
              <span>{work.number}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const HorizontalWorks = () => (
  <div id="ho-wo-1" className="ho-wo-s_">
    <div className="ho-wo-s">
      <div>{loopingWorks.map(renderHorizontalWorkLink)}</div>
    </div>
    <div id="ho-wo-1-ti">
      <div>
        {loopingWorks.map((work, index) =>
          renderTitleLink(work, `horizontal-title-${index}`),
        )}
      </div>
    </div>
    <div id="ho-wo-1-me_">
      <div id="ho-wo-1-me">
        <div>
          {loopingWorks.map((work, index) => (
            <div className="" key={`horizontal-meta-${index}`}>
              <span>{work.number}</span>
              <span>{work.category}</span>
            </div>
          ))}
        </div>
        <div className="l">
          <div />
        </div>
      </div>
    </div>
  </div>
);

const GridWorks = () => (
  <div id="ho-wo-2" className="ho-wo-s_">
    <div className="ho-wo-s">
      <div>
        {emptyCells.map((cell) => (
          <div
            className={`ho-wo-2-empty ho-wo-2-empty-${cell.size}`}
            key={`empty-${cell.size}-${cell.row}-${cell.column}`}
            style={{ gridColumn: cell.column, gridRow: cell.row }}
          >
            {cell.label}
          </div>
        ))}
        {loopingWorks.map((work, index) => {
          const position = gridPositions[index];
          const size = getWorkSize(index);
          const [gr, gc, grm, gcm, grs, gcs, grxs, gcxs] = position;

          return (
            <div
              className="ho-wo-2-li"
              key={`grid-link-${index}`}
              style={{
                '--gc': gc,
                '--gc-m': gcm,
                '--gc-s': gcs,
                '--gc-xs': gcxs,
                '--gr': gr,
                '--gr-m': grm,
                '--gr-s': grs,
                '--gr-xs': grxs,
              }}
            >
              <Link
                aria-label={work.title}
                className="ho-wo-2-img r"
                style={{ aspectRatio: size.aspectRatio }}
                to={work.path}
              />
            </div>
          );
        })}
      </div>
    </div>
    <div id="ho-wo-2-ov">
      {loopingWorks.map((work, index) => {
        const size = getWorkSize(index);
        const gridNumber = getGridNumber(gridPositions[index]);
        const width = 660;
        const height = Math.round(width / size.aspectRatio);

        return (
          <div className="ho-wo-2-hv" key={`grid-overlay-${index}`}>
            <figure className="ho-wo-2-r">
              <img
                alt=""
                crossOrigin="anonymous"
                height={height}
                loading="lazy"
                sizes="--w(2, 1)"
                src={work.thumbnail}
                width={width}
              />
            </figure>
            <div className="ho-wo-2-ti">
              <div>{work.title}</div>
            </div>
            <div className="ho-wo-2-me">
              <div>
                <div>{work.title}</div>
              </div>
              <div>
                <div>{work.category}</div>
              </div>
              <div>
                <div>{work.services}</div>
              </div>
              <div>
                <div>{gridNumber}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export default function Home() {
  useGSAP(() => {
    const cleanup = initHomeWorkModes();

    return () => {
      cleanup?.();
    };
  }, []);

  return (
    <div id="ho-wo">
      <VerticalWorks />
      <HorizontalWorks />
      <GridWorks />
      <div id="ho-wo-mo">
        <button id="ho-wo-mo-0" type="button">
          Vertical,
        </button>
        <button id="ho-wo-mo-1" type="button">
          Horizontal,
        </button>
        <button id="ho-wo-mo-2" type="button">
          Grid
        </button>
      </div>
      <div id="ho-cp">
        <span className="ln_">
          <span className="ln">All rights reserved. &copy;2026 Obys</span>
        </span>
      </div>
    </div>
  );
}
