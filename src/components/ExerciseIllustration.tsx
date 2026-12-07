import React, { useEffect, useMemo, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { EXERCISE_ART } from '../media/exercises';
import { colors } from '../theme';

/** How long each frame of a multi-frame exercise stays on screen, fade included. */
const FRAME_MS = 600;
/** How long the next frame takes to fade in over the current one. */
const FADE_MS = 250;

interface Props {
  exerciseId: string;
  size?: number;
  /** Cycle through the frames. Off for thumbnails in lists, or while a workout is paused. */
  animate?: boolean;
}

export function hasExerciseArt(exerciseId: string): boolean {
  return (EXERCISE_ART[exerciseId]?.length ?? 0) > 0;
}

/** The frame on screen, and the one it is fading in over (-1 when there is none). */
interface FrameState {
  current: number;
  previous: number;
}

const FIRST_FRAME: FrameState = { current: 0, previous: -1 };

/**
 * Drawn art for an exercise (src/media/exercises/, 384px squares on the card colour, same
 * fighter as the punch art). Exercises that need more than one position to explain have
 * several frames, which crossfade one into the next. Renders nothing if there is no art yet.
 */
export default function ExerciseIllustration({ exerciseId, size = 64, animate = false }: Props) {
  const frames = useMemo(() => EXERCISE_ART[exerciseId] ?? [], [exerciseId]);
  const [frame, setFrame] = useState<FrameState>(FIRST_FRAME);

  // One opacity per frame. Only the first is visible to begin with.
  const opacities = useMemo(
    () => frames.map((_, i) => new Animated.Value(i === 0 ? 1 : 0)),
    [frames],
  );

  // Start from the first frame whenever a different exercise comes up.
  useEffect(() => {
    setFrame(FIRST_FRAME);
  }, [exerciseId]);

  useEffect(() => {
    if (!animate || frames.length < 2) {
      return;
    }
    const timer = setInterval(
      () => setFrame(f => ({ current: (f.current + 1) % frames.length, previous: f.current })),
      FRAME_MS,
    );
    return () => clearInterval(timer);
  }, [animate, frames.length]);

  // The new frame fades in on top while the old one stays fully visible underneath, then the
  // old one is hidden. Both have the same solid background, so this reads as a clean
  // crossfade with no dip in brightness.
  useEffect(() => {
    const incoming = opacities[frame.current];
    const outgoing = frame.previous >= 0 ? opacities[frame.previous] : undefined;
    if (!incoming || !outgoing) {
      return;
    }
    incoming.setValue(0);
    const fade = Animated.timing(incoming, {
      toValue: 1,
      duration: FADE_MS,
      useNativeDriver: true,
    });
    fade.start(() => outgoing.setValue(0));
    return () => fade.stop();
  }, [frame, opacities]);

  if (frames.length === 0) {
    return null;
  }
  return (
    <View style={[styles.box, { width: size, height: size, borderRadius: size * 0.14 }]}>
      {frames.map((source, i) => (
        <Animated.Image
          key={i}
          source={source}
          // Explicit size: with only absolute edges, iOS draws a local image at its own
          // pixel size instead of scaling it into the box. Every frame stays mounted, so a
          // switch never waits on an image decode.
          style={[
            styles.frame,
            { width: size, height: size, opacity: opacities[i] },
            // The incoming frame sits above the outgoing one while it fades in.
            i === frame.current ? styles.top : i === frame.previous ? styles.middle : null,
          ]}
          resizeMode="cover"
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  frame: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  middle: {
    zIndex: 1,
  },
  top: {
    zIndex: 2,
  },
});
