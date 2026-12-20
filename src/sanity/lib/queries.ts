import { groq } from "next-sanity";

// ---- PROJECT QUERIES ----
// NOTE: fragments go without the groq tag, because typegen would emit a type for each.
// The projects the site shows: every one that isn't hidden.
const VISIBLE_PROJECTS = `*[_type == "project" && coalesce(hidden, false) == false]`;

// The project list, in order. Shared, so "next project" follows the list.
const PROJECT_LIST = `${VISIBLE_PROJECTS} | order(date desc)`;

export const PROJECT_SLUGS_QUERY = groq`${VISIBLE_PROJECTS}[defined(slug.current)]{
  "slug": slug.current
}`;

// When each page's content last changed, for the sitemap.
export const SITEMAP_QUERY = groq`{
  "profile": *[_type == "profile"][0]._updatedAt,
  "projects": ${VISIBLE_PROJECTS}[defined(slug.current)]{
    "slug": slug.current,
    _updatedAt
  }
}`;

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
  for->{
    name,
  }
}`;

export const PROJECTS_QUERY = groq`${PROJECT_LIST} ${PROJECT_CARD}`;

// get a specific project by slug
export const PROJECT_QUERY = groq`*[_type == "project" && slug.current == $slug && coalesce(hidden, false) == false][0]{
  _id,
  _updatedAt,
  title,
  slug,
  category,
  summary,
  outcome,
  image,
  "imagePreview": image.asset->metadata.lqip,
  date,
  isCurrent,
  url,
  tags,
  roles,
  stack,
  links,
  content[]{
    ...,
    _type == "video" => {
      "fileUrl": file.asset->url
    }
  },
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
export const PROFILE_QUERY = groq`*[_type == "profile"][0] {
  sections[]{
    ...,
    _type == "timelineSection" => {
      "entries": entries[]->{ _id, kind, company, role, startDate, endDate, isCurrent, "note": pt::text(description) }
    },
    _type == "projectsSection" => {
      "projects": projects[coalesce(@->hidden, false) == false]->${PROJECT_CARD}
    }
  }
}`;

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
  body,
}`;

export const PROJECTS_CAROUSEL_QUERY = groq`*[_type == "project" && defined(image) && coalesce(hidden, false) == false] | order(date desc) {
  _id,
  title,
  "slug": slug.current,
  image {
    asset->{
      _id,
      url,
      metadata {
        lqip,
        dimensions
      }
    },
    "alt": coalesce(alt, title)
  }
}`;
