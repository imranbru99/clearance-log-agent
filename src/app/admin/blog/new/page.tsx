import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requirePermission("blog.write");
  return (
    <div className="stack">
      <header>
        <p className="kicker">Journal</p>
        <h1>New post</h1>
      </header>
      <PostForm />
    </div>
  );
}
