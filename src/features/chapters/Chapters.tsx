import { Epilogue } from '@/features/epilogue/Epilogue';
import { useStoryValue } from '@/features/story/StoryContext';
import { SCENES } from '@/features/story/storyboard';
import chapter from './Chapter.module.css';
import { Creations } from './creations/Creations';
import { Impact } from './impact/Impact';
import { Journey } from './journey/Journey';
import { Origin } from './origin/Origin';
import { Toolkit } from './toolkit/Toolkit';

/** The readable story chapters, layered over the space scene behind a soft dark scrim. */
export function Chapters() {
  const inSpace = useStoryValue((progress) => progress >= SCENES.origin[0]);

  return (
    <>
      <div className={`${chapter.scrim} ${inSpace ? chapter.scrimOn : ''}`} aria-hidden="true" />
      <Origin />
      <Toolkit />
      <Journey />
      <Creations />
      <Impact />
      <Epilogue />
    </>
  );
}
