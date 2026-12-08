import { assetUrl, weddingData } from '../data/weddingData';
import { SequenceStage } from './SequenceStage';

const scenes = [
  { anchor: 'family-scene', strip: 'ch05', frames: 28, start: 'ch05_poster', end: 'ch05_end_poster', events: [], alt: 'Marigold-hung haveli doors open onto the family courtyard.' },
  { anchor: 'courtyard-scene', strip: 'ch07', frames: 30, start: 'ch06_poster', end: 'ch07_poster', events: ['mehendi', 'sangeet'], alt: 'Daylight gives way to lamps in the courtyard as Mehendi turns to Sangeet.' },
  { anchor: 'jaan-scene', strip: 'ch08', frames: 30, start: 'ch08_poster', end: 'ch08_end_poster', events: ['jaan'], alt: 'The jaan passes through a lantern-lit Surat pol towards the haveli.' },
  { anchor: 'mandap-scene', strip: 'ch09', frames: 28, start: 'ch09_poster', end: 'ch09_end_poster', events: ['hastmelap'], alt: 'The wedding knot lifts to reveal the fire beneath the mandap.' },
];

export function CeremonyLeaves({ reducedMotion }: { reducedMotion: boolean }) {
  return <div className="ceremony-leaves">
    {scenes.map(scene => (
      <SequenceStage key={scene.anchor} id={scene.anchor} seqName={scene.strip}
        frameCount={scene.frames} reducedMotion={reducedMotion}
        posterSrc={assetUrl('/assets/posters/' + scene.start + '.webp')}
        reducedEndPosterSrc={assetUrl('/assets/posters/' + scene.end + '.webp')}
        posterAlt={scene.alt} pinRunway="+=76%" motionFinishAt={0.80}>
        <div className={'ceremony-caption' + (scene.events.length === 2 ? ' courtyard-caption' : '')}>
          {scene.events.length === 0 && <>
            <p>{weddingData.familyInvite.blessingLineGu}</p>
            <h2>{weddingData.familyInvite.headingGu}</h2>
            <p>{weddingData.familyInvite.bodyMixed}</p>
          </>}
          {scene.events.map(id => {
            const event = weddingData.events.find(item => item.id === id);
            if (!event) return null;
            return <div key={id} id={id === 'sangeet' ? 'sangeet-scene' : undefined}>
              <p>{event.dayLabel}</p><h2>{event.nameGu}</h2>
              <time>{event.timeDisplay} IST</time>
              {id === 'hastmelap' && <p><a href="#venues">{event.venueName} · {event.venueArea}</a></p>}
            </div>;
          })}
        </div>
      </SequenceStage>
    ))}
  </div>;
}
