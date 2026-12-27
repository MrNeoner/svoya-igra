import React from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
}

/**
 * Renders plain text with inline LaTeX delimited by `$...$` using KaTeX.
 * Fast, synchronous, and 100% offline.
 */
export const MathText: React.FC<MathTextProps> = ({ text }) => {
  if (!text.includes('$')) {
    return <>{text}</>;
  }

  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.length >= 2 && part.startsWith('$') && part.endsWith('$')) {
          const expr = part.slice(1, -1);
          const html = katex.renderToString(expr, {
            throwOnError: false,
            strict: false,
            displayMode: false,
          });
          return (
            <span
              key={idx}
              className="m3-math-inline"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
