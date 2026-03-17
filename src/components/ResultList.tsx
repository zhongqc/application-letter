import { useState } from 'react';
import type { ParsedResult } from '../types';
import { copyToClipboard } from '../utils/excelParser';
import './ResultList.css';

interface ResultListProps {
  results: ParsedResult[];
}

export default function ResultList({ results }: ResultListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [allCopied, setAllCopied] = useState(false);

  const handleCopySingle = async (id: string, text: string) => {
    await copyToClipboard(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyAll = async () => {
    const allText = results.map(r => r.generated).join('\n');
    await copyToClipboard(allText);
    setAllCopied(true);
    setTimeout(() => setAllCopied(false), 2000);
  };

  if (results.length === 0) {
    return null;
  }

  return (
    <div className="result-list">
      <div className="result-header">
        <h2>解析结果 ({results.length} 条)</h2>
        <button
          className="copy-all-button"
          onClick={handleCopyAll}
        >
          {allCopied ? (
            <>
              <svg className="icon" viewBox="0 0 24 24" fill="none">
                <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              已复制全部
            </>
          ) : (
            <>
              <svg className="icon" viewBox="0 0 24 24" fill="none">
                <path d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15M9 5C9 6.10457 9.89543 7 11 7H13C14.1046 7 15 6.10457 15 5M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              复制全部
            </>
          )}
        </button>
      </div>

      <div className="results">
        {results.map((result) => (
          <div key={result.id} className="result-card">
            <div className="result-data">
              <table className="data-table">
                <tbody>
                  <tr>
                    <th>主体名称</th>
                    <td>{result.original.主体名称}</td>
                  </tr>
                  <tr>
                    <th>债券代码</th>
                    <td>{result.original.债券代码}</td>
                  </tr>
                  <tr>
                    <th>债券简称</th>
                    <td>{result.original.债券简称}</td>
                  </tr>
                  <tr>
                    <th>申购金额</th>
                    <td>{result.original.申购金额}</td>
                  </tr>
                  <tr>
                    <th>期限</th>
                    <td>{result.original.期限}</td>
                  </tr>
                  {result.original.有无担保 && result.original.有无担保 !== '0' && (
                    <tr>
                      <th>担保人</th>
                      <td>{result.original.有无担保}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="result-generated">
              <div className="generated-text">{result.generated}</div>
              <button
                className={`copy-button ${copiedId === result.id ? 'copied' : ''}`}
                onClick={() => handleCopySingle(result.id, result.generated)}
              >
                {copiedId === result.id ? (
                  <>
                    <svg className="icon" viewBox="0 0 24 24" fill="none">
                      <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    已复制
                  </>
                ) : (
                  <>
                    <svg className="icon" viewBox="0 0 24 24" fill="none">
                      <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2"/>
                      <path d="M5 15H4C3.46957 15 2.96086 14.7893 2.58579 14.4142C2.21071 14.0391 2 13.5304 2 13V4C2 3.46957 2.21071 2.96086 2.58579 2.58579C2.96086 2.21071 3.46957 2 4 2H13C13.5304 2 14.0391 2.21071 14.4142 2.58579C14.7893 2.96086 15 3.46957 15 4V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    复制
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
