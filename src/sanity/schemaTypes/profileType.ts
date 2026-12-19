import { defineField, defineType } from 'sanity'
import { homeSections } from './homeSections'

export const profileType = defineType({
    name: 'profile',
    title: 'Profile',
    type: 'document',
    fields: [
        defineField({
            name: 'fullName',
            title: 'Full Name',
            type: 'string',
        }),
        defineField({
            name: 'headline',
            title: 'Headline',
            type: 'string',
            description: 'e.g. Full Stack Developer based in Toronto'
        }),
        defineField({
            name: 'profileImage',
            title: 'Profile Image',
            type: 'image',
            options: { hotspot: true },
        }),
        defineField({
            name: 'sections',
            title: 'Home page sections',
            description: 'What the home page shows below the introduction, in this order.',
            type: 'array',
            of: homeSections,
        }),
        defineField({
            name: 'fullBio',
            title: 'Full Bio',
            type: 'array',
            of: [{ type: 'block' }],
        }),
        defineField({
            name: 'resume',
            title: 'Resume/CV PDF',
            type: 'file',
            description: 'Upload your PDF resume here for download'
        }),
    ],
})