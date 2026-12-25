export type Role = 'director' | 'teacher' | 'student' | 'parent';
export type Profile = { id: string; full_name: string; role: Role; active: boolean; xp: number };
export type Product = { id: string; name: string; price: number; stock: number };
export type Order = { id: string; student_id: string; price: number; status: string; products: { name: string } | null };
export type Props = { me: Profile; v: number; run: (q: PromiseLike<{ error: { message: string } | null }>) => Promise<void> };
