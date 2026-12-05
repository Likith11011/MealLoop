import Link from "next/link";
import { allCredits } from "@/lib/images";

export default function Credits() {
  const rows = allCredits();
  return (
    <div className="space-y-4">
      <h1 className="h1">Photo credits</h1>
      <p className="muted">Food photos are from Wikimedia Commons under open licences (CC BY, CC BY-SA, CC0 or public domain). Photos are illustrative and are not photos of the fictional demo restaurants' actual dishes.</p>
      {rows.length ? (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-muted"><th className="py-1">Meal</th><th>Author</th><th>Licence</th><th>Source</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-line align-top">
                  <td className="py-2 pr-2 font-semibold">{r.name}</td>
                  <td className="pr-2">{r.credit}</td>
                  <td className="pr-2 whitespace-nowrap">{r.license}</td>
                  <td><a className="text-brand-dark underline" href={r.page} target="_blank" rel="noopener noreferrer">{r.title}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="card text-center"><p className="font-bold">No photos downloaded yet</p><p className="muted">Run npm run images to fetch them.</p></div>}
      <Link href="/" className="btn-ghost">Back to home</Link>
    </div>
  );
}