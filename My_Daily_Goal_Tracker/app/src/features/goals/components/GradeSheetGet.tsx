import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { gradeSheetEntrySchema } from '../schemas/gradeSheet.schemas';
import type { CreateGradeSheetEntry, GradeSheetEntry } from '../types/gradeSheet.types';

type GradeSheetGetProps = {
	entries: GradeSheetEntry[];
	loading: boolean;
	onCreate: (input: CreateGradeSheetEntry) => Promise<GradeSheetEntry>;
	onUpdate: (id: number, input: CreateGradeSheetEntry) => Promise<GradeSheetEntry>;
	onDelete: (id: number) => Promise<void>;
};

export default function GradeSheetGet({ entries, loading, onCreate, onUpdate, onDelete }: GradeSheetGetProps) {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingEntry, setEditingEntry] = useState<GradeSheetEntry | null>(null);
	const [name, setName] = useState('');
	const [text, setText] = useState('');
	const [formError, setFormError] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);

	useEffect(() => {
		if (!isModalOpen) return;

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === 'Escape' && !isSubmitting) setIsModalOpen(false);
		}

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [isModalOpen, isSubmitting]);

	const closeModal = () => {
		if (isSubmitting) return;
		setIsModalOpen(false);
		setEditingEntry(null);
		setName('');
		setText('');
		setFormError('');
	};

	const openCreateModal = () => {
		setEditingEntry(null);
		setName('');
		setText('');
		setFormError('');
		setIsModalOpen(true);
	};

	const openEditModal = (entry: GradeSheetEntry) => {
		setEditingEntry(entry);
		setName(entry.name);
		setText(entry.text);
		setFormError('');
		setIsModalOpen(true);
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const parsed = gradeSheetEntrySchema.safeParse({ name, text });

		if (!parsed.success) {
			setFormError(parsed.error.issues[0]?.message ?? 'Vérifie les champs.');
			return;
		}

		try {
			setIsSubmitting(true);
			if (editingEntry) {
				await onUpdate(editingEntry.id, parsed.data);
				toast.success('Note modifiée.');
			} else {
				await onCreate(parsed.data);
				toast.success('Note ajoutée.');
			}
			setIsModalOpen(false);
			setEditingEntry(null);
			setName('');
			setText('');
		} catch (error) {
			console.error('Erreur lors de l’enregistrement de la note :', error);
			setFormError(error instanceof Error ? error.message : 'Impossible d’enregistrer la note.');
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleDelete = async (entry: GradeSheetEntry) => {
		try {
			await onDelete(entry.id);
			toast.success('Note supprimée.');
		} catch (error) {
			console.error('Erreur lors de la suppression de la note :', error);
			toast.error(error instanceof Error ? error.message : 'Impossible de supprimer la note.');
		}
	};

	if (loading) {
		return (
			<div className="flex min-h-40 items-center justify-center" role="status" aria-label="Chargement des notes">
				<span className="loading loading-spinner loading-lg text-primary" />
			</div>
		);
	}

	return (
		<section className="flex flex-col gap-4">
			<div className="flex items-center justify-between gap-4">
				<h2 className="text-xl font-bold text-primary">Mes notes</h2>
				<button className="btn btn-success btn-sm gap-2" onClick={openCreateModal}>
					<Plus size={16} aria-hidden="true" />
					Add note
				</button>
			</div>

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
							<div className="mt-4 flex flex-wrap items-end justify-between gap-2">
								<time dateTime={entry.createdAt} className="text-xs text-base-content/60">
									{new Date(entry.createdAt).toLocaleDateString('fr-FR')}
								</time>
								<div className="flex items-center gap-1">
									<button
										type="button"
										className="btn btn-ghost btn-xs gap-1"
										aria-label={`Modifier ${entry.name}`}
										title="Modifier"
										onClick={() => openEditModal(entry)}
									>
										<Pencil size={14} aria-hidden="true" />
										Modifier
									</button>
									<button
										type="button"
										className="btn btn-error btn-xs gap-1 red-500 hover:bg-error/90"
										aria-label={`Supprimer ${entry.name}`}
										title="Supprimer"
										onClick={() => void handleDelete(entry)}
									>
										<Trash2 size={14} aria-hidden="true" />
										Supprimer
									</button>
								</div>
							</div>
						</article>
					))}
				</div>
			)}

			{isModalOpen && (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
					role="presentation"
					onMouseDown={(event) => {
						if (event.target === event.currentTarget) closeModal();
					}}
				>
					<div
						className="w-full max-w-lg rounded-lg border border-base-300 bg-base-100 shadow-2xl"
						role="dialog"
						aria-modal="true"
						aria-labelledby="grade-sheet-dialog-title"
					>
						<div className="flex items-center justify-between border-b border-base-300 px-5 py-4">
							<h3 id="grade-sheet-dialog-title" className="text-lg font-bold">
								{editingEntry ? 'Modifier la note' : 'Nouvelle note'}
							</h3>
							<button
								type="button"
								className="btn btn-ghost btn-sm btn-square"
								aria-label="Fermer"
								disabled={isSubmitting}
								onClick={closeModal}
							>
								<X size={18} aria-hidden="true" />
							</button>
						</div>

						<form onSubmit={handleSubmit}>
							<div className="space-y-4 px-5 py-5">
								<label className="form-control w-full">
									<span className="label-text mb-2 font-medium">Titre</span>
									<input
										autoFocus
										className="input input-bordered w-full"
										maxLength={120}
										required
										value={name}
										onChange={(event) => setName(event.target.value)}
										placeholder="Ex. Liste de courses"
										disabled={isSubmitting}
									/>
								</label>
								<label className="form-control w-full">
									<span className="label-text mb-2 font-medium">Contenu</span>
									<textarea
										className="textarea textarea-bordered min-h-36 w-full resize-y"
										maxLength={10000}
										required
										value={text}
										onChange={(event) => setText(event.target.value)}
										placeholder="Écris ce que tu veux garder en mémoire..."
										disabled={isSubmitting}
									/>
								</label>
								{formError && <p className="text-sm text-error" role="alert">{formError}</p>}
							</div>
							<div className="flex justify-end border-t border-base-300 px-5 py-4">
								<button type="submit" className="btn btn-success" disabled={isSubmitting}>
									{isSubmitting ? 'Enregistrement...' : editingEntry ? 'Enregistrer' : 'Add'}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</section>
	);
}
