import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/img/logos/logo-oboardgame.png';
import AboutFeature from './partials/AboutFeature';
import HomePillar from '../Home/partials/HomePillar';
import './About.css';

const features = [
  {
    icon: 'pi pi-box',
    label: 'Gérez votre collection personnelle de jeux',
  },
  {
    icon: 'pi pi-users',
    label: 'Suivez vos prêts et retrouvez chaque boîte',
  },
  {
    icon: 'pi pi-star',
    label: 'Notez et commentez les titres que vous avez joués',
  },
  {
    icon: 'pi pi-search',
    label: 'Explorez le catalogue et filtrez selon vos critères',
  },
];

const pillars = [
  {
    title: 'Bibliothèque',
    description: 'Centralisez vos jeux et organisez votre ludothèque.',
    linkTo: '/library',
    icon: 'pi pi-box',
    variant: 'gold',
  },
  {
    title: 'Prêts',
    description: 'Sachez à qui part un jeu et quand il revient.',
    linkTo: '/prets',
    icon: 'pi pi-users',
    variant: 'teal',
  },
  {
    title: 'Notations',
    description: 'Gardez vos impressions pour mieux choisir la prochaine partie.',
    linkTo: '/library',
    icon: 'pi pi-star',
    variant: 'purple',
  },
];

const About = () => (
  <div className="about">
    <section className="about__hero" aria-labelledby="about-title">
      <img
        className="about__logo"
        src={logo}
        alt="O'Boardgame Library"
        width={160}
        height={160}
      />
      <h1 id="about-title" className="about__title">
        À propos
      </h1>
      <p className="about__lead">
        O&apos;Boardgame Library aide les passionnés de jeux de société à gérer
        leur collection, leurs prêts et leurs notations — le tout dans une
        ludothèque claire et personnelle.
      </p>
    </section>

    <section className="about__section" aria-labelledby="about-features-title">
      <h2 id="about-features-title" className="about__section-title">
        Ce que vous pouvez faire
      </h2>
      <ul className="about__features">
        {features.map((feature) => (
          <AboutFeature key={feature.label} icon={feature.icon} label={feature.label} />
        ))}
      </ul>
    </section>

    <section className="about__section" aria-labelledby="about-pillars-title">
      <h2 id="about-pillars-title" className="about__section-title">
        Trois piliers
      </h2>
      <p className="about__section-lead">
        Les mêmes engagements que sur notre emblème.
      </p>
      <div className="about__pillars">
        {pillars.map((pillar) => (
          <HomePillar key={pillar.title} {...pillar} />
        ))}
      </div>
    </section>

    <section className="about__section about__section--cta" aria-labelledby="about-contact-title">
      <h2 id="about-contact-title" className="about__section-title">
        Une question ?
      </h2>
      <p className="about__section-lead">
        Une suggestion, un bug ou une idée de fonctionnalité — on lit tout.
      </p>
      <div className="about__actions">
        <Link to="/contact" className="about__cta about__cta--primary">
          Nous contacter
        </Link>
        <Link to="/boardgames" className="about__cta about__cta--ghost">
          Voir le catalogue
        </Link>
      </div>
    </section>
  </div>
);

export default About;
