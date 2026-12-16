import type { Rupa } from '#shared/portfolio'

/** What a visitor already chose on the landing page, carried into sign-up and the studio. */
export const useDraft = () => useState<{ name: string, rupa: Rupa }>('draft', () => ({ name: '', rupa: 'cincin' }))
