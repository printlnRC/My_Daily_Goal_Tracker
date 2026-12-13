import type { GradeSheetEntry } from '../types/gradeSheet.types';

type GradeSheetGetProps = {
	entries: GradeSheetEntry[];
	loading: boolean;
};

export default function GradeSheetGet({ entries, loading }: GradeSheetGetProps) {
	if (loading) {
		return (
			<div className="flex min-h-40 items-center justify-center" role="status" aria-label="Chargement des notes">
				<span className="loading loading-spinner loading-lg text-primary" />
			</div>
		);
	}

	return (
		<section className="flex flex-col gap-4">
			<h2 className="text-xl font-bold text-primary">Mes notes</h2>

			{entries.length === 0 ? (
				<p className="py-8 text-center text-base-content/60">Aucune note enregistrée.</p>
			) : (
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{entries.map((entry) => (
						<article
							key={entry.id}
							className="flex min-h-40 flex-col rounded-md border border-base-300 bg-base-100 p-4 shadow-sm"
						>
							<h3 className="break-words font-bold">{entry.name}</h3>
							<p className="mt-2 flex-1 whitespace-pre-wrap break-words text-sm text-base-content/80">
								{entry.text}
							</p>
							<time
								dateTime={entry.createdAt}
								className="mt-4 text-xs text-base-content/60"
							>
								{new Date(entry.createdAt).toLocaleDateString('fr-FR')}
							</time>
						</article>
					))}
				</div>
			)}
		</section>
	);
}
