import { useRef, useState } from 'react';
import './FileUploader.css';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export default function FileUploader({ onFileSelect, isLoading = false }: FileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSelectFile(file);
    }
  };

  const validateAndSelectFile = (file: File) => {
    const validExtensions = ['.xlsx', '.xls'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();

    if (!validExtensions.includes(fileExtension)) {
      alert('请上传Excel文件（.xlsx或.xls格式）');
      return;
    }

    onFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      validateAndSelectFile(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      className={`file-uploader ${isDragging ? 'dragging' : ''} ${isLoading ? 'loading' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={!isLoading ? handleClick : undefined}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        disabled={isLoading}
      />
      <div className="upload-content">
        {isLoading ? (
          <>
            <div className="spinner"></div>
            <p>正在解析文件...</p>
          </>
        ) : (
          <>
            <svg className="upload-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 16.5V9.75M12 9.75L9.75 12M12 9.75L14.25 12M3.75 16.5V19.125C3.75 19.6223 4.24772 20.125 4.75 20.125H19.25C19.7523 20.125 20.25 19.6223 20.25 19.125V16.5M3.75 16.5V8.625C3.75 8.12772 4.24772 7.625 4.75 7.625H9.375L11.625 4.875H19.25C19.7523 4.875 20.25 5.37772 20.25 5.875V16.5M3.75 16.5H20.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <p className="upload-text">点击或拖拽Excel文件到此处</p>
            <p className="upload-hint">支持 .xlsx 和 .xls 格式</p>
          </>
        )}
      </div>
    </div>
  );
}
