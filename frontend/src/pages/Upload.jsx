import { useState, useRef } from 'react';
import axios from 'axios';
import { Upload as UploadIcon, CheckCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Upload() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file || !title || !subject) {
      setStatus({ type: 'error', message: 'Please fill all fields and select a file.' });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('subject', subject);

    try {
      setIsUploading(true);
      setStatus({ type: '', message: '' });
      
      await axios.post('/api/resources', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setStatus({ type: 'success', message: 'Resource uploaded successfully!' });
      setTimeout(() => {
        navigate('/');
      }, 1500);
      
    } catch (error) {
      console.error('Upload error:', error);
      setStatus({ type: 'error', message: 'Failed to upload resource. Please try again.' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h1 className="page-title">Upload Resource</h1>
      <p className="page-subtitle">Share notes, assignments, or study materials to the cloud.</p>

      {status.message && (
        <div style={{
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: status.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
          color: status.type === 'error' ? '#fca5a5' : '#86efac',
          border: `1px solid ${status.type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)'}`
        }}>
          {status.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
          {status.message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Title</label>
          <input 
            type="text" 
            className="form-input" 
            placeholder="e.g. Chapter 5 Physics Notes"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Subject</label>
          <input 
            type="text" 
            className="form-input" 
            placeholder="e.g. Physics"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">File</label>
          <div 
            className="upload-area"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              onChange={handleFileChange}
            />
            <UploadIcon size={48} className="upload-icon" />
            {file ? (
              <p style={{ color: 'var(--text-main)', fontWeight: '500' }}>{file.name}</p>
            ) : (
              <>
                <p style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                  Drag & drop a file here, or click to select
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Supports PDF, DOCX, Images, etc.
                </p>
              </>
            )}
          </div>
        </div>

        <button 
          type="submit" 
          className="btn" 
          style={{ width: '100%', marginTop: '1rem' }}
          disabled={isUploading}
        >
          {isUploading ? 'Uploading to Cloud...' : 'Upload Resource'}
        </button>
      </form>
    </div>
  );
}
