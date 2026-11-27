'use client'

import { useState } from 'react'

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

export default function RecruitFlowPage() {
  const [newCount, setNewCount] = useState(28)
  const [pendingCount, setPendingCount] = useState(6)
  const [assignmentCount, setAssignmentCount] = useState(3)
  const [hasNewCandidate, setHasNewCandidate] = useState(false)
  const [approved, setApproved] = useState(false)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showModelInput, setShowModelInput] = useState(false)
  const [modelKey, setModelKey] = useState('')

  const receiveResume = () => {
    if (hasNewCandidate) return
    setHasNewCandidate(true)
    setNewCount((value) => value + 1)
    setPendingCount((value) => value + 1)
  }

  const confirmAssignment = () => {
    if (approved) return
    setApproved(true)
    setAssignmentCount((value) => value + 1)
    setPendingCount((value) => value - 1)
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
        '岗位：AI 产品经理实习生。',
        '群面反馈：表达清楚，有用户洞察。可以考虑发作业。建议用作业继续看问题拆解能力。',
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
                  统一归集投递页、招聘渠道与企业微信转发
                </p>
              </div>
              <span
                className={
                  approved
                    ? 'rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700'
                    : 'rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700'
                }
              >
                {approved ? '作业待提交' : '群面结论待确认'}
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead className="border-y border-gray-100 bg-gray-50 text-xs text-gray-500 dark:border-gray-700 dark:bg-gray-900">
                  <tr>
                    <th className="px-3 py-2 font-medium">候选人</th>
                    <th className="px-3 py-2 font-medium">投递岗位</th>
                    <th className="px-3 py-2 font-medium">当前阶段</th>
                    <th className="px-3 py-2 font-medium">更新时间</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700 dark:text-gray-200">
                  {hasNewCandidate && (
                    <tr className="border-b border-gray-100 dark:border-gray-700">
                      <td className="px-3 py-3 font-semibold">周予安</td>
                      <td className="px-3 py-3">AI 产品经理实习生</td>
                      <td className="px-3 py-3"><span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">待群筛选</span></td>
                      <td className="px-3 py-3">刚刚</td>
                    </tr>
                  )}
                  <tr>
                    <td className="px-3 py-3 font-semibold">李明远</td>
                    <td className="px-3 py-3">AI 产品经理实习生</td>
                    <td className="px-3 py-3"><span className="rounded-full bg-violet-100 px-2 py-1 text-xs font-semibold text-violet-700">{approved ? '作业待提交' : '待确认'}</span></td>
                    <td className="px-3 py-3">今天 14:20</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">李明远 · 招聘流程</h2>
            <div className="mt-6 grid grid-cols-6 gap-1 text-center text-xs text-gray-400">
              {['简历入库', '群筛选', '群面', '作业', '专业面', 'CEO 面'].map(
                (stage, index) => {
                  const complete = index < 2 || (approved && index === 2)
                  const active = (!approved && index === 2) || (approved && index === 3)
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
                disabled={approved}
                onClick={confirmAssignment}
              >
                {approved ? '已推进至作业' : '确认推进到作业'}
              </button>
              <button
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                onClick={() => window.alert('已生成作业提醒草稿，等待 HR 确认发送。')}
              >
                生成作业提醒
              </button>
            </div>
            {approved && (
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
    </section>
  )
}
