import React from 'react';

const Footer = () => (
  <footer className="foot">
    <div className="skyline" role="img" aria-label="Line of Indian monuments: Lotus Temple, Qutub Minar, Humayun’s Tomb, India Gate and Akshardham" />
    <div className="foot-line">
      <p>This independent TEDx event is operated under license from TED.</p>
      <nav aria-label="Footer">
        <a href="/about">About</a><a href="/contact">Contact</a><a href="/code-of-conduct">Code of conduct</a><a href="/accessibility">Accessibility</a>
        <a href="https://www.ted.com/tedx" target="_blank" rel="noreferrer">TED.com</a>
      </nav>
    </div>
  </footer>
);

export default Footer;
