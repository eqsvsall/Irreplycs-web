import { createElement } from 'react';

type Props = {
  as?: 'h1' | 'h2';
  text: string;
  className?: string;
};

/** a heading whose words are wrapped so they can slide in one by one. a word wrapped in *stars* gets the orange underline. */
export default function Heading({ as = 'h2', text, className }: Props) {
  const words = text.split(' ');
  const children = words.flatMap((raw, i) => {
    const marked = raw.length > 2 && raw.startsWith('*') && raw.endsWith('*');
    const word = marked ? raw.slice(1, -1) : raw;
    const node = (
      <span className="w" key={`w${i}`}>
        <span className={marked ? 'wi ul' : 'wi'}>{word}</span>
      </span>
    );
    return i < words.length - 1 ? [node, ' '] : [node];
  });
  return createElement(as, { className, 'data-words': '' }, ...children);
}
