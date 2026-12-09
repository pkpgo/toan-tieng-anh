import { useEffect, useMemo, useRef, useState } from 'react'
import vocabulary from './vocabulary.json'
import './App.css'
import './vocab.css'

const STORE = 'grade-8-math-english-progress-v1'
const getSaved = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {} } catch { return {} } }
const icons = { quiz: '✳', random: '◉', list: '▤' }

function App() {
  const [page, setPage] = useState('home')
  const [query, setQuery] = useState('')
  const [progress, setProgress] = useState(getSaved)
  const [current, setCurrent] = useState(() => vocabulary[Math.floor(Math.random() * vocabulary.length)])
  const [quiz, setQuiz] = useState(null)
  const [feedback, setFeedback] = useState('')
  const pageRef = useRef(page)

  useEffect(() => { pageRef.current = page }, [page])

  useEffect(() => {
    const keepAppOpen = () => window.history.pushState({ grade8Vocabulary: true }, '', window.location.href)
    keepAppOpen()
    const handleBack = () => {
      if (pageRef.current !== 'home') setPage('home')
      keepAppOpen()
    }
    window.addEventListener('popstate', handleBack)
    return () => window.removeEventListener('popstate', handleBack)
  }, [])

  const mastered = Object.values(progress).filter(x => x.streak >= 3).length
  const filtered = useMemo(() => vocabulary.filter(word => `${word.term} ${word.meaning} ${word.category} ${word.pronunciation} ${word.example}`.toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi'))), [query])

  function saveAnswer(word, correct) {
    const next = { ...progress }
    const old = next[word.id] || { streak: 0, correct: 0, seen: 0 }
    next[word.id] = { streak: correct ? old.streak + 1 : 0, correct: old.correct + Number(correct), seen: old.seen + 1, last: correct }
    localStorage.setItem(STORE, JSON.stringify(next))
    setProgress(next)
  }

  function nextQuiz() {
    const word = vocabulary[Math.floor(Math.random() * vocabulary.length)]
    const wrong = [...new Set(vocabulary.filter(item => item.id !== word.id && item.meaning !== word.meaning).map(item => item.meaning))].sort(() => Math.random() - .5).slice(0, 3)
    const options = [word.meaning, ...wrong].sort(() => Math.random() - .5)
    setQuiz({ word, options }); setFeedback('')
  }

  function answer(option) {
    if (!quiz || feedback) return
    const correct = option === quiz.word.meaning
    saveAnswer(quiz.word, correct)
    setFeedback(correct ? 'Chính xác! Trả lời đúng từ này 3 lần liên tiếp để nắm vững.' : `Chưa đúng. “${quiz.word.term}” nghĩa là ${quiz.word.meaning}.`)
  }

  function open(section) { setPage(section); setFeedback(''); if (section === 'quiz') nextQuiz() }

  return <div className="app-shell">
    <header className="topbar"><button className="brand" onClick={() => setPage('home')}><span className="brand-mark">∑</span><span>TOÁN ENGLISH <small>TOÁN TIẾNG ANH LỚP 8</small></span></button><div className="top-meta"><span className="online-dot"/> 60+ từ vựng Toán 8</div><button className="avatar" aria-label="Tiến độ học tập">8</button></header>
    {page === 'home' && <main className="home page-wrap">
      <div className="hero-row"><div><div className="eyebrow"><span/> KHÔNG GIAN HỌC TẬP CỦA BẠN</div><h1>Học Toán bằng tiếng Anh,<br/><em>tự tin qua từng từ.</em></h1><p className="hero-copy">Ghi nhớ từ vựng, hiểu đề bài và theo dõi tiến độ học Toán tiếng Anh lớp 8.</p><button className="primary-btn" onClick={() => open('quiz')}>Bắt đầu học <span>↗</span></button></div><div className="hero-art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><span className="big-char">x²</span><span className="art-caption">MATH · ENGLISH · GRADE 8</span><span className="spark spark-one">＋</span><span className="spark spark-two">÷</span></div></div>
      <section className="progress-card"><div className="progress-icon">✦</div><div className="progress-info"><div className="eyebrow">TIẾN ĐỘ CỦA BẠN</div><strong>{mastered} <small>/ {vocabulary.length} từ vựng nắm vững</small></strong><div className="progress-track"><i style={{width:`${mastered / vocabulary.length * 100}%`}}/></div></div><div className="progress-percent">{Math.round(mastered / vocabulary.length * 100)}<small>%</small></div></section>
      <div className="section-heading"><div><div className="eyebrow">CHỌN CÁCH HỌC</div><h2>Hôm nay bạn muốn gì?</h2></div><span className="tiny-count">3 PHƯƠNG THỨC</span></div>
      <section className="module-grid">
        <button className="module-card quiz-card" onClick={() => open('quiz')}><div className="module-icon">{icons.quiz}</div><span className="module-tag">LUYỆN TẬP</span><h3>Trắc nghiệm</h3><p>Ôn từ vựng Toán 8 và xem bạn nhớ được bao nhiêu.</p><span className="card-arrow">↗</span><div className="card-foot">CHỌN NGHĨA ĐÚNG <span>→</span></div></button>
        <button className="module-card random-card" onClick={() => open('random')}><div className="module-icon">{icons.random}</div><span className="module-tag">KHÁM PHÁ</span><h3>Học ngẫu nhiên</h3><p>Học nhanh một từ, cách phát âm và ví dụ trong Toán.</p><span className="card-arrow">↗</span><div className="card-foot">TỪ VỰNG MỖI NGÀY <span>→</span></div></button>
        <button className="module-card list-card" onClick={() => open('list')}><div className="module-icon">{icons.list}</div><span className="module-tag">TRA CỨU</span><h3>Danh sách từ</h3><p>Tìm từ tiếng Anh, nghĩa tiếng Việt hoặc chủ đề Toán.</p><span className="card-arrow">↗</span><div className="card-foot">TÌM KIẾM TỪ VỰNG <span>→</span></div></button>
      </section>
      <footer className="home-footer"><span>✳</span> TỪ VỰNG TOÁN TIẾNG ANH LỚP 8 <span className="footer-right">TIẾN ĐỘ ĐƯỢC LƯU TRÊN THIẾT BỊ</span></footer>
    </main>}

    {page !== 'home' && <main className="page-wrap subpage"><button className="back-link" onClick={() => setPage('home')}>← Về trang chủ</button>
      {page === 'quiz' && <><div className="section-top"><div><div className="eyebrow">LUYỆN TẬP · TRẮC NGHIỆM</div><h1>Thử sức một chút nhé.</h1><p>Chọn nghĩa tiếng Việt phù hợp với từ vựng Toán học.</p></div><div className="score-pill">✦ {mastered} <small>từ đã nắm vững</small></div></div>{quiz && <section className="quiz-panel"><div className="quiz-count">TỪ {String(quiz.word.id).padStart(2,'0')} · {quiz.word.category.toUpperCase()} <span>CHỌN NGHĨA ĐÚNG</span></div><div className="quiz-char quiz-term">{quiz.word.term}</div><div className="quiz-prompt">{quiz.word.pronunciation}</div><div className="option-grid">{quiz.options.map((option,i)=><button className="option-btn" key={`${option}-${i}`} onClick={() => answer(option)} disabled={Boolean(feedback)}><span>{String.fromCharCode(65+i)}</span>{option}</button>)}</div>{feedback && <div className={`feedback ${feedback.startsWith('Chính xác') ? 'good' : 'bad'}`}>{feedback}<button onClick={nextQuiz}>Câu tiếp theo →</button></div>}<p className="quiz-note">Trả lời đúng một từ 3 lần liên tiếp để đánh dấu từ đó đã nắm vững.</p></section>}<div className="history-row"><span>KẾT QUẢ ĐƯỢC LƯU TỰ ĐỘNG</span><span>{Object.values(progress).reduce((n,x)=>n+x.seen,0)} lượt trả lời</span></div></>}
      {page === 'random' && <><div className="section-top"><div><div className="eyebrow">KHÁM PHÁ · HỌC NGẪU NHIÊN</div><h1>Thêm một từ vào vốn Toán.</h1><p>Học từ, nghĩa tiếng Việt và cách dùng trong câu.</p></div><button className="primary-btn" onClick={() => setCurrent(vocabulary[Math.floor(Math.random()*vocabulary.length)])}>Từ ngẫu nhiên ↻</button></div><section className="study-card"><div className="study-char study-word">{current.term}</div><div className="study-detail"><div className="eyebrow">{current.category.toUpperCase()} · TỪ {String(current.id).padStart(2,'0')}</div><h2>{current.meaning}</h2><p className="pinyin">{current.pronunciation}</p><div className="meaning-box"><span>VÍ DỤ TRONG TOÁN</span><strong>{current.example}</strong></div><div className="study-nav"><button onClick={() => setCurrent(vocabulary[(current.id+vocabulary.length-2)%vocabulary.length])}>← Từ trước</button><button onClick={() => setCurrent(vocabulary[current.id%vocabulary.length])}>Từ tiếp theo →</button></div></div></section></>}
      {page === 'list' && <><div className="section-top"><div><div className="eyebrow">THƯ VIỆN · TRA CỨU</div><h1>Từ vựng Toán tiếng Anh.</h1><p>Tìm từ theo chủ đề, nghĩa hoặc ví dụ sử dụng.</p></div><div className="score-pill">{vocabulary.length} <small>từ vựng</small></div></div><label className="search-box"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tìm từ tiếng Anh, nghĩa tiếng Việt, chủ đề..."/><kbd>/</kbd></label><div className="list-meta">HIỂN THỊ {filtered.length} / {vocabulary.length} TỪ <span>TOÁN TIẾNG ANH LỚP 8</span></div><div className="radical-list">{filtered.map(word=><button className="radical-row vocab-row" key={word.id} onClick={()=>{setCurrent(word);setPage('random')}}><span className="row-char">{word.term.slice(0,1)}</span><span className="row-name"><strong>{word.term}</strong><small>{word.pronunciation}</small></span><span className="row-meaning">{word.meaning}</span><span className="row-strokes">{word.category}</span><span className="row-arrow">↗</span></button>)}</div></>}
    </main>}
  </div>
}

export default App
