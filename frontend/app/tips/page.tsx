import Link from "next/link";
import MascotArt from "../../components/MascotArt";
import StoryHero, { storyArt } from "../../components/StoryHero";
import { publicPageMetadata } from "../../lib/site-metadata";
import { getPosts, postTitle } from "../post/posts";

export const dynamic = "force-dynamic";

export const metadata = publicPageMetadata({
  path: "/tips",
  title: "Поради | UaRP",
  description: "Поради від спільноти UaRP для першої текстової рольової гри.",
});

export default async function TipsPage() {
  const posts = (await getPosts()).filter((post) =>
    post.categories.some((category) => category.trim().toLocaleLowerCase("uk-UA") === "поради")
  );

  return (
    <div className="story-page">
      <StoryHero artwork={storyArt.journal} title="Поради"
        intro="Матеріали для підготовки до текстової рольової гри.">
        <Link className="story-button" href="/gm-guide">Путівник майстра</Link>
      </StoryHero>
      <section className="story-frame story-body" aria-labelledby="tips-title">
        <div className="story-illustrated-heading">
          <h2 id="tips-title" className="story-title">Статті з порадами</h2>
          <MascotArt name="quill" />
        </div>
        {posts.length ? (
          <ul>
            {posts.map((post) => (
              <li key={post._id}>
                <Link className="story-inline-link" href={`/post/${encodeURIComponent(post.slug)}`}>{postTitle(post.title)}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="story-lead">У категорії «Поради» поки немає статей.</p>
        )}
        <Link className="story-inline-link" href="/post">Усі статті блогу</Link>
      </section>
    </div>
  );
}
