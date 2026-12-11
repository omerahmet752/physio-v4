import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { serialize } from 'next-mdx-remote/serialize';

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  author: string;
  category: string;
  tags: string[];
  image?: string;
  content: string;
  readingTime: string;
  compiledSource?: any;
}

const blogDirectory = path.join(process.cwd(), 'src/content/blog');

export function getAllBlogPosts(): BlogPost[] {
  if (!fs.existsSync(blogDirectory)) {
    return [];
  }

  const files = fs.readdirSync(blogDirectory).filter((file) => file.endsWith('.mdx'));

  const posts = files.map((fileName) => {
    const slug = fileName.replace(/\.mdx$/, '');
    const fullPath = path.join(blogDirectory, fileName);
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);

    const wordCount = content.split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200);

    return {
      slug,
      title: data.title,
      description: data.description,
      date: data.date,
      author: data.author || 'Emine Sevde Çelenk',
      category: data.category,
      tags: data.tags || [],
      image: data.image,
      content,
      readingTime: `${readingTime} dk`,
    } as BlogPost;
  });

  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  const fullPath = path.join(blogDirectory, `${slug}.mdx`);

  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);

  const wordCount = content.split(/\s+/).length;
  const readingTime = Math.ceil(wordCount / 200);

  return {
    slug,
    title: data.title,
    description: data.description,
    date: data.date,
    author: data.author || 'Emine Sevde Çelenk',
    category: data.category,
    tags: data.tags || [],
    image: data.image,
    content,
    readingTime: `${readingTime} dk`,
  };
}

// MDX Components - These are used by the client-side MDXContent component
// The server-side page uses prose classes from @tailwindcss/typography
export const mdxComponents = {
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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={props.src}
          alt={props.alt || ''}
          className="rounded-xl w-full h-auto"
        />
      </div>
      {props.alt && <figcaption className="text-caption text-text-muted text-center mt-2">{props.alt}</figcaption>}
    </figure>
  ),
};

export async function compileMDXSource(content: string) {
  const mdxSource = await serialize(content, {
    mdxOptions: {
      development: process.env.NODE_ENV === 'development',
    },
    parseFrontmatter: true,
  });
  return mdxSource;
}