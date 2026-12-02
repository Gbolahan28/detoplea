const API_BASE = "https://detopleamarketing.com/wp-blog/wp-json/wp/v2";

export interface WPPost {
  id: number;
  slug: string;
  date: string;
  modified: string;
  status: string;
  link: string;
  title: {
    rendered: string;
  };
  excerpt: {
    rendered: string;
  };
  content: {
    rendered: string;
  };
  featured_media: string | null;
}

interface WPApiPost extends Omit<WPPost, "featured_media"> {
  featured_media: number;
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url?: string;
    }>;
  };
}

interface GetPostsParams {
  per_page?: number;
  page?: number;
  search?: string;
}

async function fetchWordPress<T>(url: string): Promise<T> {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(
        `WordPress API error: ${response.status} ${response.statusText}`,
      );
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

// Convert WordPress API responses into a consistent format.
function formatPost(post: WPApiPost): WPPost {
  return {
    ...post,
    featured_media:
      post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null,
  };
}

// Retrieve published WordPress articles.
export async function getPosts({
  per_page = 10,
  page = 1,
  search = "",
}: GetPostsParams = {}): Promise<WPPost[]> {
  const params = new URLSearchParams({
    per_page: String(Math.min(Math.max(per_page, 1), 100)),
    page: String(Math.max(page, 1)),
    status: "publish",
    orderby: "date",
    order: "desc",
    _embed: "1",
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  const url = `${API_BASE}/posts?${params.toString()}`;

  const posts = await fetchWordPress<WPApiPost[]>(url);

  return posts.map(formatPost);
}

// Retrieve one published article using its WordPress slug.
export async function getPost(slug: string): Promise<WPPost> {
  if (!slug?.trim()) {
    throw new Error("A valid blog post slug is required.");
  }

  const params = new URLSearchParams({
    slug: slug.trim(),
    status: "publish",
    _embed: "1",
  });

  const url = `${API_BASE}/posts?${params.toString()}`;

  const posts = await fetchWordPress<WPApiPost[]>(url);

  if (!posts.length) {
    throw new Error(`Blog post not found: ${slug}`);
  }

  return formatPost(posts[0]);
}



// Retrieve ALL published posts, including posts beyond the first 100.
export async function getAllPosts(): Promise<WPPost[]> {
  const allPosts: WPPost[] = [];
  let page = 1;
  const per_page = 100;

  while (true) {
    const posts = await getPosts({
      per_page,
      page,
    });

    allPosts.push(...posts);

    if (posts.length < per_page) {
      break;
    }

    page++;
  }

  return allPosts;
}
