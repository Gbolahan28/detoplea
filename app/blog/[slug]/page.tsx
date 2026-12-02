import Image from "next/image";
import { notFound } from "next/navigation";

import BlogContent from "@/components/reusables/BlogContent";
import { BlogPostCard } from "@/components/reusables/BlogPostCard";
import { getPost, getAllPosts } from "@/lib/api/wp";

interface PageProps {
  params: {
    slug: string;
  };
}

// Generate static pages for every published WordPress article.
export async function generateStaticParams() {
  const posts = await getAllPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export const dynamicParams = false;

export const dynamic = "force-static";

export default async function BlogPost({ params }: PageProps) {
  let post;

  try {
    post = await getPost(params.slug);
  } catch (error) {
    console.error(
      `Unable to retrieve WordPress article: ${params.slug}`,
      error,
    );

    notFound();
  }

  const allPosts = await getAllPosts();

  const relatedPosts = allPosts
    .filter((item) => item.id !== post.id)
    .slice(0, 4);

  const postTitle = post.title.rendered
    .replace(/&amp;/g, "&")
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"');

  return (
    <div className="mt-20">
      <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
        <h1 className="text-2xl md:text-5xl font-bold md:text-center">
          {postTitle}
        </h1>

        <div className="flex justify-between text-gray-500">
          <p>{new Date(post.date).toLocaleDateString()}</p>
          <p>- Admin</p>
        </div>

        {post.featured_media && (
          <div className="relative w-full h-96">
            <Image
              src={post.featured_media}
              alt={postTitle}
              fill
              className="object-cover rounded-lg"
              unoptimized
            />
          </div>
        )}

        <BlogContent content={post.content.rendered} />

        <div className="pt-10 border-t text-center">
          <a href="/blog" className="text-blue-600 hover:underline">
            Back to Blog
          </a>
        </div>
      </div>

      {relatedPosts.length > 0 && (
        <div className="py-10 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4">
            <h3 className="text-2xl font-semibold mb-6">Related Articles</h3>

            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {relatedPosts.map((related) => {
                const relatedTitle = related.title.rendered
                  .replace(/&amp;/g, "&")
                  .replace(/&#039;/g, "'")
                  .replace(/&quot;/g, '"');

                return (
                  <BlogPostCard
                    key={related.id}
                    id={related.id}
                    slug={related.slug}
                    image={related.featured_media || "/images/22.jpg"}
                    date={related.date}
                    author="Admin"
                    title={relatedTitle}
                    excerpt={
                      related.excerpt.rendered
                        .replace(/<[^>]+>/g, "")
                        .slice(0, 100) + "..."
                    }
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
