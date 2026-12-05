import Link from "next/link";
import { notFound } from "next/navigation";
import { paragraphsOf, formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return { title: post?.title || "Journal" };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();
  return (
    <div className="page">
      <article className="wrap prose">
        <p className="kicker">
          {formatDay(post.publishedAt)} · {post.authorName}
        </p>
        <h1>{post.title}</h1>
        {paragraphsOf(post.content).map((paragraph) => (
          <p key={paragraph.slice(0, 48)}>{paragraph}</p>
        ))}
        <p>
          <Link href="/blog">Back to the journal</Link>
        </p>
      </article>
    </div>
  );
}
