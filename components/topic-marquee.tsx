const topics = ['PLAN YOUR MONEY', 'BUILD BETTER HABITS', 'RESEARCH WITH CONTEXT', 'NOTICE THE BIAS', 'DECIDE FOR YOURSELF'];

export function TopicMarquee() {
  return <section className="ticker-band" aria-label="Our focus"><div className="ticker-window" tabIndex={0} aria-label="Our focus topics"><div className="ticker-track">{[0, 1].map(copy => <div className="ticker-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>{topics.map(topic => <span key={topic}>{topic}<i aria-hidden="true">✳</i></span>)}</div>)}</div></div></section>;
}
