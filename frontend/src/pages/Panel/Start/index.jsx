import React from 'react';
import Welcome from './Welcome';
import styles from './index.module.scss';
import FeaturesCard from './FeaturesCard';
import Contact from './Contact';
import About from './About';
import StartReceiving from './StartReceiving';

export default function Start() {
  return (
    <div className={styles.container}>
      <Welcome />
      <FeaturesCard />
      <Contact />
      <About />
      <StartReceiving />
    </div>
  );
}
