import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Props {
  children: string;
  className?: string;
}

export const ModelMarkdown: React.FC<Props> = ({ children, className = '' }) => (
  <div className={`model-markdown ${className}`}>
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      disallowedElements={['script', 'style', 'iframe']}
      unwrapDisallowed
    >
      {children}
    </ReactMarkdown>
  </div>
);

export default ModelMarkdown;
