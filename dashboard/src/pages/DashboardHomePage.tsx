import {useNavigate} from 'react-router-dom'

const DashboardHomePage = () => {

    const navigate = useNavigate()

    return (
        <section className='grid gap-6'>
            <div className='flex flex-col gap-5 md:flex-row md:items-center md:justify-between'>
                <div>
                    <p className='mb-1 text-sm font-bold uppercase tracking-[0.08em] text-pavio-muted'>
                        Gemeinde Baden
                    </p>
                    <h1 className='text-4xl font-black tracking-[-0.04em] text-pavio-text'>
                        Übersicht
                    </h1>
                </div>

                <button
                    className='rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover'
                    type='button'
                    onClick={() => navigate('/sperren/neu')}
                >
                    Neue Sperre eintragen
                </button>
            </div>

            <div className='grid gap-5 sm:grid-cols-2 xl:grid-cols-4'>
                <article
                    className='grid gap-2 rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                    <span className='text-sm font-bold text-pavio-muted'>Aktive Sperren</span>
                    <strong className='text-4xl leading-none text-pavio-primary'>8</strong>
                </article>

                <article
                    className='grid gap-2 rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                    <span className='text-sm font-bold text-pavio-muted'>Geplante Sperren</span>
                    <strong className='text-4xl leading-none text-pavio-primary'>14</strong>
                </article>

                <article
                    className='grid gap-2 rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                    <span className='text-sm font-bold text-pavio-muted'>Events diese Woche</span>
                    <strong className='text-4xl leading-none text-pavio-primary'>3</strong>
                </article>

                <article
                    className='grid gap-2 rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                    <span className='text-sm font-bold text-pavio-muted'>Offene Hinweise</span>
                    <strong className='text-4xl leading-none text-pavio-primary'>2</strong>
                </article>
            </div>

            <section
                className='rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                <h2 className='mb-2 text-2xl font-bold text-pavio-text'>
                    Aktuelle Einträge
                </h2>
                <p className='text-pavio-muted'>
                    Hier erscheinen später die neuesten Baustellen, Märkte, Umzüge und Sperren.
                </p>
            </section>
        </section>
    )
}

export default DashboardHomePage