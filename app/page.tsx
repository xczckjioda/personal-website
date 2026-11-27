import Link from 'next/link'

const skills = [
  { title: 'Agent & RAG', items: ['LangGraph', 'MCP', 'Tool Calling', 'RAG', 'Query Rewrite', 'RRF', 'Cross-Encoder', 'Ragas'] },
  { title: 'AI Engineering', items: ['Python', 'FastAPI', 'Pydantic', 'MySQL', 'Async Tasks', 'State Machine', 'Unit Tests'] },
  { title: 'Model & Embodied AI', items: ['PyTorch', 'LLM Inference', 'Streaming ASR/TTS', 'MuJoCo', 'Computer Vision', 'GeoTIFF'] },
]

const experiences = [
  { time: '2026.09 — 至今', company: '浙江灵盾智能科技', role: '算法实习生', description: '面向无人机正射影像的多时相变化检测：将 AnyChange 与 Qwen 组合为两阶段流程，在 MetaX C500 完成推理，输出可追溯的结构化目标、变化类型与置信度结果。' },
  { time: '2026.07 — 2026.09', company: '第四范式', role: '具身 AI Agent 开发实习生', description: '为 PhanthyMotus 接入 G1、T800、M20Pro 等具身设备 MCP 工具；处理异步任务 ID、回调、IMU 姿态与安全状态，沉淀 20+ 工具，约 10 项能力合并至上游。' },
  { time: '2026.04 — 2026.07', company: '米果智能科技', role: 'Agent 实习生', description: '优化家庭语音机器人流式 TTS 与打断链路：首句时延降低 28%，ASR 覆盖率达 96%+；结合记忆与问答链路，使记忆问答准确率由 45% 提升至 67%。' },
  { time: '2026.02 — 2026.04', company: 'Architecture Matrix', role: '开发实习生', description: '整合任务清单、Codex 与 GitHub 数据，构建人机协作效能评估；基于 H3 的地理空间检索将远程召回提升 38%。' },
]

const projects = [
  { title: '多智能体面试系统', tag: 'LangGraph · FastAPI · RAG', description: '拆分企业研究、岗位匹配、简历解析与模拟面试模块；通过查询改写、召回/重排和引用溯源提升回答可靠性，并使用 Ragas 与人工复核评估效果。', href: '/recruitflow', action: '查看 RecruitFlow 案例 →' },
  { title: '脑机接口智能机械臂交互', tag: 'Embodied AI · VLA · MuJoCo', description: '作为项目负责人，与浙江大学协作探索“脑电意图—Agent—VLA 规划—机械臂”的闭环；以状态机和置信度门控保障仿真与实机交互安全。' },
  { title: '时序遥感变化检测', tag: 'AnyChange · Qwen · Vision', description: '建立多时相正射影像分析工作流，从候选变化区域到语言模型复核，产出可被业务方读取的目标、变化与置信度信息。' },
]

function SectionTitle({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return <div className="mb-8"><p className="mb-2 text-sm font-medium tracking-[0.18em] text-blue-600 uppercase dark:text-blue-400">{eyebrow}</p><h2 className="text-2xl font-semibold tracking-tight text-neutral-900 md:text-3xl dark:text-white">{title}</h2>{children}</div>
}

export default function Page() {
  return (
    <section className="pb-10">
      <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-cyan-50 px-6 py-12 md:px-10 md:py-16 dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-950 dark:to-slate-900">
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-blue-300/30 blur-3xl dark:bg-blue-700/20" />
        <div className="relative max-w-3xl">
          <p className="mb-4 text-sm font-medium tracking-[0.2em] text-blue-700 uppercase dark:text-blue-300">AI Agent · RAG · Embodied Intelligence</p>
          <h1 className="text-4xl font-semibold tracking-tight text-neutral-950 md:text-6xl dark:text-white">程嘉沐</h1>
          <p className="mt-4 text-lg text-neutral-700 md:text-xl dark:text-neutral-300">悉尼大学计算机科学硕士生 · 2027 届</p>
          <p className="mt-6 max-w-2xl leading-7 text-neutral-600 dark:text-neutral-400">专注于将大模型能力落进真实业务：从 Agent 工作流与 RAG 评估，到语音机器人、具身设备控制和视觉分析。我习惯把模糊需求拆成可验证、可迭代的工程系统。</p>
          <div className="mt-8 flex flex-wrap gap-3"><a href="mailto:3386799661@qq.com" className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-white dark:text-black dark:hover:bg-blue-100">联系我</a><a href="#projects" className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-800 transition-colors hover:border-blue-400 hover:text-blue-700 dark:border-neutral-700 dark:text-neutral-200">查看项目</a></div>
        </div>
      </div>

      <div className="grid gap-4 py-12 md:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800"><p className="text-3xl font-semibold">5+</p><p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">AI / Agent 工程项目与实习</p></div>
        <div className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800"><p className="text-3xl font-semibold">20+</p><p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">具身设备 MCP 工具沉淀</p></div>
        <div className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800"><p className="text-3xl font-semibold">38%</p><p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">地理空间检索远程召回提升</p></div>
      </div>

      <div className="border-t border-neutral-200 py-12 dark:border-neutral-800">
        <SectionTitle eyebrow="Profile" title="我在做什么"><p className="mt-3 max-w-3xl leading-7 text-neutral-600 dark:text-neutral-400">目标方向为大模型应用开发与 Agent 工程。除了模型能力，更关注任务编排、工具调用、评测闭环与交付稳定性。</p></SectionTitle>
        <div className="grid gap-4 md:grid-cols-3">{skills.map((group) => <div key={group.title} className="rounded-2xl bg-neutral-50 p-5 dark:bg-neutral-900"><h3 className="font-medium">{group.title}</h3><div className="mt-4 flex flex-wrap gap-2">{group.items.map((item) => <span key={item} className="rounded-md bg-white px-2.5 py-1 text-xs text-neutral-700 ring-1 ring-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-700">{item}</span>)}</div></div>)}</div>
      </div>

      <div id="projects" className="border-t border-neutral-200 py-12 dark:border-neutral-800">
        <SectionTitle eyebrow="Selected Work" title="项目实践" />
        <div className="grid gap-5 md:grid-cols-3">{projects.map((project) => <article key={project.title} className="flex min-h-64 flex-col rounded-2xl border border-neutral-200 p-6 transition-transform hover:-translate-y-1 dark:border-neutral-800"><p className="text-xs font-medium text-blue-600 dark:text-blue-400">{project.tag}</p><h3 className="mt-3 text-xl font-semibold">{project.title}</h3><p className="mt-3 flex-1 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{project.description}</p>{project.href && <Link href={project.href} className="mt-5 text-sm font-medium text-blue-700 hover:underline dark:text-blue-400">{project.action}</Link>}</article>)}</div>
      </div>

      <div className="border-t border-neutral-200 py-12 dark:border-neutral-800">
        <SectionTitle eyebrow="Experience" title="实习经历" />
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">{experiences.map((item) => <article key={item.company} className="grid gap-3 py-6 md:grid-cols-[170px_1fr]"><p className="text-sm text-neutral-500 dark:text-neutral-500">{item.time}</p><div><h3 className="font-medium text-neutral-900 dark:text-white">{item.company} <span className="font-normal text-neutral-500">· {item.role}</span></h3><p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{item.description}</p></div></article>)}</div>
      </div>

      <div className="border-t border-neutral-200 py-12 dark:border-neutral-800">
        <SectionTitle eyebrow="Education" title="教育背景" />
        <div className="grid gap-4 md:grid-cols-2"><div className="rounded-2xl bg-neutral-50 p-6 dark:bg-neutral-900"><p className="text-sm text-neutral-500">2025.02 — 2027.06</p><h3 className="mt-2 font-medium">悉尼大学 · 计算机科学与技术硕士</h3><p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">GPA 3.5 / 4.0，专业前 5%；课程覆盖深度学习、大语言模型与智能体系统。</p></div><div className="rounded-2xl bg-neutral-50 p-6 dark:bg-neutral-900"><p className="text-sm text-neutral-500">2020.09 — 2024.06</p><h3 className="mt-2 font-medium">杭州电子科技大学 · 电气工程及其自动化学士</h3><p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">GPA 3.2，专业前 20%；获优秀学生干部、奖学金等荣誉。</p></div></div>
      </div>

      <div className="rounded-3xl bg-neutral-900 px-7 py-10 text-white md:px-10"><p className="text-sm tracking-[0.18em] text-blue-300 uppercase">Let&apos;s build</p><h2 className="mt-3 text-2xl font-semibold md:text-3xl">如果你正在做 Agent 或 AI 产品，欢迎交流。</h2><a href="mailto:3386799661@qq.com" className="mt-6 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-blue-100">3386799661@qq.com</a></div>
    </section>
  )
}
