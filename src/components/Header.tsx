"use client";

interface HeaderProps {
  stats: {
    known: number;
    learning: number;
    hard: number;
    total: number;
  };
}

export default function Header({ stats }: HeaderProps) {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-4xl px-4 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Lang<span className="text-blue-600">Scaff</span>
          </h1>
          <p className="text-sm text-gray-500">
            Scaffolded English-Chinese reading
          </p>
        </div>
        {stats.total > 0 && (
          <div className="flex gap-4 text-sm">
            <span className="text-green-600" title="Words marked as known">
              {stats.known} known
            </span>
            <span className="text-amber-600" title="Words you're learning">
              {stats.learning} learning
            </span>
            <span className="text-red-600" title="Words marked as hard">
              {stats.hard} hard
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
