// Shared frame for every /clients page: a top bar with links.
import Link from "next/link";

export default function ClientsLayout({ children }: LayoutProps<"/clients">) {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-black">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <nav className="mx-auto flex max-w-4xl items-center gap-6 px-6 py-4 text-sm">
          <Link href="/" className="font-semibold text-black dark:text-zinc-50">
            AI Creative Team
          </Link>
          <Link href="/clients" className="text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50">
            Clients
          </Link>
          <Link href="/account" className="ml-auto text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50">
            Account
          </Link>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
