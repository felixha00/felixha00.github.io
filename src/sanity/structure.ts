import type { StructureResolver } from 'sanity/structure'
import { profileId } from './env'

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .id('profile')
        .title('Profile')
        .child(S.document().schemaType('profile').documentId(profileId)),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => item.getId() !== 'profile'),
    ])
