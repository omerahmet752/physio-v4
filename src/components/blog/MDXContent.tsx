'use client';

import { MDXRemote } from 'next-mdx-remote';
import type { MDXRemoteSerializeResult } from 'next-mdx-remote';
import Image from 'next/image';

const mdxComponents = {
  h1: (props: any) => <h1 className="text-3xl font-bold text-text mt-10 mb-4" {...props} />,
  h2: (props: any) => <h2 className="text-2xl font-bold text-text mt-10 mb-4" {...props} />,
  h3: (props: any) => <h3 className="text-xl font-bold text-text mt-8 mb-3" {...props} />,
  h4: (props: any) => <h4 className="text-lg font-semibold text-text mt-6 mb-2" {...props} />,
  p: (props: any) => <p className="text-text-muted leading-relaxed mb-4" {...props} />,
  ul: (props: any) => <ul className="list-disc pl-6 space-y-2 my-4 text-text-muted" {...props} />,
  ol: (props: any) => <ol className="list-decimal pl-6 space-y-2 my-4 text-text-muted" {...props} />,
  li: (props: any) => <li className="leading-relaxed" {...props} />,
  strong: (props: any) => <strong className="text-text font-semibold" {...props} />,
  em: (props: any) => <em className="italic" {...props} />,
  a: (props: any) => <a className="text-primary hover:underline font-medium" {...props} />,
  blockquote: (props: any) => (
    <blockquote className="border-l-4 border-primary pl-4 my-6 italic text-text-muted bg-primary/5 py-3 pr-4 rounded-r-lg" {...props} />
  ),
  code: (props: any) => (
    <code className="bg-surface-muted px-1.5 py-0.5 rounded text-primary text-sm" {...props} />
  ),
  pre: (props: any) => (
    <pre className="bg-deep-forest p-4 rounded-xl overflow-x-auto my-4 text-sm text-text-inverse" {...props} />
  ),
  table: (props: any) => (
    <div className="overflow-x-auto my-6">
      <table className="w-full border-collapse text-sm" {...props} />
    </div>
  ),
  th: (props: any) => <th className="border border-border p-3 bg-surface font-bold text-text text-left" {...props} />,
  td: (props: any) => <td className="border border-border p-3 text-text-muted" {...props} />,
  hr: (props: any) => <hr className="my-8 border-border-hairline" {...props} />,
  img: (props: any) => (
    <figure className="my-8">
      <div className="relative w-full">
        <Image
          src={props.src}
          alt={props.alt || ''}
          className="rounded-xl w-full h-auto"
          fill
          sizes="(max-width: 768px) 100vw, 80vw"
          style={{ objectFit: 'cover', height: 'auto' }}
        />
      </div>
      {props.alt && <figcaption className="text-caption text-text-muted text-center mt-2">{props.alt}</figcaption>}
    </figure>
  ),
};

interface MDXContentProps {
  source: MDXRemoteSerializeResult;
}

export function MDXContent({ source }: MDXContentProps) {
  return <MDXRemote {...source} components={mdxComponents} />;
}