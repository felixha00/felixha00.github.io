import { defineField, defineType } from 'sanity'
import { stackRule } from './stackRule'

export const experienceType = defineType({
    name: 'experience',
    title: 'Experience',
    type: 'document',
    fields: [
        defineField({
            name: 'company',
            title: 'Company / School',
            type: 'string',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'kind',
            title: 'Kind',
            description: 'Search engines and AI answers read work as an employer and education as a school.',
            type: 'string',
            options: {
                list: [
                    { title: 'Work', value: 'work' },
                    { title: 'Education', value: 'education' },
                ],
                layout: 'radio',
                direction: 'horizontal',
            },
            initialValue: 'work',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'role',
            title: 'Role / Degree',
            type: 'string',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'logo',
            title: 'Logo',
            type: 'image',
        }),
        defineField({
            name: 'startDate',
            title: 'Start Date',
            type: 'date',
            options: { dateFormat: 'YYYY-MM' },
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'endDate',
            title: 'End Date',
            type: 'date',
            options: { dateFormat: 'YYYY-MM' },
            hidden: ({ document }): boolean => !!document?.isCurrent,
        }),
        defineField({
            name: 'isCurrent',
            title: 'Ongoing',
            type: 'boolean',
            initialValue: false,
        }),
        defineField({
            name: 'description',
            title: 'Description',
            type: 'array',
            of: [{ type: 'block' }],
        }),
        defineField({
            name: 'technologies',
            title: 'Technologies Used',
            type: 'array',
            of: [{ type: 'string' }],
            options: { layout: 'tags' },
            validation: (rule) => rule.custom(stackRule).warning(),
        }),
    ],
    orderings: [
        {
            title: 'Start Date, Newest First',
            name: 'startDateDesc',
            by: [
                { field: 'startDate', direction: 'desc' }
            ]
        }
    ],
    preview: {
        select: {
            title: 'role',
            subtitle: 'company',
            media: 'logo'
        }
    }
})