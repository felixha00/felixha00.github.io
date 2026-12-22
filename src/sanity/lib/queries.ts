import { groq } from "next-sanity";
import { profileId } from "../env";

// ---- PROJECT QUERIES ----
// NOTE: fragments go without the groq tag, because typegen would emit a type for each.
// The projects the site shows: every one that isn't hidden.
const VISIBLE_PROJECTS = `*[_type == "project" && coalesce(hidden, false) == false]`;

const PROFILE = `*[_type == "profile" && _id == "${profileId}"][0]`;

// The project list, in order. Shared, so "next project" follows the list.
const PROJECT_LIST = `${VISIBLE_PROJECTS} | order(date desc)`;

export const PROJECT_SLUGS_QUERY = groq`${VISIBLE_PROJECTS}[defined(slug.current)]{
  "slug": slug.current
}`;

// When each page's content last changed, for the sitemap.
export const SITEMAP_QUERY = groq`{
  "profile": ${PROFILE}._updatedAt,
  "projects": ${VISIBLE_PROJECTS}[defined(slug.current)]{
    "slug": slug.current,
    _updatedAt
  }
}`;

// The body of a project or a post, with what its blocks need to render.
const ARTICLE_BLOCKS = `{
  ...,
  _type == "video" => {
    "fileUrl": file.asset->url
  }
}`;

// A project's links, in order, to find its GitHub repo.
const PROJECT_URLS = `"urls": array::compact([url, ...links[].url])`;

// What ProjectCard shows.
const PROJECT_CARD = `{
  _id,
  title,
  "slug": slug.current,
  summary,
  outcome,
  image,
  date,
  isCurrent,
  roles,
  stack,
  category,
  ${PROJECT_URLS},
  demo {
    url,
    "fileUrl": file.asset->url,
    "clipUrl": clip.asset->url
  },
  for->{
    name,
  }
}`;

export const PROJECTS_QUERY = groq`${PROJECT_LIST} ${PROJECT_CARD}`;

// Each visible project's category, to count them without loading the cards.
export const PROJECT_CATEGORIES_QUERY = groq`${VISIBLE_PROJECTS}.category`;

// get a specific project by slug
export const PROJECT_QUERY = groq`${VISIBLE_PROJECTS}[slug.current == $slug][0]{
  _id,
  _updatedAt,
  title,
  slug,
  category,
  summary,
  outcome,
  image,
  "imagePreview": image.asset->metadata.lqip,
  moreImages,
  demo {
    url,
    "fileUrl": file.asset->url,
    "previewUrl": preview.asset->url
  },
  campaign,
  mentions,
  date,
  isCurrent,
  url,
  ${PROJECT_URLS},
  roles,
  stack,
  links,
  content[]${ARTICLE_BLOCKS},
  readmeUrl,
  for->{
    name,
    logo,
  },
  attachments[] {
    title,
    "url": asset->url,
    "extension": asset->extension,
    "size": asset->size
  }
}`;

export const PROJECT_SEQUENCE_QUERY = groq`${PROJECT_LIST}[defined(slug.current)] {
  title,
  "slug": slug.current,
  image
}`;

// Section types that hold references need a branch here that follows them.
export const PROFILE_QUERY = groq`${PROFILE} {
  _updatedAt,
  sections[]{
    ...,
    _type == "timelineSection" => {
      "entries": entries[]->{ _id, kind, company, role, startDate, endDate, isCurrent, "note": pt::text(description) }
    },
    _type == "projectsSection" => {
      "projects": projects[coalesce(@->hidden, false) == false]->${PROJECT_CARD}
    },
    _type == "mentionsSection" => {
      "mentions": ${PROJECT_LIST}[count(mentions) > 0]{
        "project": title,
        mentions
      }
    }
  }
}`;

// ---- POST QUERIES ----
// NOTE: not read yet. They are here for the planned blog.
export const POSTS_IDX_QUERY = groq`*[_type == "post"] | order(publishedAt desc) {
  title,
  "slug": slug.current,
  publishedAt,
  excerpt,
  "imageUrl": mainImage.asset->url,
  categories
}`;

export const POST_QUERY = groq`*[_type == "post" && slug.current == $slug][0] {
  title,
  publishedAt,
  "imageUrl": mainImage.asset->url,
  "alt": mainImage.alt,
  body[]${ARTICLE_BLOCKS},
}`;
