import type { Project } from '../api/types'
import { slideCaptions } from './projectSlideCaptions'

export interface ProjectSlide {
  src: string
  alt: string
}

/**
 * Feature slides for each project card (resources/js/assets/projects/<slug>-<n>.svg (count varies by project)), App Store
 * style: each slide showcases one real feature in flow order, with a caption. Branded feature
 * artwork, not screenshots.
 * Keyed by GitHub repo name so a title edit in the admin panel cannot break the gallery;
 * projects without a public repo fall back to their title.
 */
const slugByRepo: Record<string, string> = {
  sammart: 'sammart',
  teamdesk: 'teamdesk',
  'chat-support': 'supportdesk',
  notifyhub: 'notifyhub',
  'ai-document-tool': 'docmind',
  'laravel-vue-lab': 'laravel-vue-lab',
  'laravel-element-flow': 'flow-tracer',
  portfolio: 'portfolio',
  'role-based-authentication': 'role-based-auth',
  laravel_react_inertia_crud: 'inertia-crud',
  project: 'frontend-collection',
  erp_sales_module: 'erp-sales',
}

const slugByTitle: Record<string, string> = {
  'Bio Vault': 'bio-vault',
  DevVault: 'devvault',
}

const files = import.meta.glob<string>('../assets/projects/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})


export function projectSlides(project: Project): ProjectSlide[] {
  const repo = project.github_url?.replace(/\/+$/, '').split('/').pop()?.toLowerCase()
  const slug = (repo && slugByRepo[repo]) || slugByTitle[project.title]

  if (slug) {
    const slides = (slideCaptions[slug] ?? []).flatMap((caption, i) => {
      const src = files[`../assets/projects/${slug}-${i + 1}.svg`]
      return src ? [{ src, alt: `${project.title}: ${caption}` }] : []
    })
    if (slides.length > 0) return slides
  }

  // Admin-added project without cover art: its own image, if one was set.
  return project.image_url ? [{ src: project.image_url, alt: `${project.title} image` }] : []
}
