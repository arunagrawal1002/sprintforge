import { redirect } from 'next/navigation';

// /admin -> /admin/runs by default. PROJECT.md §7.
export default function AdminIndex() {
  redirect('/admin/runs');
}
