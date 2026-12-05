import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-md text-center">
      <p className="text-4xl">🍽️</p>
      <p className="mt-2 text-lg font-bold">Page not found</p>
      <Link href="/" className="btn mt-4">Back to MealLoop</Link>
    </div>
  );
}