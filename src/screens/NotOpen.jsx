import { useRouter } from '../app/nav';

const isStories = (path) => /^\/(blogs?|stories)(\/|$)/.test(path);

/** Stands in for the pages that need the backend while the site runs without one. */
const NotOpen = () => {
  const stories = isStories(useRouter().currentPath);
  return (
    <main id="main-content" className="screen lost">
      <h1 className="large-title">{stories ? 'No stories yet.' : 'You don’t need an account.'}</h1>
      <p className="lede">
        {stories ? 'Nothing is published here so far. The talks are a good place to start.' : 'Talks, clips, photos and your fan pass all work without signing in. For anything else, write to the team.'}
      </p>
      <div className="actions">
        <a className="button primary" href="/talks">Watch the talks</a>
        {stories ? <a className="button tinted" href="/gallery">See the photos</a> : <a className="button tinted" href="/contact">Contact the team</a>}
      </div>
    </main>
  );
};

export default NotOpen;
