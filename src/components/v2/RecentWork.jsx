import { Link } from 'react-router-dom';
import { PORT } from '../../data';
import { useTransition } from '../../context/TransitionContext';

// Import project images
import altumHero from '../../assets/altum/altum-hero.jpg';
import altumPractices from '../../assets/altum/altum-practices.jpg';
import altumAbout from '../../assets/altum/altum-about.jpg';
import mendiolaHero from '../../assets/mendiola-platform/loginpage.png';
import mendiolaDashboard from '../../assets/mendiola-platform/dashboard.png';
import mendiolaShipments from '../../assets/mendiola-platform/shipments.png';
import frametakeHero from '../../assets/frametake/frametake-hero.jpg';
import frametakeProjects from '../../assets/frametake/frametake-projects.jpg';
import frametakeServices from '../../assets/frametake/frametake-services.jpg';

// Import project videos
import mendiolaVideo from '../../assets/mendiola-platform/mendiola-demo.mp4';

const FEATURED_PROJECTS = ['altum-valor', 'mendiola', 'frame-take'];

const PROJECT_MEDIA = {
  'altum-valor': {
    video: null,
    hero: altumHero,
    thumbnails: [altumPractices, altumAbout],
  },
  mendiola: {
    video: mendiolaVideo,
    hero: mendiolaHero,
    thumbnails: [mendiolaDashboard, mendiolaShipments],
  },
  'frame-take': {
    video: null,
    hero: frametakeHero,
    thumbnails: [frametakeProjects, frametakeServices],
  },
};

const LABELS = {
  title: { es: 'Trabajo reciente', en: 'Recent Work' },
  moreWork: { es: 'Más proyectos', en: 'More work here' },
  showMore: { es: 'Ver más', en: 'Show more' },
};

function RecentWork({ lang }) {
  const { startTransition } = useTransition();
  const t = (o) => o[lang];

  // Keep the order of FEATURED_PROJECTS, not the order of projectList
  const projects = FEATURED_PROJECTS
    .map(id => PORT.projectList.find(p => p.id === id))
    .filter(Boolean);

  return (
    <section className="v2-recent-work splash-reveal" id="work">
      <div className="container">
        <h2 className="v2-rw-title reveal">{t(LABELS.title)}</h2>

        <div className="v2-rw-list">
          {projects.map((project, idx) => {
            const media = PROJECT_MEDIA[project.id];
            const isEven = idx % 2 === 1;

            return (
              <Link
                to={`/project/${project.id}`}
                key={project.id}
                className={`v2-rw-item reveal ${isEven ? 'reverse' : ''}`}
              >
                {/* Left - Media */}
                <div className="v2-rw-media">
                  <div className="v2-rw-media-main">
                    {media.video ? (
                      <video src={media.video} muted loop playsInline autoPlay />
                    ) : (
                      <img src={media.hero} alt={project.name} />
                    )}
                  </div>

                  <div className="v2-rw-thumbs">
                    {media.thumbnails.map((thumb, idx) => (
                      <div key={idx} className="v2-rw-thumb">
                        <img src={thumb} alt="" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right - Info */}
                <div className="v2-rw-info">
                  <span className="v2-rw-date">{t(project.period).toUpperCase()}</span>

                  <h3 className="v2-rw-name">{project.name}</h3>

                  <p className="v2-rw-tagline">{t(project.tagline)}</p>

                  <div className="v2-rw-bottom">
                    <div className="v2-rw-thumbs-mobile">
                      {media.thumbnails.map((thumb, idx) => (
                        <div key={idx} className="v2-rw-thumb-mobile">
                          <img src={thumb} alt="" />
                        </div>
                      ))}
                    </div>

                    <div className="v2-rw-arrow">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M7 7l10 10M17 7v10H7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="v2-rw-line" />
              </Link>
            );
          })}
        </div>

        <div className="v2-rw-more reveal">
          <button
            className="btn btn-dark"
            onClick={() => startTransition('/portfolio', lang === 'es' ? 'TRABAJO' : 'WORK', '#91BDD9')}
          >
            {t(LABELS.moreWork)}
          </button>
        </div>
      </div>
    </section>
  );
}

export default RecentWork;
