import Link from 'next/link'

const navItems = { '/': { name: '首页' }, '/recruitflow': { name: 'RecruitFlow 案例' }, '/blog': { name: '文章' } }

export function Navbar() {
  return <aside className="-ml-[8px] mb-12 tracking-tight"><nav className="flex flex-row items-start px-0 pb-0 md:overflow-auto" id="nav"><div className="flex flex-row flex-wrap pr-10">{Object.entries(navItems).map(([path, { name }]) => <Link key={path} href={path} className="relative m-1 px-2 py-1 text-sm transition-all hover:text-blue-700 dark:hover:text-blue-300">{name}</Link>)}</div></nav></aside>
}
