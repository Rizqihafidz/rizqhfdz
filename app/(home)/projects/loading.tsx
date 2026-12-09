// Shown while a project page loads from the database.
export default function ProjectsLoading() {
  return (
    <div className="pp-wait" role="status">
      <span className="ring" aria-hidden="true" />
      <p>Opening the project…</p>
    </div>
  )
}
