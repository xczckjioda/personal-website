'use client'

import { useMemo, useState } from 'react'

type Analysis = {
  messageType: string
  confidence: string
  evidence: string[]
  suggestion: string
}

const demoAnalysis: Analysis = {
  messageType: '建议推进，待确认',
  confidence: '0.86',
  evidence: [
    '两位面试官认可候选人的表达与用户洞察',
    '建议通过作业继续验证问题拆解能力',
  ],
  suggestion: '由 HR 确认通过后进入作业阶段，并自动创建 48 小时提交节点。',
}

type Candidate = {
  id: number
  name: string
  role: string
  source: string
  stage: number
  updated: string
  score: number
  tags: string[]
  note: string
  rejected?: boolean
}

const stageNames = ['简历入库', '群筛选', '群面', '作业', '专业面', 'CEO 面']

const initialCandidates: Candidate[] = [
  { id: 1, name: '李明远', role: 'AI 产品经理实习生', source: '企业微信', stage: 2, updated: '今天 14:20', score: 86, tags: ['表达清晰', '用户洞察'], note: '群面表现稳定，建议通过作业继续验证问题拆解能力。' },
  { id: 2, name: '陈思雨', role: '算法工程师实习生', source: '招聘官网', stage: 3, updated: '今天 11:08', score: 91, tags: ['RAG', '工程实践'], note: '作业已发送，等待候选人于 48 小时内提交。' },
  { id: 3, name: '周予安', role: 'AI 产品经理实习生', source: '企业微信群', stage: 1, updated: '今天 10:35', score: 78, tags: ['B 端经验', '待群筛'], note: '已完成简历解析，等待群内筛选结论。' },
  { id: 4, name: '许嘉禾', role: '后端开发实习生', source: '内推', stage: 4, updated: '昨天 17:40', score: 88, tags: ['FastAPI', '系统设计'], note: '专业面已排期，等待面试官完成评价。' },
  { id: 5, name: '王子航', role: 'AI 产品经理实习生', source: '招聘官网', stage: 2, updated: '昨天 15:20', score: 62, tags: ['转岗', '暂缓'], note: '本轮不推进，已保留人才库标签。', rejected: true },
]

export default function RecruitFlowPage() {
  const [newCount, setNewCount] = useState(28)
  const [pendingCount, setPendingCount] = useState(6)
  const [assignmentCount, setAssignmentCount] = useState(3)
  const [hasNewCandidate, setHasNewCandidate] = useState(false)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showModelInput, setShowModelInput] = useState(false)
  const [modelKey, setModelKey] = useState('')
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates)
  const [selectedId, setSelectedId] = useState(1)
  const [query, setQuery] = useState('')
  const [stageFilter, setStageFilter] = useState('全部阶段')
  const [toast, setToast] = useState('')

  const selectedCandidate = candidates.find((candidate) => candidate.id === selectedId) ?? candidates[0]
  const filteredCandidates = useMemo(
    () => candidates.filter((candidate) => {
      const matchesQuery = `${candidate.name}${candidate.role}${candidate.source}`.toLowerCase().includes(query.toLowerCase())
      const matchesStage = stageFilter === '全部阶段' || (stageFilter === '本轮不推进' ? candidate.rejected : stageNames[candidate.stage] === stageFilter)
      return matchesQuery && matchesStage
    }),
    [candidates, query, stageFilter],
  )

  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 3200)
  }

  const receiveResume = () => {
    if (hasNewCandidate) return
    const candidate: Candidate = {
      id: 6,
      name: '林书言',
      role: 'AI 产品经理实习生',
      source: '企业微信',
      stage: 0,
      updated: '刚刚',
      score: 82,
      tags: ['自动解析', '待群筛'],
      note: '系统已从简历中提取基础信息，等待 HR 核验并进入群筛选。',
    }
    setCandidates((items) => [candidate, ...items])
    setSelectedId(candidate.id)
    setHasNewCandidate(true)
    setNewCount((value) => value + 1)
    setPendingCount((value) => value + 1)
    notify('已自动建档并同步到总表：林书言待进入群筛选。')
  }

  const rejectCandidate = () => {
    if (selectedCandidate.rejected) return
    setCandidates((items) => items.map((candidate) => candidate.id === selectedCandidate.id ? { ...candidate, rejected: true, updated: '刚刚', note: 'HR 已确认本轮不推进；候选人记录保留在人才库。' } : candidate))
    setPendingCount((value) => Math.max(0, value - 1))
    notify(`已标记 ${selectedCandidate.name} 为本轮不推进，记录仍保留在人才库。`)
  }

  const advanceCandidate = () => {
    if (selectedCandidate.rejected || selectedCandidate.stage >= stageNames.length - 1) return
    const nextStage = selectedCandidate.stage + 1
    setCandidates((items) => items.map((candidate) => candidate.id === selectedCandidate.id ? { ...candidate, stage: nextStage, updated: '刚刚', note: `HR 已确认推进至「${stageNames[nextStage]}」，相关待办已同步。` } : candidate))
    if (nextStage === 3) setAssignmentCount((value) => value + 1)
    notify(`已将 ${selectedCandidate.name} 推进至「${stageNames[nextStage]}」。`)
  }

  const runAnalysis = async () => {
    setIsAnalyzing(true)

    if (!modelKey.trim()) {
      window.setTimeout(() => {
        setAnalysis(demoAnalysis)
        setIsAnalyzing(false)
      }, 500)
      return
    }

    try {
      const prompt = [
        '你是招聘协作助手。根据以下材料只返回 JSON。',
        '字段为 messageType、confidence、evidence、suggestion。',
        '不得替代 HR 做录用决定。',
        `岗位：${selectedCandidate.role}。`,
        `候选人：${selectedCandidate.name}。档案摘要：${selectedCandidate.note}`,
      ].join('\n')

      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': modelKey.trim(),
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.2,
            },
          }),
        },
      )

      if (!response.ok) throw new Error('模型请求失败')

      const payload = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[]
      }
      const text =
        payload.candidates?.[0]?.content?.parts
          ?.map((part) => part.text ?? '')
          .join('') ?? ''
      const parsed = JSON.parse(
        text.replace(/^```json\s*|\s*```$/g, ''),
      ) as Partial<Analysis>

      setAnalysis({
        messageType: parsed.messageType ?? '待人工确认',
        confidence: parsed.confidence ?? '未提供',
        evidence: parsed.evidence ?? [],
        suggestion: parsed.suggestion ?? '请由 HR 核对反馈后再决定。',
      })
    } catch {
      setAnalysis(demoAnalysis)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <section className="px-4 md:px-8 lg:px-12">
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-blue-600">
            2026 CAMPUS RECRUITING
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white md:text-4xl">
            招流 RecruitFlow
          </h1>
          <p className="mt-2 max-w-2xl text-gray-600 dark:text-gray-300">
            自动建档、实时看板和 AI 反馈解读的校招招聘协作 Demo。
          </p>
        </div>
        <button
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={hasNewCandidate}
          onClick={receiveResume}
        >
          {hasNewCandidate ? '已模拟收到简历' : '＋ 模拟收到简历'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['本周新增', newCount],
          ['待处理', pendingCount],
          ['群面通过率', '42%'],
          ['作业待提交', assignmentCount],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
            <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="space-y-5">
          <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-white">候选人总表</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  点击候选人查看详情；支持搜索和按流程阶段筛选
                </p>
              </div>
              <span
                className={
                  selectedCandidate.stage === 3 && !selectedCandidate.rejected
                    ? 'rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700'
                    : 'rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700'
                }
              >
                {selectedCandidate.stage === 3 && !selectedCandidate.rejected ? '作业待提交' : '待处理'}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索姓名、岗位或来源"
                className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-900"
              />
              <select
                value={stageFilter}
                onChange={(event) => setStageFilter(event.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-900"
              >
                <option>全部阶段</option>
                {stageNames.map((stage) => <option key={stage}>{stage}</option>)}
                <option>本轮不推进</option>
              </select>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[650px] border-collapse text-left text-sm">
                <thead className="border-y border-gray-100 bg-gray-50 text-xs text-gray-500 dark:border-gray-700 dark:bg-gray-900">
                  <tr>
                    <th className="px-3 py-2 font-medium">候选人</th>
                    <th className="px-3 py-2 font-medium">投递岗位</th>
                    <th className="px-3 py-2 font-medium">当前阶段</th>
                    <th className="px-3 py-2 font-medium">AI 关注度</th>
                    <th className="px-3 py-2 font-medium">更新时间</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700 dark:text-gray-200">
                  {filteredCandidates.map((candidate) => (
                    <tr
                      key={candidate.id}
                      onClick={() => { setSelectedId(candidate.id); setAnalysis(null) }}
                      className={`cursor-pointer border-b border-gray-100 transition-colors hover:bg-blue-50 dark:border-gray-700 dark:hover:bg-blue-950/20 ${selectedCandidate.id === candidate.id ? 'bg-blue-50 dark:bg-blue-950/20' : ''}`}
                    >
                      <td className="px-3 py-3"><p className="font-semibold">{candidate.name}</p><p className="mt-1 text-xs text-gray-500">{candidate.tags.map((tag) => `#${tag}`).join(' ')}</p></td>
                      <td className="px-3 py-3"><p>{candidate.role}</p><p className="mt-1 text-xs text-gray-500">{candidate.source}</p></td>
                      <td className="px-3 py-3"><span className={candidate.rejected ? 'rounded-full bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-700' : 'rounded-full bg-violet-100 px-2 py-1 text-xs font-semibold text-violet-700'}>{candidate.rejected ? '本轮不推进' : stageNames[candidate.stage]}</span></td>
                      <td className="px-3 py-3 font-semibold text-blue-700 dark:text-blue-300">{candidate.score}<span className="font-normal text-gray-400"> / 100</span></td>
                      <td className="px-3 py-3 text-gray-500">{candidate.updated}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredCandidates.length === 0 && <p className="p-8 text-center text-sm text-gray-500">没有匹配的候选人，换个关键词试试。</p>}
            </div>
          </article>

          <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-gray-500">候选人详情</p>
                <h2 className="mt-1 font-semibold text-gray-900 dark:text-white">{selectedCandidate.name} · 招聘流程</h2>
                <p className="mt-1 text-sm text-gray-500">{selectedCandidate.role} · {selectedCandidate.source}</p>
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">AI {selectedCandidate.score}</span>
            </div>
            <p className="mt-4 rounded-lg bg-gray-50 px-3 py-2 text-sm leading-6 text-gray-600 dark:bg-gray-900 dark:text-gray-300">{selectedCandidate.note}</p>
            <div className="mt-6 grid grid-cols-6 gap-1 text-center text-xs text-gray-400">
              {stageNames.map(
                (stage, index) => {
                  const complete = !selectedCandidate.rejected && index < selectedCandidate.stage
                  const active = !selectedCandidate.rejected && index === selectedCandidate.stage
                  return (
                    <div key={stage} className={active || complete ? 'text-blue-600' : ''}>
                      <span
                        className={
                          complete
                            ? 'mx-auto mb-2 grid h-6 w-6 place-items-center rounded-full bg-green-500 text-white'
                            : active
                              ? 'mx-auto mb-2 grid h-6 w-6 place-items-center rounded-full bg-blue-600 text-white ring-4 ring-blue-100'
                              : 'mx-auto mb-2 grid h-6 w-6 place-items-center rounded-full bg-gray-200 text-white'
                        }
                      >
                        {complete ? '✓' : index + 1}
                      </span>
                      {stage}
                    </div>
                  )
                },
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={selectedCandidate.rejected || selectedCandidate.stage >= stageNames.length - 1}
                onClick={advanceCandidate}
              >
                {selectedCandidate.stage >= stageNames.length - 1 ? '已到流程末端' : `推进至${stageNames[selectedCandidate.stage + 1]}`}
              </button>
              <button
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                disabled={selectedCandidate.rejected}
                onClick={() => notify(`已生成 ${selectedCandidate.name} 的阶段提醒草稿，等待 HR 确认发送。`)}
              >
                生成提醒
              </button>
              <button
                className="rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-900 dark:bg-gray-800 dark:text-rose-300"
                disabled={selectedCandidate.rejected}
                onClick={rejectCandidate}
              >
                本轮不推进
              </button>
            </div>
            {selectedCandidate.stage === 3 && !selectedCandidate.rejected && (
              <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950/40 dark:text-green-300">
                ✓ 已写入作业阶段，并创建确认后 48 小时的提交节点。
              </p>
            )}
          </article>
        </div>

        <aside className="rounded-xl border border-violet-200 bg-violet-50 p-5 shadow-sm dark:border-violet-900 dark:bg-violet-950/30">
          <h2 className="font-semibold text-violet-900 dark:text-violet-100">✦ AI 反馈解读</h2>
          <p className="mt-2 text-sm text-violet-800/80 dark:text-violet-200/80">
            从群面消息中区分正式结论和讨论意见，提炼证据并给出下一步建议。
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className="rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-800 disabled:opacity-60"
              disabled={isAnalyzing}
              onClick={runAnalysis}
            >
              {isAnalyzing ? '正在分析…' : analysis ? '重新生成 AI 建议' : '生成 AI 建议'}
            </button>
            <button
              className="rounded-lg border border-violet-300 bg-white px-4 py-2.5 text-sm font-semibold text-violet-800"
              onClick={() => setShowModelInput((value) => !value)}
            >
              设置 Gemini Key
            </button>
          </div>
          {showModelInput && (
            <div className="mt-3 rounded-lg border border-violet-200 bg-white p-3">
              <label className="text-xs font-semibold text-gray-700" htmlFor="gemini-key">
                可选的实时模型调用
              </label>
              <input
                id="gemini-key"
                value={modelKey}
                onChange={(event) => setModelKey(event.target.value)}
                type="password"
                placeholder="粘贴 Gemini API Key"
                className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-violet-500"
              />
              <p className="mt-2 text-xs text-gray-500">
                不填 Key 时展示可重复的演示结果。生产环境应由服务端保存密钥。
              </p>
            </div>
          )}
          {analysis && (
            <div className="mt-4 border-t border-violet-200 pt-4 text-sm text-gray-700 dark:text-gray-200">
              <p>
                <span className="rounded-full bg-violet-100 px-2 py-1 text-xs font-semibold text-violet-700">{analysis.messageType}</span>
                <span className="ml-1 text-xs text-gray-500">置信度 {analysis.confidence}</span>
              </p>
              <h3 className="mt-4 font-semibold">归纳依据</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {analysis.evidence.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <h3 className="mt-4 font-semibold">建议动作</h3>
              <p className="mt-1">{analysis.suggestion}</p>
            </div>
          )}
          <p className="mt-5 border-t border-violet-200 pt-3 text-xs text-violet-800/70 dark:text-violet-200/70">
            AI 只提供带依据的建议，阶段结论必须由 HR 或面试官确认。
          </p>
        </aside>
      </div>
      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-50 w-[min(92vw,560px)] -translate-x-1/2 rounded-xl bg-gray-900 px-4 py-3 text-center text-sm text-white shadow-xl">
          {toast}
        </div>
      )}
    </section>
  )
}
