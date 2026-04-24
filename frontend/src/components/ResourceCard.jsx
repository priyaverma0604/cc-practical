import { FileText, Download, ExternalLink } from 'lucide-react';

export default function ResourceCard({ resource }) {
  const { title, subject, fileUrl, fileType, createdAt } = resource;

  const dateStr = new Date(createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  // Basic check if the file is likely a PDF or Image that can be viewed in browser
  const canView = fileType?.includes('pdf') || fileType?.includes('image');

  return (
    <div className="glass-panel resource-card">
      <div className="card-badge">{subject}</div>
      <h3 className="card-title">{title}</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <FileText size={16} />
        {dateStr}
      </p>
      
      <div className="card-footer">
        <div style={{ display: 'flex', gap: '0.75rem', width: '100%' }}>
          {canView && (
            <a href={fileUrl} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ flex: 1 }}>
              <ExternalLink size={18} />
              View
            </a>
          )}
          <a href={fileUrl} download className="btn" style={{ flex: canView ? 1 : '1 1 100%' }}>
            <Download size={18} />
            Download
          </a>
        </div>
      </div>
    </div>
  );
}
