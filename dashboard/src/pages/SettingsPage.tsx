const SettingsPage = () => {

    return (
        <section className='grid gap-6'>
            <div>
                <p className='mb-1 text-sm font-bold uppercase tracking-[0.08em] text-pavio-muted'>
                    Administration
                </p>
                <h1 className='text-4xl font-black tracking-[-0.04em] text-pavio-text'>
                    Einstellungen
                </h1>
            </div>

            <section
                className='rounded-[18px] border border-pavio-border bg-white p-6 shadow-[0_14px_30px_rgba(35,27,50,0.06)]'>
                <form className='grid gap-5'>
                    <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                        Gemeindename
                        <input
                            className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                            defaultValue='Gemeinde Baden'
                        />
                    </label>

                    <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                        Kontakt-E-Mail
                        <input
                            className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                            defaultValue='bauamt@baden.gv.at'
                        />
                    </label>

                    <label className='grid gap-2 text-sm font-semibold text-[#5d5669]'>
                        Zuständige Abteilung
                        <input
                            className='w-full rounded-xl border border-pavio-border bg-[#fbfafc] px-4 py-3 text-pavio-text outline-none transition focus:border-pavio-primary focus:ring-4 focus:ring-pavio-primary/10'
                            defaultValue='Bauamt'
                        />
                    </label>

                    <button
                        className='w-fit rounded-xl bg-pavio-primary px-5 py-3.5 font-bold text-white transition hover:bg-pavio-primary-hover'
                        type='submit'
                    >
                        Speichern
                    </button>
                </form>
            </section>
        </section>
    )
}

export default SettingsPage