import { assetUrl, weddingData } from '../data/weddingData';

const leaves = [
  { id: 'mehendi', anchor: 'courtyard-scene', image: 'ch06_poster', focal: '50% 62%' },
  { id: 'sangeet', anchor: 'sangeet-scene', image: 'ch07_poster', focal: '50% 67%' },
  { id: 'jaan', anchor: 'jaan-scene', image: 'ch08_end_poster', focal: '50% 64%' },
  { id: 'hastmelap', anchor: 'mandap-scene', image: 'ch09_end_poster', focal: '50% 59%' },
];

export function CeremonyLeaves() {
  return <div className="ceremony-leaves">
    <section className="welcome-leaf" id="family-scene">
      <img src={assetUrl('/assets/posters/ch05_end_poster.webp')} loading="lazy" width="432" height="768" alt="" />
      <div><p>{weddingData.familyInvite.blessingLineGu}</p><h2>{weddingData.familyInvite.headingGu}</h2>
      <p>{weddingData.familyInvite.bodyMixed}</p></div>
    </section>
    {leaves.map(leaf => {
      const event = weddingData.events.find(item => item.id === leaf.id);
      if (!event) return null;
      return <section key={leaf.id} className="ceremony-leaf" id={leaf.anchor}>
        <img src={assetUrl('/assets/posters/' + leaf.image + '.webp')} alt="" width="432" height="768" loading="lazy" style={{objectPosition: leaf.focal}} />
        {leaf.id === 'sangeet' && <img className="ceremony-lining" loading="lazy" width="768" height="30" src={assetUrl('/assets/static/ch07_patola_wipe.webp')} alt="" />}
        <div className="ceremony-caption"><p>{event.dayLabel}</p><h2>{event.nameGu}</h2>
          <time>{event.timeDisplay} IST</time>
          {leaf.id === 'hastmelap' && <p><a href="#venues">{event.venueName} · {event.venueArea}</a></p>}
        </div>
      </section>;
    })}
  </div>;
}
