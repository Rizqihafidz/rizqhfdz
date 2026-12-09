// The Material Symbols icon font, used only by the admin and the login. React places the link in <head>.
// It used to be in the root layout, so every public page also asked Google for it before its first paint.
export default function IconFont() {
  return (
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0"
      precedence="default"
    />
  )
}
