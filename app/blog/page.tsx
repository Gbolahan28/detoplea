import BlogClient from "./BlogClient";
import { getAllPosts } from "@/lib/api/wp";

export const dynamic = "force-static";

export default async function BlogPage() {
  let posts;

  try {
    posts = await getAllPosts();
  } catch (error) {
    console.error("Failed to fetch WordPress blog posts:", error);

    return (
      <div className="mt-20 text-center py-20 px-4">
        <h1 className="text-3xl font-bold mb-4">Unable to Load Articles</h1>
        <p className="text-gray-600">Please check back shortly.</p>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="mt-20 text-center py-20 px-4">
        <h1 className="text-3xl font-bold mb-4">Blog Coming Soon</h1>
        <p className="text-gray-600">
          We are working on bringing you great content!
        </p>
      </div>
    );
  }

  return <BlogClient posts={posts} />;
}
