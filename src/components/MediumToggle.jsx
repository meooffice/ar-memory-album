import { useT } from '../lib/i18n.jsx'

// TM = Telugu medium, EM = English medium. Changes the app language and the summary language.
export default function MediumToggle({ variant = 'light' }) {
  const { t, lang, setLang } = useT()
  const dark = variant === 'dark'
  return (
    <div className={`flex rounded-full p-0.5 ${dark ? 'bg-white/15' : 'bg-rose-soft'}`} role="group" aria-label={t('medium')}>
      {[['te', 'TM', 'mediumTm'], ['en', 'EM', 'mediumEm']].map(([code, label, key]) => (
        <button key={code} onClick={() => setLang(code)} aria-pressed={lang === code} title={t(key)} aria-label={t(key)}
          className={`rounded-full px-3 py-1 text-sm font-medium ${lang === code ? 'bg-rose text-white' : dark ? 'text-white' : 'text-ink'}`}>
          {label}
        </button>
      ))}
    </div>
  )
}
