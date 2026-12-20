import { AnimatePresence } from 'motion/react';
import { lazy, Suspense } from 'react';
import { Navigate, useMatch } from 'react-router';
import { projects } from '@/content/projects';
import { Chapters } from '@/features/chapters/Chapters';
import { Cursor } from '@/features/cursor/Cursor';
import { EyeTransition } from '@/features/eye-transition/EyeTransition';
import { Frame } from '@/features/frame/Frame';
import { GuidedScroll } from '@/features/guide/GuidedScroll';
import { OpeningSequence } from '@/features/opening/OpeningSequence';
import { Prologue } from '@/features/prologue/Prologue';
import { Space } from '@/features/space/Space';
import { WarpTitle } from '@/features/space/WarpTitle';
import { StoryProvider } from '@/features/story/StoryProvider';
import styles from './FilmPage.module.css';

const ProjectOverlay = lazy(() =>
  import('@/features/project-detail/ProjectOverlay').then((module) => ({
    default: module.ProjectOverlay,
  })),
);

export function FilmPage() {
  const match = useMatch('/projects/:slug');
  const project = projects.find((candidate) => candidate.slug === match?.params.slug);

  if (match && !project) return <Navigate to="/" replace />;

  return (
    <StoryProvider>
      <GuidedScroll />
      <main className={styles.stage} inert={!!project}>
        <Space />
        <Prologue />
        <EyeTransition />
        <WarpTitle />
        <Chapters />
      </main>
      <div inert={!!project}>
        <Frame />
      </div>
      <AnimatePresence>
        {project && (
          <Suspense key={project.slug} fallback={null}>
            <ProjectOverlay project={project} />
          </Suspense>
        )}
      </AnimatePresence>
      <OpeningSequence />
      <Cursor />
    </StoryProvider>
  );
}
