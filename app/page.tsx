'use client'

import { useState } from 'react'

const content = {
  en: {
    hero: {
      name: 'Jiamu Cheng',
      title: 'Master of Computer Science student at the University of Sydney',
      focus: 'Agent Development / RAG / AI Engineering'
    },
    about: {
      title: 'About Me',
      text: 'I am a passionate computer science student specializing in AI engineering and agent development. With a strong foundation in machine learning and software engineering, I focus on building intelligent systems that can understand and interact with the world.'
    },
    skills: {
      title: 'Skills',
      list: ['Python', 'JavaScript/TypeScript', 'React', 'Node.js', 'Machine Learning', 'RAG Systems', 'Agent Development']
    },
    projects: {
      title: 'Projects',
      items: [
        { name: 'Document QA Assistant', description: 'An AI-powered assistant for answering questions from documents using RAG technology.' },
        { name: 'Job Application Agent', description: 'An automated agent that helps with job applications and resume optimization.' },
        { name: 'Embodied AI / Agent Workflow Project', description: 'A project exploring embodied AI agents and workflow automation.' }
      ]
    },
    resume: {
      title: 'Resume',
      button: 'Download Resume'
    },
    contact: {
      title: 'Contact',
      github: 'GitHub: placeholder',
      email: 'Email: placeholder',
      wechat: 'WeChat: placeholder'
    }
  },
  zh: {
    hero: {
      name: '程嘉沐',
      title: '悉尼大学计算机科学硕士生',
      focus: '智能代理开发 / RAG / AI 工程'
    },
    about: {
      title: '关于我',
      text: '我是一名充满热情的计算机科学学生，专注于AI工程和智能代理开发。我在机器学习和软件工程方面有着扎实的基础，致力于构建能够理解和与世界互动的智能系统。'
    },
    skills: {
      title: '技能',
      list: ['Python', 'JavaScript/TypeScript', 'React', 'Node.js', '机器学习', 'RAG系统', '智能代理开发']
    },
    projects: {
      title: '项目',
      items: [
        { name: '文档问答助手', description: '使用RAG技术为文档提供AI驱动的问答助手。' },
        { name: '求职申请代理', description: '自动化代理，帮助求职申请和简历优化。' },
        { name: '具身AI / 代理工作流项目', description: '探索具身AI代理和工作流自动化的项目。' }
      ]
    },
    resume: {
      title: '简历',
      button: '下载简历'
    },
    contact: {
      title: '联系方式',
      github: 'GitHub: placeholder',
      email: '邮箱: placeholder',
      wechat: '微信: placeholder'
    }
  }
}

export default function Page() {
  const [lang, setLang] = useState<'en' | 'zh'>('zh')

  const t = content[lang]

  return (
    <section className="px-4 md:px-8 lg:px-12">
      {/* Language Switch */}
      <div className="flex justify-end mb-8">
        <button
          onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          {lang === 'zh' ? 'EN' : '中文'}
        </button>
      </div>

      {/* Hero */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 rounded-xl p-8 md:p-12 mb-12">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div className="lg:w-2/3">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-gray-900 dark:text-white">{t.hero.name}</h1>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-2">{t.hero.title}</p>
            <p className="text-base md:text-lg text-gray-500 dark:text-gray-400">{t.hero.focus}</p>
          </div>
          <div className="lg:w-1/3 mt-8 lg:mt-0 flex justify-center">
            {/* Placeholder for profile image */}
            <div className="w-32 h-32 md:w-40 md:h-40 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
              <span className="text-gray-500 dark:text-gray-400">Photo</span>
            </div>
          </div>
        </div>
      </div>

      {/* About Me */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 mb-12 shadow-sm">
        <h2 className="text-2xl md:text-3xl font-semibold mb-6 text-gray-900 dark:text-white">{t.about.title}</h2>
        <p className="text-gray-700 dark:text-gray-300 text-base md:text-lg leading-relaxed">{t.about.text}</p>
      </div>

      {/* Skills */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 mb-12 shadow-sm">
        <h2 className="text-2xl md:text-3xl font-semibold mb-6 text-gray-900 dark:text-white">{t.skills.title}</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {t.skills.list.map((skill, index) => (
            <div key={index} className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-center">
              <span className="text-blue-800 dark:text-blue-200 font-medium">{skill}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Projects */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 mb-12 shadow-sm">
        <h2 className="text-2xl md:text-3xl font-semibold mb-6 text-gray-900 dark:text-white">{t.projects.title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {t.projects.items.map((project, index) => (
            <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow">
              <h3 className="text-lg md:text-xl font-semibold mb-3 text-gray-900 dark:text-white">{project.name}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base">{project.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Resume */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 mb-12 shadow-sm text-center">
        <h2 className="text-2xl md:text-3xl font-semibold mb-6 text-gray-900 dark:text-white">{t.resume.title}</h2>
        <a
          href="/resume.pdf"
          className="inline-block px-8 py-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-lg font-medium"
        >
          {t.resume.button}
        </a>
      </div>

      {/* Contact */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 mb-12 shadow-sm">
        <h2 className="text-2xl md:text-3xl font-semibold mb-6 text-gray-900 dark:text-white">{t.contact.title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-gray-700 dark:text-gray-300 font-medium">{t.contact.github}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-700 dark:text-gray-300 font-medium">{t.contact.email}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-700 dark:text-gray-300 font-medium">{t.contact.wechat}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
