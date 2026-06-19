import {useNavigate} from 'react-router-dom'

const closures = [
    {
        id: '1',
        title: 'Baustelle Josefsplatz',
        type: 'Baustelle',
        period: '21.05.2026 - 12.06.2026',
        status: 'Aktiv',
    },
    {
        id: '2',
        title: 'Bauernmarkt Hauptplatz',
        type: 'Markt',
        period: 'Jeden Samstag, 07:00 - 13:00',
        status: 'Wiederkehrend',
    },
    {
        id: '3',
        title: 'Fronleichnamsprozession',
        type: 'Umzug / Prozession',
        period: '04.06.2026, 09:00 - 12:00',
        status: 'Geplant',
    },
]

export function ClosuresPage() {

    const navigate = useNavigate()

    return (
        <section className='grid gap-6'>
            <div className='flex flex-col gap-5 md:flex-row md:items-center md:justify-between'>
                <div>
                    <p className='mb-1 text-sm font-bold uppercase tracking-[0.08em] text-pavio-muted'>
                        Verwaltung
                    </p>
                    <h1 className='text-4xl font-black tracking-[-0.04em] text-pavio-text'>
                        Sperren
                    </h1>
                </div>

                <button
                    className='rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover'
                    type='button'
                    onClick={() => navigate('/sperren/neu')}
                >
                    Neue Sperre
                </button>
            </div>

            <section
                className='overflow-hidden rounded-[18px] border border-pavio-border bg-white shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                <div className='overflow-x-auto'>
                    <table className='w-full border-collapse text-left'>
                        <thead>
                        <tr className='border-b border-pavio-border'>
                            <th className='px-4 py-4 text-xs font-black uppercase tracking-[0.06em] text-pavio-muted'>Titel</th>
                            <th className='px-4 py-4 text-xs font-black uppercase tracking-[0.06em] text-pavio-muted'>Typ</th>
                            <th className='px-4 py-4 text-xs font-black uppercase tracking-[0.06em] text-pavio-muted'>Zeitraum</th>
                            <th className='px-4 py-4 text-xs font-black uppercase tracking-[0.06em] text-pavio-muted'>Status</th>
                        </tr>
                        </thead>
                        <tbody>
                        {closures.map((closure) => (
                            <tr className='border-b border-pavio-border last:border-b-0 hover:bg-[#fbfafc]'
                                key={closure.id}>
                                <td className='px-4 py-4 font-semibold text-pavio-text'>{closure.title}</td>
                                <td className='px-4 py-4 text-[#5d5669]'>{closure.type}</td>
                                <td className='px-4 py-4 text-[#5d5669]'>{closure.period}</td>
                                <td className='px-4 py-4'>
                                    <span
                                        className='inline-flex rounded-full bg-pavio-primary/10 px-3 py-1 text-sm font-black text-pavio-primary'>
                                        {closure.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </section>
    )
}