'use client'

import { useMemo, useState } from 'react'

type Analysis = {
  messageType: string
  confidence: string
  hardEvidence: string[]
  softEvidence: string[]
  gaps: string[]
  advantages: string[]
  weaknesses: string[]
  decision: string
  suggestion: string
}

const demoAnalysis: Analysis = {
  messageType: '建议推进，待确认',
  confidence: '0.86',
  hardEvidence: ['具备 2 段 AI 产品相关实习经历', '有 RAG 项目与 Python 原型开发经历', '学历与岗位基本要求匹配'],
  softEvidence: ['两位面试官认可表达与用户洞察', '能够基于追问调整方案，协作意愿较好'],
  gaps: ['建议通过作业继续验证复杂问题拆解与优先级判断'],
  advantages: ['简历硬性条件与岗位要求匹配', '面评中表达、用户洞察获得正向反馈'],
  weaknesses: ['复杂问题拆解尚未有足够的面评证据'],
  decision: '建议推进至作业阶段，由 HR 核对证据后确认。',
  suggestion: '由 HR 确认通过后进入作业阶段，并自动创建 48 小时提交节点。',
}

type SpeechRecognitionEvent = {
  results: { length: number; [index: number]: { 0: { transcript: string } } }
}

type SpeechRecognitionLike = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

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
  hardMetrics: { label: string; value: string; match: boolean }[]
  rejected?: boolean
}

type Review = {
  id: number
  interviewer: string
  dimension: string
  score: number
  recommendation: '推荐推进' | '待讨论' | '不推荐'
  evidence: string
  time: string
}

const stageNames = ['简历入库', '群筛选', '群面', '作业', '专业面', 'CEO 面']

const initialCandidates: Candidate[] = [
  { id: 1, name: '李明远', role: 'AI 产品经理实习生', source: '企业微信', stage: 2, updated: '今天 14:20', score: 86, tags: ['表达清晰', '用户洞察'], note: '群面表现稳定，建议通过作业继续验证问题拆解能力。', hardMetrics: [{ label: '学历', value: '计算机相关本科', match: true }, { label: '相关经历', value: '2 段 AI 产品实习', match: true }, { label: '技术能力', value: 'Python / RAG 项目', match: true }, { label: '到岗', value: '可实习 4 个月', match: true }] },
  { id: 2, name: '陈思雨', role: '算法工程师实习生', source: '招聘官网', stage: 3, updated: '今天 11:08', score: 91, tags: ['RAG', '工程实践'], note: '作业已发送，等待候选人于 48 小时内提交。', hardMetrics: [{ label: '学历', value: '计算机硕士在读', match: true }, { label: '相关经历', value: 'LLM 工程项目', match: true }, { label: '技术能力', value: 'Python / PyTorch', match: true }, { label: '到岗', value: '可实习 6 个月', match: true }] },
  { id: 3, name: '周予安', role: 'AI 产品经理实习生', source: '企业微信群', stage: 1, updated: '今天 10:35', score: 78, tags: ['B 端经验', '待群筛'], note: '已完成简历解析，等待群内筛选结论。', hardMetrics: [{ label: '学历', value: '经管本科', match: true }, { label: '相关经历', value: 'B 端产品项目', match: true }, { label: '技术能力', value: 'SQL / 原型工具', match: false }, { label: '到岗', value: '可实习 3 个月', match: true }] },
  { id: 4, name: '许嘉禾', role: '后端开发实习生', source: '内推', stage: 4, updated: '昨天 17:40', score: 88, tags: ['FastAPI', '系统设计'], note: '专业面已排期，等待面试官完成评价。', hardMetrics: [{ label: '学历', value: '计算机本科', match: true }, { label: '相关经历', value: '后端开发实习', match: true }, { label: '技术能力', value: 'FastAPI / MySQL', match: true }, { label: '到岗', value: '可实习 6 个月', match: true }] },
  { id: 5, name: '王子航', role: 'AI 产品经理实习生', source: '招聘官网', stage: 2, updated: '昨天 15:20', score: 62, tags: ['转岗', '暂缓'], note: '本轮不推进，已保留人才库标签。', hardMetrics: [{ label: '学历', value: '设计本科', match: true }, { label: '相关经历', value: '产品项目经历', match: false }, { label: '技术能力', value: '原型工具', match: true }, { label: '到岗', value: '可实习 2 个月', match: false }], rejected: true },
]

const initialReviews: Record<number, Review[]> = {
  1: [
    { id: 1, interviewer: '张宁 · 产品负责人', dimension: '用户洞察', score: 4, recommendation: '推荐推进', evidence: '能将校园场景拆为用户、触点和验证假设，回答有结构。', time: '今天 14:12' },
    { id: 2, interviewer: '陈舒 · HRBP', dimension: '表达协作', score: 4, recommendation: '推荐推进', evidence: '表达清晰，能接住追问；复杂问题拆解仍需通过作业验证。', time: '今天 14:18' },
  ],
  2: [{ id: 3, interviewer: '王晨 · 算法负责人', dimension: '工程能力', score: 5, recommendation: '推荐推进', evidence: 'RAG 评估思路完整，能说明重排和离线指标选择。', time: '昨天 15:42' }],
  3: [],
  4: [{ id: 4, interviewer: '刘骁 · 技术负责人', dimension: '问题拆解', score: 4, recommendation: '推荐推进', evidence: '可独立说明接口设计和异常处理方案。', time: '周一 10:28' }],
  5: [{ id: 5, interviewer: '张宁 · 产品负责人', dimension: '岗位匹配', score: 2, recommendation: '不推荐', evidence: '项目经验与岗位当前方向匹配度不足。', time: '昨天 15:05' }],
}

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
  const [reviews, setReviews] = useState<Record<number, Review[]>>(initialReviews)
  const [reviewer, setReviewer] = useState('HR 面试官')
  const [dimension, setDimension] = useState('问题拆解')
  const [reviewScore, setReviewScore] = useState('4')
  const [recommendation, setRecommendation] = useState<Review['recommendation']>('推荐推进')
  const [reviewEvidence, setReviewEvidence] = useState('')
  const [remarks, setRemarks] = useState<Record<number, string>>({ 1: '建议作业重点观察：复杂问题拆解、优先级取舍和跨团队协作。' })
  const [showRemarkWindow, setShowRemarkWindow] = useState(false)
  const [isListening, setIsListening] = useState(false)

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
      hardMetrics: [{ label: '学历', value: '计算机相关本科', match: true }, { label: '相关经历', value: '智能产品项目', match: true }, { label: '技术能力', value: 'Python / SQL', match: true }, { label: '到岗', value: '可实习 3 个月', match: true }],
    }
    setCandidates((items) => [candidate, ...items])
    setSelectedId(candidate.id)
    setHasNewCandidate(true)
    setNewCount((value) => value + 1)
    setPendingCount((value) => value + 1)
    notify('已自动建档并同步到总表：林书言待进入群筛选。')
  }

  const submitReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!reviewEvidence.trim()) {
      notify('请先填写至少一条可追溯的面评证据。')
      return
    }
    const review: Review = {
      id: Date.now(),
      interviewer: reviewer.trim() || '匿名面试官',
      dimension,
      score: Number(reviewScore),
      recommendation,
      evidence: reviewEvidence.trim(),
      time: '刚刚',
    }
    setReviews((items) => ({ ...items, [selectedCandidate.id]: [review, ...(items[selectedCandidate.id] ?? [])] }))
    setReviewEvidence('')
    setAnalysis(null)
    notify(`已保存 ${selectedCandidate.name} 的面评，AI 建议可重新生成。`)
  }

  const startVoiceInput = () => {
    const voiceWindow = window as typeof window & { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor }
    const Recognition = voiceWindow.SpeechRecognition ?? voiceWindow.webkitSpeechRecognition
    if (!Recognition) {
      notify('当前浏览器不支持语音转文字，请使用 Chrome 或 Edge，或改为手动输入。')
      return
    }
    const recognition = new Recognition()
    recognition.lang = 'zh-CN'
    recognition.interimResults = false
    recognition.continuous = false
    recognition.onresult = (event) => {
      let transcript = ''
      for (let index = 0; index < event.results.length; index += 1) transcript += event.results[index][0].transcript
      setReviewEvidence((value) => `${value}${value ? ' ' : ''}${transcript}`)
    }
    recognition.onerror = () => notify('语音识别未完成，请检查麦克风权限后重试。')
    recognition.onend = () => setIsListening(false)
    setIsListening(true)
    recognition.start()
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
        setAnalysis({
          ...demoAnalysis,
          hardEvidence: selectedCandidate.hardMetrics.map((item) => `${item.label}：${item.value}${item.match ? '（匹配）' : '（待核验）'}`),
          softEvidence: (reviews[selectedCandidate.id] ?? []).map((item) => `${item.dimension} ${item.score}/5：${item.evidence}`),
          gaps: selectedCandidate.hardMetrics.filter((item) => !item.match).map((item) => `${item.label}「${item.value}」与岗位要求存在差距，建议人工核验`).concat((reviews[selectedCandidate.id] ?? []).some((item) => item.score < 3) ? ['存在低分面评，建议先组织面试官校准结论'] : ['建议通过下一阶段继续验证实际交付能力']),
          advantages: selectedCandidate.hardMetrics.filter((item) => item.match).slice(0, 2).map((item) => `${item.label}符合要求：${item.value}`).concat((reviews[selectedCandidate.id] ?? []).filter((item) => item.score >= 4).slice(0, 2).map((item) => `${item.dimension}获得 ${item.score}/5 正向面评`)),
          weaknesses: selectedCandidate.hardMetrics.filter((item) => !item.match).map((item) => `${item.label}仍需核验`).concat((reviews[selectedCandidate.id] ?? []).filter((item) => item.score < 3).map((item) => `${item.dimension}面评偏弱`)).concat((reviews[selectedCandidate.id] ?? []).length === 0 ? ['暂无面评，软性能力证据不足'] : []),
          decision: selectedCandidate.rejected ? '建议本轮不推进，保留人才库并补充未来岗位标签。' : selectedCandidate.score >= 80 ? '建议推进，需由 HR 根据证据完成最终确认。' : '建议补充核验后再决定是否推进。',
        })
        setIsAnalyzing(false)
      }, 500)
      return
    }

    try {
      const prompt = [
        '你是招聘协作助手。根据以下材料只返回 JSON。',
        '字段为 messageType、confidence、hardEvidence、softEvidence、gaps、advantages、weaknesses、decision、suggestion。',
        '不得替代 HR 做录用决定。',
        `岗位：${selectedCandidate.role}。`,
        `候选人：${selectedCandidate.name}。简历硬性指标：${selectedCandidate.hardMetrics.map((item) => `${item.label}:${item.value}(${item.match ? '匹配' : '待核验'})`).join('；')}。`,
        `面评软性指标：${(reviews[selectedCandidate.id] ?? []).map((item) => `${item.dimension}${item.score}/5，${item.recommendation}，证据：${item.evidence}`).join('；') || '暂无面评'}。`,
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
        hardEvidence: parsed.hardEvidence ?? demoAnalysis.hardEvidence,
        softEvidence: parsed.softEvidence ?? demoAnalysis.softEvidence,
        gaps: parsed.gaps ?? demoAnalysis.gaps,
        advantages: parsed.advantages ?? demoAnalysis.advantages,
        weaknesses: parsed.weaknesses ?? demoAnalysis.weaknesses,
        decision: parsed.decision ?? demoAnalysis.decision,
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
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead className="border-y border-gray-100 bg-gray-50 text-xs text-gray-500 dark:border-gray-700 dark:bg-gray-900">
                  <tr>
                    <th className="px-3 py-2 font-medium">候选人</th>
                    <th className="px-3 py-2 font-medium">投递岗位</th>
                    <th className="px-3 py-2 font-medium">当前阶段</th>
                    <th className="px-3 py-2 font-medium">AI 关注度</th>
                    <th className="px-3 py-2 font-medium">人才评价 / 备注</th>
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
                      <td className="px-3 py-3"><button onClick={(event) => { event.stopPropagation(); setSelectedId(candidate.id); setShowRemarkWindow(true) }} className="rounded-md border border-blue-200 px-2.5 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 dark:border-blue-900 dark:text-blue-300">查看 / 编辑</button></td>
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

          <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-white">面评中心</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">面评必须包含评分和可追溯的行为证据，供 AI 归纳软性指标。</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-200">{(reviews[selectedCandidate.id] ?? []).length} 条面评</span>
            </div>

            <div className="mt-5 space-y-3">
              {(reviews[selectedCandidate.id] ?? []).length === 0 ? (
                <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-900">暂无面评。录入后将成为 AI 的“软性指标”依据。</p>
              ) : (reviews[selectedCandidate.id] ?? []).map((review) => (
                <div key={review.id} className="rounded-lg border border-gray-100 p-4 dark:border-gray-700">
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-gray-900 dark:text-white">{review.interviewer} <span className="font-normal text-gray-500">· {review.dimension}</span></p><div className="flex items-center gap-2"><span className="text-sm font-semibold text-blue-700 dark:text-blue-300">{review.score}/5</span><span className={review.recommendation === '推荐推进' ? 'rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700' : review.recommendation === '不推荐' ? 'rounded-full bg-rose-100 px-2 py-1 text-xs font-medium text-rose-700' : 'rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700'}>{review.recommendation}</span></div></div>
                  <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">“{review.evidence}”</p><p className="mt-2 text-xs text-gray-400">{review.time}</p>
                </div>
              ))}
            </div>

            <form onSubmit={submitReview} className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4 dark:border-blue-900 dark:bg-blue-950/20">
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100">录入面评</h3>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <input value={reviewer} onChange={(event) => setReviewer(event.target.value)} aria-label="面试官" placeholder="面试官姓名 / 角色" className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-900" />
                <select value={dimension} onChange={(event) => setDimension(event.target.value)} aria-label="评价维度" className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-900"><option>问题拆解</option><option>沟通表达</option><option>用户洞察</option><option>协作意识</option><option>学习敏捷度</option><option>工程能力</option></select>
                <select value={reviewScore} onChange={(event) => setReviewScore(event.target.value)} aria-label="评分" className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-900"><option value="5">5 / 5</option><option value="4">4 / 5</option><option value="3">3 / 5</option><option value="2">2 / 5</option><option value="1">1 / 5</option></select>
                <select value={recommendation} onChange={(event) => setRecommendation(event.target.value as Review['recommendation'])} aria-label="面评结论" className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-900"><option>推荐推进</option><option>待讨论</option><option>不推荐</option></select>
              </div>
              <textarea value={reviewEvidence} onChange={(event) => setReviewEvidence(event.target.value)} placeholder="写下具体行为、回答或事实依据（必填），例如：追问后能够重新拆解方案，并明确优先级判断。" className="mt-2 min-h-24 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm leading-6 outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-900" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><button type="button" onClick={startVoiceInput} disabled={isListening} className="rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-blue-800 dark:bg-gray-900 dark:text-blue-300">{isListening ? '● 正在听写…' : '🎙 语音输入'}</button><p className="text-xs text-blue-800/70 dark:text-blue-200/70">语音仅在浏览器本地识别后写入输入框。</p></div><button type="submit" className="shrink-0 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700">保存面评</button></div>
            </form>
          </article>
        </div>

        <aside className="rounded-xl border border-violet-200 bg-violet-50 p-5 shadow-sm dark:border-violet-900 dark:bg-violet-950/30">
          <h2 className="font-semibold text-violet-900 dark:text-violet-100">✦ AI 反馈解读</h2>
          <p className="mt-2 text-sm text-violet-800/80 dark:text-violet-200/80">
            硬性指标只从简历解析；软性指标只从面评提炼。两类证据不混用，避免把主观评价伪装成履历事实。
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
          <div className="mt-4 grid gap-3">
            <div className="rounded-lg border border-violet-200 bg-white/80 p-3 dark:border-violet-900 dark:bg-violet-950/20">
              <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-violet-300">硬性指标 · 简历提取</p>
              <ul className="mt-2 space-y-1.5 text-xs leading-5 text-gray-700 dark:text-gray-200">{selectedCandidate.hardMetrics.map((item) => <li key={item.label} className="flex gap-2"><span className={item.match ? 'text-green-600' : 'text-amber-600'}>{item.match ? '✓' : '!'}</span><span><b>{item.label}</b>：{item.value}</span></li>)}</ul>
            </div>
            <div className="rounded-lg border border-violet-200 bg-white/80 p-3 dark:border-violet-900 dark:bg-violet-950/20">
              <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-violet-300">软性指标 · 面评提取</p>
              {(reviews[selectedCandidate.id] ?? []).length > 0 ? <ul className="mt-2 space-y-1.5 text-xs leading-5 text-gray-700 dark:text-gray-200">{(reviews[selectedCandidate.id] ?? []).map((item) => <li key={item.id}><b>{item.dimension}</b> {item.score}/5 · {item.recommendation}</li>)}</ul> : <p className="mt-2 text-xs leading-5 text-gray-500">暂无面评，AI 会明确提示“证据不足”，不会擅自判断软性能力。</p>}
            </div>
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
              <div className="mt-4 rounded-lg border border-violet-200 bg-white/80 p-3 dark:border-violet-900 dark:bg-violet-950/30"><h3 className="font-semibold text-violet-900 dark:text-violet-100">决策建议</h3><p className="mt-1 leading-6">{analysis.decision}</p></div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-lg bg-green-50 p-3 dark:bg-green-950/30"><h3 className="font-semibold text-green-800 dark:text-green-200">优势</h3><ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5">{analysis.advantages.map((item) => <li key={item}>{item}</li>)}</ul></div><div className="rounded-lg bg-amber-50 p-3 dark:bg-amber-950/30"><h3 className="font-semibold text-amber-800 dark:text-amber-200">劣势 / 待补证据</h3><ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5">{analysis.weaknesses.length ? analysis.weaknesses.map((item) => <li key={item}>{item}</li>) : <li>暂未发现明确劣势，仍需人工确认。</li>}</ul></div></div>
              <h3 className="mt-4 font-semibold">硬性指标结论（简历）</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5">{analysis.hardEvidence.map((item) => <li key={item}>{item}</li>)}</ul>
              <h3 className="mt-4 font-semibold">软性指标结论（面评）</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5">{analysis.softEvidence.length ? analysis.softEvidence.map((item) => <li key={item}>{item}</li>) : <li>暂无有效面评，暂不评价软性能力。</li>}</ul>
              <h3 className="mt-4 font-semibold">待核验 / 风险项</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5">{analysis.gaps.map((item) => <li key={item}>{item}</li>)}</ul>
              <h3 className="mt-4 font-semibold">建议动作</h3>
              <p className="mt-1">{analysis.suggestion}</p>
            </div>
          )}
          <p className="mt-5 border-t border-violet-200 pt-3 text-xs text-violet-800/70 dark:text-violet-200/70">
            AI 只提供带依据的建议，阶段结论必须由 HR 或面试官确认。
          </p>
        </aside>
      </div>
      {showRemarkWindow && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-label="人才评价与备注">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900">
            <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold tracking-wide text-blue-600">TALENT REVIEW</p><h2 className="mt-1 text-xl font-semibold">{selectedCandidate.name} · 人才评价 / 备注</h2><p className="mt-1 text-sm text-gray-500">独立维护 HR 备注、人才库标签和后续跟进建议。</p></div><button onClick={() => setShowRemarkWindow(false)} className="rounded-lg px-2 py-1 text-xl text-gray-500 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="关闭窗口">×</button></div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-950/30"><p className="text-xs text-blue-700 dark:text-blue-300">AI 关注度</p><p className="mt-1 text-xl font-semibold">{selectedCandidate.score} / 100</p></div><div className="rounded-lg bg-violet-50 p-3 dark:bg-violet-950/30"><p className="text-xs text-violet-700 dark:text-violet-300">当前阶段</p><p className="mt-1 font-semibold">{selectedCandidate.rejected ? '本轮不推进' : stageNames[selectedCandidate.stage]}</p></div><div className="rounded-lg bg-green-50 p-3 dark:bg-green-950/30"><p className="text-xs text-green-700 dark:text-green-300">面评数量</p><p className="mt-1 text-xl font-semibold">{(reviews[selectedCandidate.id] ?? []).length}</p></div></div>
            <div className="mt-5"><h3 className="font-semibold">人才评价摘要</h3><p className="mt-2 rounded-lg bg-gray-50 p-3 text-sm leading-6 text-gray-600 dark:bg-gray-800 dark:text-gray-300">{selectedCandidate.note}</p></div>
            <label className="mt-5 block text-sm font-semibold" htmlFor="talent-remarks">HR 备注 / 后续动作</label>
            <textarea id="talent-remarks" value={remarks[selectedCandidate.id] ?? ''} onChange={(event) => setRemarks((items) => ({ ...items, [selectedCandidate.id]: event.target.value }))} placeholder="例如：下轮重点追问……；适合纳入哪类人才池……" className="mt-2 min-h-32 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm leading-6 outline-none focus:border-blue-500 dark:border-gray-600 dark:bg-gray-950" />
            <div className="mt-5 flex justify-end gap-3"><button onClick={() => setShowRemarkWindow(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 dark:border-gray-600 dark:text-gray-200">取消</button><button onClick={() => { setShowRemarkWindow(false); notify(`已保存 ${selectedCandidate.name} 的人才评价与备注。`) }} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">保存备注</button></div>
          </div>
        </div>
      )}
      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-50 w-[min(92vw,560px)] -translate-x-1/2 rounded-xl bg-gray-900 px-4 py-3 text-center text-sm text-white shadow-xl">
          {toast}
        </div>
      )}
    </section>
  )
}
