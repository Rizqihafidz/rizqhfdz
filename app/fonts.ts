import { Grenze, Grenze_Gotisch } from 'next/font/google'

// The public pages' typefaces, shared by the (home) layout and the site-wide 404 page.
export const grenze = Grenze({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-grenze',
})

export const gotisch = Grenze_Gotisch({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-gotisch',
})
