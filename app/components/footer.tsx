function ArrowIcon() { return <span aria-hidden="true">↗</span> }

export default function Footer() {
  return <footer className="mb-10 border-t border-neutral-200 pt-6 dark:border-neutral-800"><div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-neutral-600 dark:text-neutral-300"><a className="transition-colors hover:text-blue-700 dark:hover:text-blue-300" href="mailto:3386799661@qq.com"><ArrowIcon /> 邮箱</a><a className="transition-colors hover:text-blue-700 dark:hover:text-blue-300" href="/rss"><ArrowIcon /> RSS</a></div><p className="mt-6 text-sm text-neutral-500">© {new Date().getFullYear()} 程嘉沐 · Built with Next.js</p></footer>
}
