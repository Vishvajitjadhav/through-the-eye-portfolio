import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { CustomCursor } from './CustomCursor';

/** The custom cursor, only for a mouse or trackpad and when motion is welcome. */
export function Cursor() {
  const reducedMotion = usePrefersReducedMotion();
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  return finePointer && !reducedMotion ? <CustomCursor /> : null;
}
