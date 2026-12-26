export function PageHead({ title, text, image, children }: { title: string; text?: string; image?: string; children?: React.ReactNode }) {
  return (
    <section className="page-head" style={image ? { backgroundImage: `linear-gradient(90deg, rgb(5 13 31 / .92), rgb(5 13 31 / .45)), url(${image})` } : undefined}>
      <div className="wrap">
        <h1>{title}</h1>
        {text && <p>{text}</p>}
        {children}
      </div>
    </section>
  )
}
