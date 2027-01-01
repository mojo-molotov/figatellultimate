// The Tailwind demonstration block's painted colors beside the site's own tokens. Evaluated by `TailwindPage`.
() => {
  const block = document.querySelector('[data-tailwind-demo]');

  // A token's value as the page computes a color from it.
  const token = (name) => {
    const probe = document.createElement('span');

    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;

    probe.remove();

    return color;
  };

  const background = (selector) =>
    getComputedStyle(block?.querySelector(selector) ?? block ?? document.body).backgroundColor;

  const shown = (element) => element !== undefined && getComputedStyle(element).display !== 'none';

  const [day, night] = [...(block?.querySelectorAll('span > span') ?? [])];

  return block === null
    ? null
    : {
        surface: [getComputedStyle(block).backgroundColor, token('--fig-surface')],
        accent: [background('[data-tailwind-tile="accent"]'), token('--fig-accent')],
        page: [background('[data-tailwind-tile="page"]'), token('--fig-bg')],
        badge: [shown(day), shown(night)],
      };
};
