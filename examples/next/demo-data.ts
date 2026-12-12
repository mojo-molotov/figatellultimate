/** Editorial registry shared by the demo config, its generated posts and browser expectations. */
export const DEMO_TAGS = [
  'accordion',
  'bagpipes',
  'balalaika',
  'banjo',
  'bassoon',
  'cajon',
  'cello',
  'clarinet',
  'didgeridoo',
  'drums',
  'flute',
  'guitar',
  'harmonica',
  'harp',
  'harpsichord',
  'horn',
  'kalimba',
  'lute',
  'mandolin',
  'marimba',
  'oboe',
  'organ',
  'piano',
  'saxophone',
  'sitar',
  'theremin',
  'trombone',
  'trumpet',
  'tuba',
  'ukulele',
  'violin',
  'xylophone',
] as const;

export const DEMO_AUTHOR_KEYS = ['igor', 'napoleon'] as const;
export const DEMO_AUTHOR_COMBINATIONS = [['igor'], ['napoleon'], ['igor', 'napoleon']] as const;
export const AUTHOR_PER_PAGE = 12;
