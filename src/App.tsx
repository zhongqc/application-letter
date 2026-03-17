import { useState, useEffect } from 'react'
import FileUploader from './components/FileUploader'
import ResultList from './components/ResultList'
import { parseExcelFile, copyToClipboard } from './utils/excelParser'
import { loadCreditRatingData } from './utils/ratingLoader'
import type { ParsedResult } from './types'
import './App.css'

function App() {
  const [results, setResults] = useState<ParsedResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [autoCopied, setAutoCopied] = useState(false)
  const [ratingData, setRatingData] = useState<Map<string, string> | null>(null)
  const [isLoadingRating, setIsLoadingRating] = useState(true)

  // 在组件加载时加载信用评级数据
  useEffect(() => {
    const loadRating = async () => {
      try {
        const data = await loadCreditRatingData()
        setRatingData(data)
      } catch (err) {
        console.error('加载信用评级数据失败:', err)
        setError('加载信用评级数据失败，请刷新页面重试')
      } finally {
        setIsLoadingRating(false)
      }
    }
    loadRating()
  }, [])

  const handleFileSelect = async (file: File) => {
    if (!ratingData) {
      setError('信用评级数据尚未加载完成，请稍后重试')
      return
    }

    setIsLoading(true)
    setError(null)
    setResults([])
    setAutoCopied(false)

    try {
      const parsedResults = await parseExcelFile(file, ratingData)
      setResults(parsedResults)

      // 自动复制全部结果
      const allText = parsedResults.map(r => r.generated).join('\n')
      await copyToClipboard(allText)
      setAutoCopied(true)
      setTimeout(() => setAutoCopied(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : '文件解析失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setResults([])
    setError(null)
    setAutoCopied(false)
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Excel 债券信息解析工具</h1>
          <p>上传Excel文件，自动生成债券描述文本</p>
        </header>

        {error && (
          <div className="error-message">
            <svg className="icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {error}
          </div>
        )}

        {isLoadingRating && (
          <div className="loading-message">
            <div className="spinner-small"></div>
            正在加载信用评级数据...
          </div>
        )}

        {results.length === 0 && !isLoadingRating ? (
          <FileUploader onFileSelect={handleFileSelect} isLoading={isLoading} />
        ) : (
          <>
            {autoCopied && (
              <div className="success-message">
                <svg className="icon" viewBox="0 0 24 24" fill="none">
                  <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                已自动复制全部结果到剪贴板！
              </div>
            )}
            <ResultList results={results} />
            <button className="reset-button" onClick={handleReset}>
              <svg className="icon" viewBox="0 0 24 24" fill="none">
                <path d="M16.023 9.348H4.747m0 0L9.47 14.07m-4.723-4.722L4.747 4.623M19.253 14.647L14.53 9.924m4.723 4.723l-4.723 4.722" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              上传新文件
            </button>
          </>
        )}

        <footer className="footer">
          <p>Excel文件需包含以下列：主体名称、债券代码、债券简称、期限（申购金额、有无担保为可选）</p>
          <p style={{marginTop: '8px', fontSize: '12px'}}>注：华鑫评级将自动从信用评级数据库中查找</p>
        </footer>
      </div>
    </div>
  )
}

export default App
