import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search as SearchIcon, Loader2 } from 'lucide-react';
import ResourceCard from '../components/ResourceCard';

export default function Search() {
  const [resources, setResources] = useState([]);
  const [subjectQuery, setSubjectQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchResources = async (subject = '') => {
    try {
      setIsLoading(true);
      const res = await axios.get(`/api/resources${subject ? `?subject=${subject}` : ''}`);
      setResources(res.data);
    } catch (error) {
      console.error('Failed to fetch resources', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchResources();
  }, []);

  // Handle search when user stops typing
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchResources(subjectQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(delayDebounceFn);
  }, [subjectQuery]);

  return (
    <div>
      <h1 className="page-title">Resource Finder</h1>
      <p className="page-subtitle">Search through our cloud repository by subject to find exactly what you need.</p>

      <div className="search-container">
        <div className="search-input-wrapper glass-panel" style={{ padding: '0.5rem', display: 'flex' }}>
          <SearchIcon className="search-icon" style={{ left: '1.5rem' }} />
          <input
            type="text"
            className="form-input"
            style={{ border: 'none', background: 'transparent', boxShadow: 'none' }}
            placeholder="Search by subject (e.g., Math, History...)"
            value={subjectQuery}
            onChange={(e) => setSubjectQuery(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0', color: 'var(--primary-color)' }}>
          <Loader2 size={48} className="lucide-spin" style={{ animation: 'spin 2s linear infinite' }} />
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      ) : resources.length > 0 ? (
        <div className="resources-grid">
          {resources.map((resource) => (
            <ResourceCard key={resource._id || resource.createdAt} resource={resource} />
          ))}
        </div>
      ) : (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>
            No resources found for "{subjectQuery}". Try another subject or be the first to upload one!
          </p>
        </div>
      )}
    </div>
  );
}
