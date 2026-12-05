import Link from "next/link";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="page">
      <div className="wrap stack">
        <header>
          <p className="kicker">Journal</p>
          <h1>Notes on clearance dates.</h1>
          <p className="lede">Short essays from the Return Day desk about storing a clinic date and reading the sentence the job files.</p>
        </header>
        {posts.map((post) => (
          <article className="panel" key={post.id}>
            <p className="kicker">{formatDay(post.publishedAt)}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
            <p className="muted">{post.authorName}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
