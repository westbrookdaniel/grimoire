// Run flow: map -> round -> cleared -> shop -> map ... until the ward holds.
import { director } from './scene';
import { Run } from '../game/run';
import { PlayScene } from './play';
import { setPlace } from '../ui/fx';
import { setMusicRoot } from '../engine/audio';

export function startRun(daily: string | null) {
  const run = Run.fresh(daily);
  run.save();
  goMap(run);
}

export function continueRun(): boolean {
  const run = Run.load();
  if (!run) return false;
  goMap(run);
  return true;
}

export function goMap(run: Run) {
  setPlace(run.place); setMusicRoot(run.place.music);
  import('./map').then(m => director.set(new m.MapScene(run)));
}

export function startRound(run: Run) {
  const kind = run.nodeKind === 'mystery' ? 'fight' : run.nodeKind;
  const play = new PlayScene({ run, kind });
  play.onRoundEnd = (won: boolean) => {
    if (won) import('./after').then(m => director.set(new m.ClearedScene(run, play)));
    else { run.end(); import('./after').then(m => director.set(new m.GameOverScene(run, play))); }
  };
  director.set(play, [play.L ? play.L.boardX + 84 : 90, 160]);
}

export function nextRound(run: Run) {
  run.d.round++;
  if (run.step === 0) run.genMap();
  run.save();
  goMap(run);
}

export function toTitle() {
  import('./title').then(m => director.set(new m.TitleScene()));
}
