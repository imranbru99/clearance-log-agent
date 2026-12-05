import { notFound } from "next/navigation";
import { SavedNote } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="stack">
      <header>
        <p className="kicker">Journal</p>
        <h1>{post.title}</h1>
        <SavedNote flag={one(query.saved)} text="Post saved." />
      </header>
      <PostForm
        defaults={{
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          authorName: post.authorName,
          published: post.published,
        }}
      />
      <form action={deletePost}>
        <input type="hidden" name="id" value={post.id} />
        <button className="btn btn-ghost" type="submit">
          Delete post
        </button>
      </form>
    </div>
  );
}
