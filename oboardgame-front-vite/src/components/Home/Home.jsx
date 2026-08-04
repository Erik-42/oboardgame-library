import React from 'react';
import HomeHero from './partials/HomeHero';
import HomePillar from './partials/HomePillar';
import './Home.css';

const pillars = [
  {
    title: 'Bibliothèque',
    description:
      'Centralisez vos jeux, suivez ce que vous possédez et organisez votre ludothèque.',
    linkTo: '/library',
    icon: 'pi pi-box',
    variant: 'gold',
  },
  {
    title: 'Prêts',
    description:
      'Notez à qui part un jeu et quand il revient — fini les boîtes perdues chez les amis.',
    linkTo: '/prets',
    icon: 'pi pi-users',
    variant: 'teal',
  },
  {
    title: 'Notations',
    description:
      'Gardez vos impressions et notes sur chaque titre pour mieux choisir la prochaine partie.',
    linkTo: '/library',
    icon: 'pi pi-star',
    variant: 'purple',
  },
];

const Home = () => (
  <div className="home">
    <HomeHero />

    <section className="home__pillars" aria-labelledby="home-pillars-title">
      <div className="home__pillars-inner">
        <h2 id="home-pillars-title" className="home__pillars-title">
          Trois piliers, une ludothèque
        </h2>
        <p className="home__pillars-lead">
          Les mêmes engagements que sur notre emblème — accessibles en un clic.
        </p>
        <div className="home__pillars-grid">
          {pillars.map((pillar) => (
            <HomePillar key={pillar.title} {...pillar} />
          ))}
        </div>
      </div>
    </section>
  </div>
);

export default Home;
